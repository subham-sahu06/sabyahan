import { UNIVERSITIES, wordFinder } from './universities.js';

/** The university whose official papers can be searched by subject. */
export const LISTED = UNIVERSITIES.find(({ official }) => official?.file);

/** Exam years in a list, the newest first. */
export const yearsOf = (subjects) => [...new Set(subjects.flatMap(({ papers }) => papers.map(([year]) => year)))].sort().reverse();

/**
 * Subjects that fit the words and the exam year. Names that start with the words come first,
 * then the subjects with the most papers, because those are the ones that most students have.
 */
export function findSubjects(subjects, text = '', year = '') {
  const fits = wordFinder(text);
  const start = text.trim().toLowerCase();
  const startsWith = ({ name }) => Number(Boolean(start) && name.toLowerCase().startsWith(start));
  return subjects
    .filter(({ name }) => fits(name))
    .map((subject) => (year ? { ...subject, papers: subject.papers.filter(([examYear]) => examYear === year) } : subject))
    .filter(({ papers }) => papers.length)
    .sort((a, b) => startsWith(b) - startsWith(a) || b.papers.length - a.papers.length || a.name.localeCompare(b.name));
}

/** Google Drive shows the PDF there, and has a button to download it. */
export const paperLink = (id) => `https://drive.google.com/file/d/${id}/view`;
