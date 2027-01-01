import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Note } from '../models/note.js';
import { storage } from '../storage/index.js';
import { parseNoteFields } from './note-fields.js';
import { isPdf } from './pdf.js';
import { MAX_BYTES } from './upload.js';

/** Puts every PDF listed in <folder>/notes.json online. The admin chose them, so they do not wait. Notes already there are skipped. */
export async function importNotes(folder, log = () => {}) {
  const { notes } = JSON.parse(await fs.readFile(path.join(folder, 'notes.json'), 'utf8'));
  const result = { added: 0, skipped: 0, failed: 0 };

  for (const { file, ...details } of notes) {
    try {
      const values = parseNoteFields(details);
      if (await Note.exists(values)) {
        result.skipped += 1;
        log(`Skipped  ${file}`);
        continue;
      }
      const filePath = path.join(folder, file);
      const { size } = await fs.stat(filePath);
      if (size > MAX_BYTES) throw new Error('This PDF is bigger than 20 MB');
      if (!(await isPdf(filePath))) throw new Error('This file is not a PDF');
      const fileKey = `${randomUUID()}.pdf`;
      await storage.save(fileKey, filePath);
      try {
        await Note.create({ ...values, fileKey, size, status: 'approved' });
      } catch (error) {
        await storage.remove(fileKey);
        throw error;
      }
      result.added += 1;
      log(`Added    ${file}`);
    } catch (error) {
      result.failed += 1;
      log(`Failed   ${file}: ${error.message} ${error.fields ? Object.values(error.fields).join(', ') : ''}`.trim());
    }
  }
  return result;
}
