import path from 'node:path';
import mongoose from 'mongoose';
import { config, requireConfig } from '../src/config.js';
import { importNotes } from '../src/lib/import-notes.js';

requireConfig('mongoUri');

const folder = process.argv[2];
if (!folder) {
  console.error('Say which folder to import: npm run notes:import -- student-notes');
  process.exit(1);
}

await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
try {
  // npm runs this inside server/. INIT_CWD is the folder the command was typed in.
  const { added, skipped, failed } = await importNotes(path.resolve(process.env.INIT_CWD ?? '.', folder), console.log);
  console.log(`\nAdded ${added}, skipped ${skipped} already there${failed ? `, failed ${failed}` : ''}.`);
  if (failed) process.exitCode = 1;
} catch (error) {
  console.error(error.code === 'ENOENT' ? `No notes.json in ${folder}` : error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
