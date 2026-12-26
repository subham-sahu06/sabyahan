import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';

export function createLocalStorage(folder) {
  const locate = (key) => path.join(folder, path.basename(key));

  return {
    async save(key, filePath) {
      await fs.mkdir(folder, { recursive: true });
      await fs.copyFile(filePath, locate(key));
    },
    async read(key) {
      await fs.access(locate(key));
      return createReadStream(locate(key));
    },
    async remove(key) {
      await fs.rm(locate(key), { force: true });
    },
  };
}
