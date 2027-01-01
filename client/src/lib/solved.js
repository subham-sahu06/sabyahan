import { useEffect, useState } from 'react';
import { readSolved } from './solved-text.js';
import { pyqPath, slugOf } from './paper-options.js';
import { UNIVERSITIES } from './universities.js';

/** Every file in src/solved, like ../solved/nist/cse-204.md. Each one loads only when its page opens. */
const FILES = import.meta.glob('../solved/*/*.md', { query: '?raw', import: 'default' });
const fileOf = (university, subject) => FILES[`../solved/${university}/${subject}.md`];

export const solvedPath = (...slugs) => pyqPath('solved', ...slugs);

/** The way from the card of a subject to its solved papers, if there are any. They are about End Semester papers. */
export function solvedLink({ codes, papers: [{ university, part }] }) {
  const slug = UNIVERSITIES.find(({ name }) => name === university)?.slug ?? slugOf(university);
  const code = part === 'end' && codes.map((one) => one.toLowerCase()).find((one) => fileOf(slug, one));
  return code ? solvedPath(slug, code) : null;
}

/** { sheet, error, missing } of one subject. All empty while it loads. */
export function useSolved(university, subject) {
  const [state, setState] = useState({});
  const load = fileOf(university, subject);
  useEffect(() => {
    let here = true;
    setState({});
    load?.().then(
      (file) => here && setState({ sheet: readSolved(file) }),
      () => here && setState({ error: new Error('Check your internet connection and try again') }),
    );
    return () => {
      here = false;
    };
  }, [load]);
  return { ...state, missing: !load };
}
