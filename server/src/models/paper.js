import mongoose from 'mongoose';
import { BTECH_BRANCHES, isBTech, OPEN_ELECTIVE } from '../lib/first-year.js';

export const PARTS = { mid: 'Mid Semester', end: 'End Semester' };
export const ATTEMPTS = ['', 'Regular', 'Back', 'Regular/Back'];
export const ALL = 'ALL';

const text = { type: String, required: true, trim: true };

const paperSchema = new mongoose.Schema(
  {
    part: { type: String, enum: Object.keys(PARTS), required: true },
    stream: text,
    // Branch codes, or only "ALL", or only "OE" for an open elective
    branches: { type: [String], required: true },
    semester: { type: Number, required: true },
    subject: text,
    subjectCode: text,
    examYear: text,
    attempt: { type: String, enum: ATTEMPTS, default: '' },
    // Optional: not every paper has them printed
    maxMarks: { type: Number, default: null },
    minutes: { type: Number, default: null },
    fileKey: { type: String, required: true },
    size: { type: Number, required: true },
    sha256: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

paperSchema.index(
  // The subject is part of this, because one code can be printed on two subjects.
  // The branches too, because each branch can have its own paper for the same subject.
  { part: 1, stream: 1, semester: 1, subject: 1, subjectCode: 1, examYear: 1, attempt: 1, branches: 1 },
  { unique: true, name: 'one_paper_per_branch_exam' },
);

export const Paper = mongoose.model('Paper', paperSchema);

export const LIST_ORDER = { subject: 1, subjectCode: 1, examYear: -1, semester: 1, stream: 1, attempt: 1, _id: 1 };

/** What "ALL" stands for: every branch code seen in any paper of the stream, mid or end. B.Tech has its fixed list too. */
export async function branchesByStream() {
  const rows = await Paper.aggregate([
    { $unwind: '$branches' },
    { $match: { branches: { $nin: [ALL, OPEN_ELECTIVE] } } },
    { $group: { _id: '$stream', codes: { $addToSet: '$branches' } } },
  ]);
  const seen = new Map(rows.map(({ _id, codes }) => [_id, codes]));
  for (const stream of await Paper.distinct('stream')) {
    const codes = [...(seen.get(stream) ?? []), ...(isBTech(stream) ? Object.keys(BTECH_BRANCHES) : [])];
    if (codes.length) seen.set(stream, [...new Set(codes)].sort());
  }
  return seen;
}

const details = (paper) => ({
  id: paper.id,
  part: paper.part,
  stream: paper.stream,
  semester: paper.semester,
  subject: paper.subject,
  subjectCode: paper.subjectCode,
  examYear: paper.examYear,
  attempt: paper.attempt,
  maxMarks: paper.maxMarks,
  minutes: paper.minutes,
});

/**
 * What students receive, with "ALL" already turned into real branch codes.
 * A stream that has only papers for ALL keeps "ALL" as its one branch.
 */
export const publicPaper = (paper, streams) => ({
  ...details(paper),
  branches: paper.branches.includes(ALL) ? (streams.get(paper.stream) ?? [ALL]) : paper.branches,
  allBranches: paper.branches.includes(ALL),
});

export const adminPaper = (paper) => ({ ...details(paper), branches: paper.branches, size: paper.size });

export function paperFileName(paper) {
  const back = paper.attempt.includes('Back') ? paper.attempt : '';
  const name = [paper.subjectCode, paper.subject, paper.part === 'mid' ? 'Mid Sem' : 'End Sem', paper.examYear, back].filter(Boolean).join(' ');
  return `${name.replace(/[/\\]+/g, '-').replace(/[:*?"<>|]+/g, ' ').replace(/\s+/g, ' ')}.pdf`;
}
