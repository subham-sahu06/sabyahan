export const FIELDS = [
  { name: 'stream', label: 'Stream' },
  { name: 'branch', label: 'Branch' },
  { name: 'subject', label: 'Subject' },
  { name: 'subjectCode', label: 'Subject code' },
  { name: 'semester', label: 'Semester' },
];

const byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare;

/** Values for one dropdown, narrowed by the dropdowns above it. */
export function optionsFor(combinations, picked, index) {
  const above = FIELDS.slice(0, index).filter(({ name }) => picked[name]);
  const rows = combinations.filter((row) => above.every(({ name }) => String(row[name]) === picked[name]));
  return [...new Set(rows.map((row) => String(row[FIELDS[index].name])))].sort(byName);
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
