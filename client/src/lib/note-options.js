/** The branch of notes that every branch studies from, like all of the 1st year in B.Tech. */
export const ALL_BRANCHES = 'All branches';

export const FIELDS = [
  { name: 'stream', label: 'Stream', all: 'All streams' },
  { name: 'branch', label: 'Branch', all: 'All branches' },
  { name: 'subject', label: 'Subject', all: 'All subjects', wide: true },
  { name: 'subjectCode', label: 'Subject code', all: 'All subject codes' },
  { name: 'semester', label: 'Semester', all: 'All semesters' },
];

const byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare;

/** Does a row belong to this choice? Notes for all branches belong to every branch. */
export const fits = (row, name, value) => String(row[name]) === value || (name === 'branch' && row.branch === ALL_BRANCHES);

/** Values for one dropdown, narrowed by the dropdowns above it. */
export function optionsFor(combinations, picked, index) {
  const above = FIELDS.slice(0, index).filter(({ name }) => picked[name]);
  const rows = combinations.filter((row) => above.every(({ name }) => fits(row, name, picked[name])));
  // "All branches" is already the first choice of its dropdown.
  return [...new Set(rows.map((row) => String(row[FIELDS[index].name])))].filter((value) => value !== ALL_BRANCHES).sort(byName);
}

/** Applies a choice, drops choices below it that no longer fit, and fills in what has only one answer. */
export function pick(combinations, picked, index, value) {
  const next = { ...picked, [FIELDS[index].name]: value };
  for (let i = index + 1; i < FIELDS.length; i += 1) {
    const { name } = FIELDS[i];
    const options = optionsFor(combinations, next, i);
    if (!options.includes(next[name])) next[name] = '';
    if (!next[name] && next.subject && value && options.length === 1) next[name] = options[0];
  }
  return next;
}
