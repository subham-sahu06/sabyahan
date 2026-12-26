import os from 'node:os';
import multer from 'multer';

export const MAX_BYTES = 20 * 1024 * 1024;

/** Takes one PDF from a form into a temporary file. The caller removes it. */
export const receivePdf = multer({
  dest: os.tmpdir(),
  limits: { fileSize: MAX_BYTES, files: 1, fields: 12, fieldSize: 16 * 1024 },
}).single('file');
