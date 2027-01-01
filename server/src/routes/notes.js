import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import mongoose from 'mongoose';
import { HttpError } from '../lib/http-error.js';
import { ALL_BRANCHES, cleanText, parseNoteFields } from '../lib/note-fields.js';
import { isPdf } from '../lib/pdf.js';
import { sendPdf } from '../lib/send-pdf.js';
import { receivePdf } from '../lib/upload.js';
import { Note, NOTE_ORDER, noteFileName, publicNote } from '../models/note.js';
import { storage } from '../storage/index.js';

const PAGE_SIZE = 40;

export function noteRoutes({ uploadsPerHour }) {
  const router = express.Router();

  const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: uploadsPerHour,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: () => {
      throw new HttpError(429, 'Too many uploads from this network. Try again in an hour');
    },
  });

  // Every combination that has a live note. The dropdowns are built from this list.
  router.get('/options', async (req, res) => {
    const rows = await Note.aggregate([
      { $match: { status: 'approved' } },
      {
        $group: {
          _id: {
            stream: '$stream',
            branch: '$branch',
            subject: '$subject',
            subjectCode: '$subjectCode',
            semester: '$semester',
          },
        },
      },
      { $replaceRoot: { newRoot: '$_id' } },
    ]);
    res.json({ combinations: rows });
  });

  router.get('/', async (req, res) => {
    const filter = { status: 'approved' };
    for (const field of ['stream', 'branch', 'subject', 'subjectCode']) {
      const value = cleanText(req.query[field]);
      if (value) filter[field] = field === 'branch' ? { $in: [value, ALL_BRANCHES] } : value;
    }
    if (req.query.semester) filter.semester = Number(req.query.semester) || 0;
    const page = Math.min(Math.max(Math.trunc(Number(req.query.page)) || 1, 1), 1000);

    const [notes, total] = await Promise.all([
      Note.find(filter)
        .sort(NOTE_ORDER)
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE),
      Note.countDocuments(filter),
    ]);
    res.json({ notes: notes.map(publicNote), total, hasMore: page * PAGE_SIZE < total });
  });

  router.get('/:id/download', async (req, res) => {
    const note =
      mongoose.isValidObjectId(req.params.id) &&
      (await Note.findOne({ _id: req.params.id, status: 'approved' }));
    if (!note) throw new HttpError(404, 'These notes are not available');
    await sendPdf(res, { fileKey: note.fileKey, size: note.size, fileName: noteFileName(note) });
  });

  router.post('/', uploadLimiter, receivePdf, async (req, res) => {
    const upload = req.file;
    try {
      const fileError = !upload
        ? 'Choose a PDF file'
        : !(await isPdf(upload.path))
          ? 'This file is not a PDF'
          : null;

      let values;
      try {
        values = parseNoteFields(req.body);
      } catch (error) {
        if (fileError) error.fields.file = fileError;
        throw error;
      }
      if (fileError) throw new HttpError(400, fileError, { file: fileError });

      const fileKey = `${randomUUID()}.pdf`;
      await storage.save(fileKey, upload.path);
      try {
        await Note.create({ ...values, fileKey, size: upload.size });
      } catch (error) {
        await storage.remove(fileKey);
        throw error;
      }
      res.status(201).json({ ok: true });
    } finally {
      if (upload) await fs.rm(upload.path, { force: true });
    }
  });

  return router;
}
