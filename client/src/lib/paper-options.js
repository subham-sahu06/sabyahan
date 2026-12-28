/** The dropdowns that narrow down a list of papers, in the order they appear there and in the address. */
export const PAPER_FIELDS = [
  { name: 'subject', label: 'Subject name', all: 'All subjects' },
  { name: 'code', label: 'Subject code', all: 'All subject codes' },
  { name: 'year', label: 'Exam year', all: 'All exam years' },
];
const names = PAPER_FIELDS.map(({ name }) => name);

export const PART_NAMES = { mid: 'Mid Semester', end: 'End Semester' };

const compare = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare;

/** "B.Tech" is btech in the address, and the branch CAI is cai. */
export const slugOf = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export const isBTech = (stream) => slugOf(stream) === 'btech';

/** Every B.Tech branch studies the same subjects in semester 1 and 2, so those papers share one card. */
export const isFirstYear = ({ stream, semester }) => isBTech(stream) && Number(semester) >= 1 && Number(semester) <= 2;
export const FIRST_YEAR = '1st-year';

/** Stands in the place of a branch for a subject that students choose for themselves. */
export const OPEN_ELECTIVE = 'OE';

const semesterSlug = (paper) => (isFirstYear(paper) ? FIRST_YEAR : `sem-${paper.semester}`);

/** "CAI - CSE (AI & ML)" without its short code in front. */
const shortName = (code, branchNames) => {
  const full = branchNames[code] ?? code;
  return full.startsWith(`${code} - `) ? full.slice(code.length + 3) : full;
};

const forEveryone = (paper) => paper.allBranches || paper.branches.includes('ALL');

/** A paper of a stream that has no branches at all, like BBA. */
const withoutBranches = (paper) => Boolean(paper.allBranches) && paper.branches.includes('ALL');

/** Who a paper is for: "B.Tech, all branches", "B.Sc Agriculture", "B.Tech CSE, CST" or only "BBA". */
export function branchText(paper, branchNames) {
  if (withoutBranches(paper)) return paper.stream;
  if (forEveryone(paper)) return `${paper.stream}, all branches`;
  if (paper.branches.length === 1) return `${paper.stream} ${shortName(paper.branches[0], branchNames)}`;
  return `${paper.stream} ${paper.branches.join(', ')}`;
}

/** The same on a branch's own page, where only a shared paper needs a word about it. */
export function sharedText(paper) {
  if (withoutBranches(paper)) return '';
  if (forEveryone(paper)) return 'All branches';
  if (paper.branches.length === 1) return '';
  return `Same for ${paper.branches.length > 3 ? `${paper.branches.length} branches` : paper.branches.join(', ')}`;
}

export const papersText = (count) => (count === 1 ? '1 paper' : `${count} papers`);

