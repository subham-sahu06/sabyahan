import { createHash, randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { Branch } from '../models/branch.js';
import { ALL, ATTEMPTS, Paper, PARTS } from '../models/paper.js';
import { storage } from '../storage/index.js';
import { BTECH_BRANCHES, HOME_UNIVERSITY, isFirstYear, OPEN_ELECTIVE } from './first-year.js';
import { HttpError } from './http-error.js';
import { cleanText, FIRST_YEAR } from './note-fields.js';
import { isPdf } from './pdf.js';
import { matchSpelling } from './spelling.js';
import { MAX_BYTES } from './upload.js';

/** Raised when a paper is already on the site. The import counts these as skipped. */
export class DuplicatePaper extends HttpError {}

const textFields = {
  university: { label: 'university', max: 80 },
  stream: { label: 'stream', max: 40 },
  subject: { label: 'subject name', max: 100 },
  subjectCode: { label: 'subject code', max: 20 },
};

const optionalNumbers = {
  maxMarks: { max: 500, message: 'Write a whole number, like 50' },
  minutes: { max: 600, message: 'Write the time in minutes, like 150' },
};

function examYearError(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return 'Write it like 2026-27';
  const first = Number(match[1]);
  if (Number(match[2]) !== (first + 1) % 100) return `The second part must be the next year, like ${first}-${String((first + 1) % 100).padStart(2, '0')}`;
  if (first < FIRST_YEAR || first > new Date().getFullYear() + 1) return 'Check this year';
  return null;
}

/** Checks the details of a paper. `branchNames` holds names for codes the site does not know yet. */
async function parsePaperFields(given, branchNames) {
  const body = { ...given, university: given.university ?? HOME_UNIVERSITY };
  const values = {};
  const errors = {};

  values.part = Object.hasOwn(PARTS, body.part) ? body.part : '';
  if (!values.part) errors.part = 'Choose Mid Semester or End Semester';

  for (const [name, { label, max }] of Object.entries(textFields)) {
    values[name] = cleanText(body[name]);
    if (!values[name]) errors[name] = `Fill in ${label}`;
    else if (values[name].length > max) errors[name] = `Keep this under ${max} letters`;
    else if (!/[\p{L}\p{N}]/u.test(values[name])) errors[name] = 'Use letters or numbers';
  }
  values.subjectCode = values.subjectCode.toUpperCase();

  values.semester = Number(body.semester);
  if (!Number.isInteger(values.semester) || values.semester < 1 || values.semester > 12) errors.semester = 'Pick a semester';

  values.examYear = cleanText(body.examYear);
  const yearError = examYearError(values.examYear);
  if (yearError) errors.examYear = yearError;

  values.attempt = body.attempt ?? '';
  if (!ATTEMPTS.includes(values.attempt)) errors.attempt = 'Pick one from the list';

  for (const [name, { max, message }] of Object.entries(optionalNumbers)) {
    const given = body[name] ?? '';
    values[name] = given === '' ? null : Number(given);
    if (values[name] !== null && (!Number.isInteger(values[name]) || values[name] < 1 || values[name] > max)) errors[name] = message;
  }

  const codes = Array.isArray(body.branches) ? body.branches.map((code) => cleanText(code).toUpperCase()) : [];
  // B.Tech semester 1 and 2 belong to every branch, whatever the form or the import says.
  const alone = codes.includes(ALL) || isFirstYear(values) ? ALL : codes.includes(OPEN_ELECTIVE) && OPEN_ELECTIVE;
  values.branches = alone ? [alone] : [...new Set(codes)].sort();
  const newBranches = [];
  if (!values.branches.length) {
    errors.branches = 'Tick at least one branch';
  } else if (values.branches.length > 60 || values.branches.some((code) => !/^[A-Z0-9&-]{1,12}$/.test(code))) {
    errors.branches = 'A branch code is up to 12 letters or numbers';
  } else if (values.branches[0] !== ALL) {
    const known = new Set([...Object.keys(BTECH_BRANCHES), OPEN_ELECTIVE, ...(await Branch.distinct('code'))]);
    for (const code of values.branches.filter((item) => !known.has(item))) {
      const name = Object.hasOwn(branchNames ?? {}, code) ? cleanText(branchNames[code]) : '';
      if (!name || name.length > 80) errors.branches = `Give the full name of ${code}, up to 80 letters`;
      newBranches.push({ code, name });
    }
  }

  if (Object.keys(errors).length) throw new HttpError(400, 'Some details need fixing', errors);
  return { values: await matchSpelling(Paper, {}, values, ['university', 'stream', 'subject', 'subjectCode']), newBranches };
}

const ALONE = { [ALL]: 'all branches', [OPEN_ELECTIVE]: 'Open Elective' };

const describe = (paper) =>
  [
    `${paper.subjectCode} ${paper.subject}`,
    `${PARTS[paper.part]} ${paper.examYear}`,
    `semester ${paper.semester}`,
    `${paper.stream} ${ALONE[paper.branches[0]] ?? paper.branches.join(', ')}`,
    paper.attempt,
    paper.university !== HOME_UNIVERSITY && paper.university,
  ].filter(Boolean).join(', ');

async function refuseDuplicate(values, sha256, ownId) {
  const others = ownId ? { _id: { $ne: ownId } } : {};
  if (sha256) {
    const samePdf = await Paper.findOne({ ...others, sha256 });
    if (samePdf) {
      const message = `This PDF is already there: ${describe(samePdf)}`;
      throw new DuplicatePaper(409, message, { file: message });
    }
  }
  const { university, part, stream, branches, semester, subject, subjectCode, examYear, attempt } = values;
  // ECE and CSE can have different papers for one subject code. It is the same exam only if they share a branch.
  const sharedBranch = branches.includes(ALL) ? {} : { branches: { $in: [...branches, ALL] } };
  const sameExam = await Paper.findOne({ ...others, university, part, stream, semester, subject, subjectCode, examYear, attempt, ...sharedBranch });
  if (sameExam) throw new DuplicatePaper(409, `This paper is already there: ${describe(sameExam)}`);
}

async function checkFile(filePath) {
  const { size } = await fs.stat(filePath);
  const message = size > MAX_BYTES ? 'This PDF is bigger than 20 MB' : !(await isPdf(filePath)) ? 'This file is not a PDF' : null;
  if (message) throw new HttpError(400, message, { file: message });
  const hash = createHash('sha256');
  await pipeline(createReadStream(filePath), hash);
  return { size, sha256: hash.digest('hex') };
}

/** Adds a paper, or changes one when `paper` is given. The admin form and the import both end here. */
export async function savePaper({ paper = null, body, branchNames, filePath }) {
  if (!filePath && !paper) throw new HttpError(400, 'Choose a PDF file', { file: 'Choose a PDF file' });
  const { values, newBranches } = await parsePaperFields(body ?? {}, branchNames);
  const file = filePath ? await checkFile(filePath) : null;
  await refuseDuplicate(values, file?.sha256, paper?._id);

  for (const { code, name } of newBranches) {
    await Branch.updateOne({ code }, { $setOnInsert: { name } }, { upsert: true });
  }

  const oldKey = paper?.fileKey;
  const target = paper ?? new Paper();
  target.set(values);
  if (file) {
    target.set({ ...file, fileKey: `${randomUUID()}.pdf` });
    await storage.save(target.fileKey, filePath);
  }
  try {
    await target.save();
  } catch (error) {
    if (file) await storage.remove(target.fileKey);
    // Two requests at the same moment: the database lets only one through.
    if (error.code === 11000) throw new DuplicatePaper(409, 'This paper is already there');
    throw error;
  }
  if (file && oldKey) await storage.remove(oldKey);
  return target;
}

export async function deletePaper(paper) {
  await paper.deleteOne();
  await storage.remove(paper.fileKey);
}
