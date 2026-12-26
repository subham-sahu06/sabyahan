import { pipeline } from 'node:stream/promises';
import { storage } from '../storage/index.js';
import { HttpError } from './http-error.js';

export async function sendPdf(res, { fileKey, size, fileName }, { inline = false } = {}) {
  let stream;
  try {
    stream = await storage.read(fileKey);
  } catch (error) {
    console.error(`File ${fileKey} could not be read: ${error.message}`);
    throw new HttpError(404, 'This file could not be found');
  }
  res.attachment(fileName);
  if (inline) res.set('Content-Disposition', res.get('Content-Disposition').replace(/^attachment/, 'inline'));
  res.type('application/pdf');
  res.set('Content-Length', String(size));
  res.set('Cache-Control', 'private, no-store');
  try {
    await pipeline(stream, res);
  } catch (error) {
    // The student closed the page or lost network half way.
    if (error.code !== 'ERR_STREAM_PREMATURE_CLOSE') throw error;
  }
}