export function timeText(minutes) {
  const hours = Math.floor(minutes / 60);
  return [hours && `${hours} hr`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ');
}

/** "50 marks, 2 hr 30 min", or only the part that is known. */
export const marksText = ({ maxMarks, minutes }) =>
  [maxMarks && `${maxMarks} marks`, minutes && timeText(minutes)].filter(Boolean).join(', ');

const YEARS = ['1st', '2nd', '3rd', '4th', '5th'];
/** Semester 5 is in the 3rd year. */
const yearOf = (semester) => Math.ceil(Number(semester) / 2);
const yearText = (semester) => `${YEARS[yearOf(semester) - 1]} year`;

/** "Semester 5 (3rd year)" */
export const semesterText = (semester) => `Semester ${semester} (${yearText(semester)})`;

export const pyqPath = (part, ...slugs) => ['/pyq', part, ...slugs.filter(Boolean).map(encodeURIComponent)].join('/');

/** One card for each stream that has papers in this list. */
export function streamCards(papers) {
  const cards = new Map();
  for (const { stream } of papers) {
    const slug = slugOf(stream);
    const card = cards.get(slug) ?? { slug, name: stream, count: 0 };
    card.count += 1;
    cards.set(slug, card);
  }
  // Most students are in B.Tech, so it comes first. The others follow by name.
  return [...cards.values()].sort((a, b) => isBTech(b.name) - isBTech(a.name) || compare(a.name, b.name));
}

/** The papers at the end of a path. A step that is not chosen yet does not narrow them down. */
export const papersAt = (papers, stream, semester, branch) =>
  papers.filter(
    (paper) =>
      (!stream || slugOf(paper.stream) === stream) &&
      (!semester || semesterSlug(paper) === semester) &&
      (!branch || paper.branches.some((code) => slugOf(code) === branch)),
  );

/** One card for each semester that has papers in this list. A new semester shows up with its first paper. */
export function semesterCards(papers, stream) {
  const cards = new Map();
  for (const paper of papersAt(papers, stream)) {
    const slug = semesterSlug(paper);
    const number = slug === FIRST_YEAR ? '1 and 2' : String(paper.semester);
    const card = cards.get(slug) ?? { slug, number, name: `Semester ${number}`, year: yearOf(paper.semester), yearText: yearText(paper.semester), count: 0 };
    card.count += 1;
    cards.set(slug, card);
  }
  return [...cards.values()].sort((a, b) => compare(a.number, b.number));
}

/**
 * One card for each branch that has papers in this semester. A shared paper counts in each of its branches.
 * Open Elective comes last. No cards at all means that the papers come right after the semester.
 */
export function branchCards(papers, branchNames, stream, semester) {
  const cards = new Map();
  if (semester === FIRST_YEAR) return [];
  for (const paper of papersAt(papers, stream, semester)) {
    for (const code of paper.branches) {
      const card = cards.get(code) ?? {
        slug: slugOf(code), name: shortName(code, branchNames), code: branchNames[code]?.startsWith(`${code} - `) ? code : '', count: 0,
      };
      card.count += 1;
      cards.set(code, card);
    }
  }
  // Only "all branches" and nothing else: this stream has no branches to choose from.
  if (cards.size === 1 && cards.has('ALL')) return [];
  const elective = ({ slug }) => slug === slugOf(OPEN_ELECTIVE);
  return [...cards.values()].sort((a, b) => elective(a) - elective(b) || compare(a.name, b.name));
}

/** The words for a path, like B.Tech, Semester 4, Civil Engineering. A step without papers has no word. */
export function pathNames(papers, branchNames, stream, semester, branch) {
  const steps = [
    [streamCards(papers), stream],
    [semesterCards(papers, stream), semester],
    [branchCards(papers, branchNames, stream, semester), branch],
  ];
  return steps.map(([cards, slug]) => slug && cards.find((card) => card.slug === slug)?.name).filter(Boolean);
}

const plain = (text) => text.toLowerCase().replaceAll('&', 'and').replace(/[\s-]+/g, ' ').trim();

/**
 * One card for each subject, newest paper first. The college sometimes prints a new code on the same
 * subject, so the name decides, and the card carries every code it has seen. Where `manyBranches` meet,
 * the code decides too, because Python of ECE is not Python of CSE.
 */
export function subjectCards(papers, manyBranches = false) {
  const cards = new Map();
  for (const paper of papers) {
    const key = [paper.stream, paper.subject, manyBranches && !forEveryone(paper) ? paper.subjectCode : ''].map(plain).join('/');
    const card = cards.get(key) ?? { key, subject: paper.subject, papers: [] };
    card.papers.push(paper);
    cards.set(key, card);
  }
  return [...cards.values()].map((card) => {
    const newestFirst = card.papers.toSorted((a, b) => compare(b.examYear, a.examYear));
    return { ...card, papers: newestFirst, codes: [...new Set(newestFirst.map((paper) => paper.subjectCode))] };
  });
}

/** The deepest step that has papers, so a switch never lands on an empty page. */
export function closestStep(papers, stream, semester, branch) {
  // B.Tech semester 1 and 2 have no branch step.
  const path = [stream, semester, semester === FIRST_YEAR ? '' : branch].filter(Boolean);
  while (path.length && !papersAt(papers, ...path).length) path.pop();
  return path;
}

const valueOf = {
  subject: (paper) => paper.subject,
  code: (paper) => paper.subjectCode,
  year: (paper) => paper.examYear,
};

export const filterPapers = (papers, picked) =>
  papers.filter((paper) => names.every((name) => !picked[name] || valueOf[name](paper) === picked[name]));

/** Values for one dropdown, narrowed by the choices above it. Exam years run newest first. */
export function optionsFor(papers, picked, field) {
  const above = Object.fromEntries(names.slice(0, names.indexOf(field)).map((name) => [name, picked[name]]));
  const options = [...new Set(filterPapers(papers, above).map(valueOf[field]))].sort(compare);
  return field === 'year' ? options.reverse() : options;
}

/** Keeps the changed choice, then every other choice that still leaves at least one paper. */
export function clearedChoices(papers, picked, changed) {
  const kept = Object.fromEntries(names.map((name) => [name, '']));
  if (changed) kept[changed] = picked[changed];
  for (const name of names) {
    if (name === changed || !picked[name]) continue;
    if (filterPapers(papers, { ...kept, [name]: picked[name] }).length) kept[name] = picked[name];
  }
  return kept;
}
