import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { config, requireConfig } from '../src/config.js';
import { Note } from '../src/models/note.js';
import { storage } from '../src/storage/index.js';
import { samplePdf } from './sample-pdf.js';

requireConfig('mongoUri');

const CSE = 'CSE';
const AIML = 'CSE (AI & ML)';
const ME = 'Mechanical';
const BCA = 'Computer Applications';

// stream, branch, subject, code, semester, contributor, contributor's branch, year, status
const rows = [
  ['B.Tech', CSE, 'Data Structures', 'DEMO-301', 3, 'Demo Kumar', CSE, 2026],
  ['B.Tech', CSE, 'Data Structures', 'DEMO-301', 3, 'Sample Singh', AIML, 2025],
  ['B.Tech', CSE, 'Data Structures', 'DEMO-301', 3, 'Namoona Rao', CSE, 2024],
  ['B.Tech', CSE, 'Operating Systems', 'DEMO-402', 4, 'Test Verma', CSE, 2026],
  ['B.Tech', CSE, 'Operating Systems', 'DEMO-402', 4, 'Example Iyer', 'Information Technology', 2025],
  ['B.Tech', CSE, 'Database Management Systems', 'DEMO-501', 5, 'Demo Kumar', CSE, 2026],
  ['B.Tech', AIML, 'Machine Learning', 'DEMO-511', 5, 'Sample Singh', AIML, 2026],
  ['B.Tech', AIML, 'Machine Learning', 'DEMO-511', 5, 'Placeholder Das', AIML, 2025],
  ['B.Tech', AIML, 'Linear Algebra for Machine Learning', 'DEMO-312', 3, 'Namoona Rao', CSE, 2025],
  ['B.Tech', ME, 'Engineering Thermodynamics', 'DEMO-321', 3, 'Mock Pillai', ME, 2025],
  ['B.Tech', ME, 'Fluid Mechanics', 'DEMO-421', 4, 'Mock Pillai', ME, 2026],
  ['BCA', BCA, 'Programming in C', 'DEMO-101', 1, 'Example Iyer', BCA, 2026],
  ['BCA', BCA, 'Web Technology', 'DEMO-401', 4, 'Trial Thomas', BCA, 2025],
  ['B.Tech', CSE, 'Computer Networks', 'DEMO-502', 5, 'Trial Thomas', CSE, 2026, 'pending'],
  ['btech', 'cse', 'data structures', 'demo-301', 3, 'Placeholder Das', AIML, 2026, 'pending'],
];

async function clear() {
  const samples = await Note.find({ sample: true });
  await Promise.all(samples.map((note) => storage.remove(note.fileKey)));
  await Note.deleteMany({ sample: true });
  return samples.length;
}

async function add([stream, branch, subject, subjectCode, semester, contributorName, contributorBranch, year, status = 'approved']) {
  const pdf = samplePdf([subject, `${subjectCode}, semester ${semester}`, 'Sample file for SabYahan. It has no real notes.']);
  const fileKey = `${randomUUID()}.pdf`;
  const tempPath = path.join(os.tmpdir(), fileKey);
  await fs.writeFile(tempPath, pdf);
  await storage.save(fileKey, tempPath);
  await fs.rm(tempPath);
  await Note.create({
    stream, branch, subject, subjectCode, semester, contributorName, contributorBranch, year, status,
    fileKey, size: pdf.length, sample: true,
  });
}

await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
const removed = await clear();
if (process.argv.includes('--clear')) {
  console.log(`Deleted ${removed} sample notes. Real notes were not touched.`);
} else {
  await Promise.all(rows.map(add));
  console.log(`Added ${rows.length} sample notes. Delete them with: npm run seed:clear`);
}
await mongoose.disconnect();
