import { config } from '../config.js';

/**
 * Every PDF goes through this module.
 * save(key, filePath), read(key) -> stream, remove(key)
 */
const open = {
  local: async () => (await import('./local.js')).createLocalStorage(config.uploadsDir),
  s3: async () => (await import('./s3.js')).createS3Storage(config.s3),
}[config.storage];

if (!open) throw new Error('STORAGE in server/.env must be "local" or "s3"');

export const storage = await open();
