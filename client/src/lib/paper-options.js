/** The dropdowns on a branch's papers page, in the order they appear there and in the address. */
export const PAPER_FIELDS = [
  { name: 'semester', label: 'Semester' },
  { name: 'subject', label: 'Subject name' },
  { name: 'code', label: 'Subject code' },
  { name: 'year', label: 'Exam year' },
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

const cardSlugs = (paper) => (isFirstYear(paper) ? [FIRST_YEAR] : paper.branches.map(slugOf));

/** "CAI - CSE (AI & ML)" without its short code in front. */
const shortName = (code, branchNames) => {
  const full = branchNames[code] ?? code;
  return full.startsWith(`${code} - `) ? full.slice(code.length + 3) : full;
};

/** Who a paper is for: "B.Tech, all branches", "B.Sc Agriculture" or "B.Tech CSE, CST". */
export function branchText(paper, branchNames) {
  if (paper.allBranches || paper.branches.includes('ALL')) return `${paper.stream}, all branches`;
  if (paper.branches.length === 1) return `${paper.stream} ${shortName(paper.branches[0], branchNames)}`;
  return `${paper.stream} ${paper.branches.join(', ')}`;
}

export function timeText(minutes) {
  const hours = Math.floor(minutes / 60);
  return [hours && `${hours} hr`, minutes % 60 && `${minutes % 60} min`].filter(Boolean).join(' ');
}

/** "50 marks, 2 hr 30 min", or only the part that is known. */
export const marksText = ({ maxMarks, minutes }) =>
  [maxMarks && `${maxMarks} marks`, minutes && timeText(minutes)].filter(Boolean).join(', ');

const YEARS = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

/** "Semester 5 (3rd year)" */
export const semesterText = (semester) => `Semester ${semester} (${YEARS[Math.ceil(Number(semester) / 2) - 1]} year)`;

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
  return [...cards.values()].sort((a, b) => compare(a.name, b.name));
}

/** One card for each branch of a stream that has papers in this list, with 1st year in front for B.Tech. A shared paper counts in each of its branches. */
export function branchCards(papers, branchNames, stream) {
  const cards = new Map();
  const firstYear = { slug: FIRST_YEAR, name: '1st year', note: 'Semester 1 and 2, all branches', code: '', count: 0 };
  for (const paper of papers) {
    if (slugOf(paper.stream) !== stream) continue;
    if (isFirstYear(paper)) {
      firstYear.count += 1;
      continue;
    }
    for (const code of paper.branches) {
      const card = cards.get(code) ?? {
        slug: slugOf(code), name: shortName(code, branchNames), code: branchNames[code]?.startsWith(`${code} - `) ? code : '', count: 0,
      };
      card.count += 1;
      cards.set(code, card);
    }
  }
  const branches = [...cards.values()].sort((a, b) => compare(a.name, b.name));
  return firstYear.count ? [firstYear, ...branches] : branches;
}

export const branchPapers = (papers, stream, branch) =>
  papers.filter((paper) => slugOf(paper.stream) === stream && cardSlugs(paper).includes(branch));

/** The deepest step that has papers, so a switch between Mid and End never lands on an empty page. */
export function closestStep(papers, stream, branch) {
  if (branch && branchPapers(papers, stream, branch).length) return [stream, branch];
  if (stream && papers.some((paper) => slugOf(paper.stream) === stream)) return [stream];
  return [];
}

const valueOf = {
  semester: (paper) => String(paper.semester),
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
