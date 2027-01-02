/** Question papers of the RGPV Diploma exams, from the list that the polytechnic college in Gwalior keeps open for everyone. The PDFs are on Google Drive. */
import { load } from './load.js';
import { bySubject, niceSubject } from './paper-names.js';
import { tableRows } from './read-html.js';

const PAGE = 'https://www.polygwalior.ac.in/diploma_papers.php';

const mostCommon = (values) => [...values.reduce((counts, value) => counts.set(value, (counts.get(value) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1])[0][0];

/** A row is number, paper code, name, year, exam and link. The exam is S or F, as it is printed on the paper, with PT_ in front for part-time students. */
export function subjectsOf(html) {
  const papers = new Map();
  for (const { cells: [, code, name, year, exam], link } of tableRows(html)) {
    const id = /[-\w]{25,}/.exec(link)?.[0];
    if (id && name && /^20\d\d$/.test(year)) papers.set(`${code} ${id}`, { code, name: niceSubject(name), year, exam, id });
  }
  const names = Map.groupBy(papers.values(), ({ code }) => code);
  return bySubject(
    [...papers.values()]
      .sort((a, b) => b.exam.localeCompare(a.exam))
      .map(({ code, year, exam, id }) => {
        const printed = `${exam.replace(/^.*_/, '')}/${year}/${code}`;
        // The same code is the same subject, also when its name was typed in two ways.
        return [mostCommon(names.get(code).map(({ name }) => name)), [year, exam.startsWith('PT') ? `Part time, ${printed}` : printed, '', id]];
      }),
  );
}

export const read = async () => subjectsOf(await load(PAGE));
