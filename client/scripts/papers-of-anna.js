/** The question bank of the Anna University library. Every department has a page with tables of semester, subject and exam. */
import { forEvery, isThere, load } from './load.js';
import { bySubject, niceSubject, readExam } from './paper-names.js';
import { tableRows } from './read-html.js';

const SITE = 'https://library.annauniv.edu/';
const DEPARTMENTS = {
  agri: 'Agriculture', biomed: 'Biomedical', civil: 'Civil', cs: 'CSE', eee: 'EEE', ece: 'ECE', geoinfo: 'Geoinformatics', indus: 'Industrial',
  manuf: 'Manufacturing', mat: 'Material Science', mech: 'Mechanical', mining: 'Mining', print: 'Printing', it: 'IT', comm_ft_en: 'All branches', misc_sub: 'All branches',
};

/** "IT 5402", "PTEC 232", "CS M505", "PH 23C08" or "CY I7I", where somebody typed a letter for a 1 */
const CODE = '(?:E C|[A-Z][A-Za-z]?[A-Z]{0,3})\\s?[ME]?(?:\\d[\\dA-Z]{2,5}|[IS][71][I2]|911 I|5 7)(?![a-z])';
const codesInFront = new RegExp(`^(?:${CODE}[\\s/,&?.-]*)+`);
const nextCode = new RegExp(`\\s*[/,&?]+\\s*(?=${CODE})`);

/** { codes, subjects } of "CE 271 Mechanics Of Solids / CE 9201 Strength Of Materials - I". When the syllabus changed, one paper was for two subjects. */
export function readSubject(text) {
  const clean = text
    .replace(/\((?:common|reg)[^)]*\)?/gi, '')
    .replace(/(\d{2})i\b/g, '$11')
    .replace(/\([^)]*\p{Script=Tamil}[^)]*\)/gu, '(Tamil)')
    .trim();
  const codes = [...(codesInFront.exec(clean)?.[0] ?? '').matchAll(new RegExp(CODE, 'g'))].map(([code]) => code.toUpperCase().replace(/^GL/, 'GI').replace(/^AL/, 'AI').replace(/^([A-Z]{2,5}?)\s*(?=M?\d)/, '$1 '));
  const names = clean.replace(codesInFront, '').split(nextCode).map((name) => name.replace(codesInFront, '').replace(/^[\s/?.-]+(?:\d{4}\s+)?|^\d{4}\s+/, ''));
  return { codes: [...new Set(codes)], subjects: [...new Set(names.filter((name) => /\p{L}{3}/u.test(name)).map(niceSubject))] };
}

/** A few links have no slash after the folder, and some have %20 for a space. */
const linkOf = (row) => row.link.replace(/^(qbank\d?)(?=[A-Z])/, '$1/').replaceAll('%20', ' ');

/** One link in twenty leads nowhere, mostly because a file ends in pdf and its link in PDF. These are the ways to write it, and the first that opens is right. */
export function spellings(link) {
  const tidy = link.replace(/\s+/g, ' ').replace(/PDF$/, 'pdf');
  return [...new Set([link, tidy, tidy.replace(/_(\d{4})\.pdf$/, ' $1.pdf'), tidy.replace(/\/([A-Z]+)(?=\d)/, '/$1 '), tidy.replace(/\/([A-Z]+) (?=\d)/, '/$1')])];
}

/**
 * pages: { it: html, … }. A paper that stands on the pages of two departments is one paper.
 * right: { link: the one that opens }, for links that are typed wrong, and '' when there is none. Then the paper is left out.
 */
export function subjectsOf(pages, right = {}) {
  const papers = new Map();
  for (const [page, html] of Object.entries(pages)) {
    for (const row of tableRows(html)) {
      const [semester, name, when] = row.cells;
      const link = right[linkOf(row)] ?? linkOf(row);
      const exam = name && /\.pdf$/i.test(link) && (readExam(when ?? '') ?? readExam(when === '41579' ? 'Nov 2013' : link.replace(/^.*(?=AM\d{4}|ND\d{4}|_(?:APR|NOV)_)/, '').replace(/^AM/, 'AprMay').replace(/^ND/, 'NovDec')));
      if (!exam) continue;
      const paper = papers.get(link) ?? { ...readSubject(name), ...exam, semester, link, branches: new Set() };
      papers.set(link, paper);
      if (DEPARTMENTS[page]) paper.branches.add(DEPARTMENTS[page]);
    }
  }
  const session = ({ months }) => (/Apr|May/.test(months) ? 'Apr/May' : /Nov|Dec/.test(months) ? 'Nov/Dec' : months);
  return bySubject(
    [...papers.values()]
      .sort((a, b) => b.order - a.order)
      .flatMap((paper) => {
        const about = [session(paper), /^[1-9]$/.test(paper.semester) && `Semester ${paper.semester}`, paper.codes.slice(0, 2).join(' / ')].filter(Boolean).join(', ');
        return paper.subjects.map((subject) => [subject, [paper.year, about, [...paper.branches].join(', '), paper.link]]);
      }),
  );
}

/** Opens the page of every department, and then asks for each paper if it is there. That takes some minutes. */
export async function read() {
  const pages = Object.fromEntries(await Promise.all(Object.keys(DEPARTMENTS).map(async (page) => [page, await load(`${SITE}qbank_${page}.php`)])));
  const links = [...new Set(Object.values(pages).flatMap(tableRows).map(linkOf))].filter((link) => /\.pdf$/i.test(link));
  const right = await forEvery(links, async (link) => {
    for (const one of spellings(link)) if (await isThere(SITE + one.split('/').map(encodeURIComponent).join('/'))) return [link, one];
    return [link, ''];
  });
  return subjectsOf(pages, Object.fromEntries(right));
}
