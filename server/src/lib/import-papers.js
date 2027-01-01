import fs from 'node:fs/promises';
import path from 'node:path';
import { DuplicatePaper, savePaper } from './papers.js';

/** Adds every paper listed in <folder>/papers.json. Papers already there are skipped. `university` there is for the whole folder. */
export async function importPapers(folder, log = () => {}) {
  const { papers, branchNames, university } = JSON.parse(await fs.readFile(path.join(folder, 'papers.json'), 'utf8'));
  const result = { added: 0, skipped: 0, failed: 0 };

  // One after another, so a paper listed twice is caught by the same checks.
  for (const { file, code, ...details } of papers) {
    try {
      await savePaper({
        body: { university, ...details, subjectCode: code },
        branchNames,
        filePath: path.join(folder, file),
      });
      result.added += 1;
      log(`Added    ${file}`);
    } catch (error) {
      if (error instanceof DuplicatePaper) {
        result.skipped += 1;
        log(`Skipped  ${file}`);
      } else {
        result.failed += 1;
        log(`Failed   ${file}: ${error.message} ${error.fields ? Object.values(error.fields).join(', ') : ''}`.trim());
      }
    }
  }
  return result;
}
