import { HttpError } from './http-error.js';

export const FIRST_YEAR = 2000;

const textFields = {
  stream: { label: 'stream', max: 40 },
  branch: { label: 'branch', max: 60 },
  subject: { label: 'subject', max: 100 },
  subjectCode: { label: 'subject code', max: 20 },
  contributorName: { label: 'your name', max: 60 },
  contributorBranch: { label: 'your branch', max: 60 },
};

export const cleanText = (value) =>
  typeof value === 'string' ? value.normalize('NFC').replace(/[\s\p{Cc}]+/gu, ' ').trim() : '';

/** Checks the details of a note and returns clean values, or throws with one message per field. */
export function parseNoteFields(body = {}) {
  const values = {};
  const errors = {};

  for (const [name, { label, max }] of Object.entries(textFields)) {
    const value = cleanText(body[name]);
    if (!value) errors[name] = `Fill in ${label}`;
    else if (value.length > max) errors[name] = `Keep this under ${max} letters`;
    else if (!/[\p{L}\p{N}]/u.test(value)) errors[name] = 'Use letters or numbers';
    values[name] = value;
  }
  values.subjectCode = values.subjectCode.toUpperCase();

  values.semester = Number(body.semester);
  if (!Number.isInteger(values.semester) || values.semester < 1 || values.semester > 12) {
    errors.semester = 'Pick a semester';
  }

  values.year = Number(body.year);
  if (!Number.isInteger(values.year) || values.year < FIRST_YEAR || values.year > new Date().getFullYear()) {
    errors.year = 'Pick the year of these notes';
  }

  if (Object.keys(errors).length) throw new HttpError(400, 'Some details need fixing', errors);
  return values;
}
