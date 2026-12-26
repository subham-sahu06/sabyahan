import fs from 'node:fs/promises';

/** Looks inside the file. The name and type sent by the browser prove nothing. */
export async function isPdf(filePath) {
  const file = await fs.open(filePath, 'r');
  try {
    const { size } = await file.stat();
    const head = Buffer.alloc(Math.min(1024, size));
    await file.read(head, 0, head.length, 0);
    const tail = Buffer.alloc(Math.min(2048, size));
    await file.read(tail, 0, tail.length, size - tail.length);
    return head.includes('%PDF-') && tail.includes('%%EOF');
  } finally {
    await file.close();
  }
}
