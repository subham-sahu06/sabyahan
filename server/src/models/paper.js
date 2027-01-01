import mongoose from 'mongoose';
import { BTECH_BRANCHES, HOME_UNIVERSITY, isBTech, OPEN_ELECTIVE } from '../lib/first-year.js';

export const PARTS = { mid: 'Mid Semester', end: 'End Semester' };
export const ATTEMPTS = ['', 'Regular', 'Back', 'Regular/Back'];
export const ALL = 'ALL';

const text = { type: String, required: true, trim: true };

const paperSchema = new mongoose.Schema(
  {
    part: { type: String, enum: Object.keys(PARTS), required: true },
    university: { ...text, default: HOME_UNIVERSITY },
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
  { university: 1, part: 1, stream: 1, semester: 1, subject: 1, subjectCode: 1, examYear: 1, attempt: 1, branches: 1 },
  { unique: true, name: 'one_paper_per_exam_of_a_university' },
);

export const Paper = mongoose.model('Paper', paperSchema);

/** Papers from the time when the site had one university get its name. Then the indexes follow the model, old ones go. */
export async function preparePapers() {
  await Paper.updateMany({ university: { $exists: false } }, { $set: { university: HOME_UNIVERSITY } });
  await Paper.syncIndexes();
}

export const LIST_ORDER = { subject: 1, subjectCode: 1, examYear: -1, semester: 1, stream: 1, attempt: 1, _id: 1 };

const streamKey = ({ university, stream }) => `${university}, ${stream}`;

/**
 * What "ALL" stands for: every branch code seen in any paper of the same stream at the same university, mid or end.
 * B.Tech of the home university has its fixed list too.
 */
export async function branchesByStream() {
  const rows = await Paper.aggregate([
    { $unwind: '$branches' },
    { $group: { _id: { university: '$university', stream: '$stream' }, codes: { $addToSet: '$branches' } } },
  ]);
  return new Map(
    rows.map(({ _id, codes }) => {
      const fixed = _id.university === HOME_UNIVERSITY && isBTech(_id.stream) ? Object.keys(BTECH_BRANCHES) : [];
      return [streamKey(_id), [...new Set([...codes.filter((code) => code !== ALL && code !== OPEN_ELECTIVE), ...fixed])].sort()];
    }),
  );
}

const details = (paper) => ({
  id: paper.id,
  part: paper.part,
  university: paper.university,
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
export function publicPaper(paper, streams) {
  const everyBranch = streams.get(streamKey(paper)) ?? [];
  const allBranches = paper.branches.includes(ALL);
  return { ...details(paper), branches: !allBranches ? paper.branches : everyBranch.length ? everyBranch : [ALL], allBranches };
}

export const adminPaper = (paper) => ({ ...details(paper), branches: paper.branches, size: paper.size });

export function paperFileName(paper) {
  const back = paper.attempt.includes('Back') ? paper.attempt : '';
  const name = [paper.subjectCode, paper.subject, paper.part === 'mid' ? 'Mid Sem' : 'End Sem', paper.examYear, back].filter(Boolean).join(' ');
  return `${name.replace(/[/\\]+/g, '-').replace(/[:*?"<>|]+/g, ' ').replace(/\s+/g, ' ')}.pdf`;
}
