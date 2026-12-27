import path from 'node:path';
import mongoose from 'mongoose';
import { config, requireConfig } from '../src/config.js';
import { importPapers } from '../src/lib/import-papers.js';
import { Branch } from '../src/models/branch.js';
import { Paper } from '../src/models/paper.js';

requireConfig('mongoUri');

const folder = process.argv[2];
if (!folder) {
  console.error('Say which folder to import: npm run pyq:import -- pyq-papers');
  process.exit(1);
}

await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
try {
  // syncIndexes also removes an index that an older version of the model made.
  await Promise.all([Paper.syncIndexes(), Branch.init()]);
  // npm runs this inside server/. INIT_CWD is the folder the command was typed in.
  const { added, skipped, failed } = await importPapers(path.resolve(process.env.INIT_CWD ?? '.', folder), console.log);
  console.log(`\nAdded ${added}, skipped ${skipped} already there${failed ? `, failed ${failed}` : ''}.`);
  if (failed) process.exitCode = 1;
} catch (error) {
  console.error(error.code === 'ENOENT' ? `No papers.json in ${folder}` : error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
