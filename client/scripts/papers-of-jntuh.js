/** The question papers that JNTU Hyderabad keeps open for everyone: regulation, semester, branch, subject and then one PDF for each exam. */
import { forEvery, sizeOf, visitor } from './load.js';
import { bySubject, niceSubject, readExam } from './paper-names.js';
import { linksOf } from './read-html.js';

const SITE = 'https://studentservices.jntuh.ac.in/oss/';
const COURSE = '1.B.Tech';
const FOLDER = `${SITE}resources/files/previousQPapers/${COURSE}/`;
const DEPTH = 4;

/** What can be opened next. The portal does not write "&" in the way it should, so the link is read up to its last part. */
export const stepsOf = (html, depth) => linksOf(html).flatMap((link) => link.match(new RegExp(`type=previousQPapers&level=(.+)&l123=${depth}$`))?.[1] ?? []);

/** The PDFs on a page, as their way below the course: "1.R18/6.III-II/5.CSE/1.COMPILER DESIGN/February-2023.pdf" */
export const filesOf = (html) => linksOf(html).filter((link) => link.includes(`previousQPapers/${COURSE}/`) && /\.pdf$/i.test(link)).map((link) => link.split(`previousQPapers/${COURSE}/`)[1]);

const plain = (step) => step.replace(/^\d+\./, '').trim();
const ROMAN = { I: 1, II: 2, III: 3, IV: 4 };

/** Branches that have another name on the portal in a higher semester. ARTIFICAL is how it stands there. */
const ONE_NAME = {
  'CSE AIML': 'CSE(AIML)',
  'CSE IOT': 'CSE(IOT)',
  'CSE(N)': 'CSE(Networks)',
  CSIT: 'CS(IT)',
  CESE: 'CE(SE)',
  'TEXTILE ENGINEERING': 'TTE',
  'COMPUTER SCIENCE AND DESIGN': 'CSD',
  'ARTIFICAL INTELLIGENCE AND DATA SCIENCE': 'AI and Data Science',
  'MINOR PROGRAM IN AIML': 'Minor in AIML',
  'MINOR PROGRAM IN ARTIFICAL INTELLIGENCE AND MACHINE LEARNING': 'Minor in AIML',
};
const branchName = (step) => (ONE_NAME[plain(step)] ?? plain(step)).replace(/\b\(/, ' (');

/** Nobody reads a line of more branches. When they all wrote one paper, it says so. */
const MANY = 6;

/**
 * files: [[way, size]]. A subject that many branches have stands in the folder of each of them. Mostly they wrote the same paper,
 * then the files have the same size, and here that is one paper with all its branches. A file of size 0 is not there.
 */
export function subjectsOf(files) {
  const papers = new Map();
  const perExam = new Map();
  for (const [file, size] of files) {
    const [regulation, semester, branch, subject, name] = file.split('/');
    const exam = readExam(name.replace(/-[MQ]\d\.pdf$|\s*\(\d\)|\.pdf$/gi, ''));
    if (!exam || !size) continue;
    const one = [regulation, semester, niceSubject(plain(subject)), exam.year, exam.months].join('/');
    const key = `${one}/${size}`;
    if (!papers.has(key)) {
      perExam.set(one, (perExam.get(one) ?? 0) + 1);
      papers.set(key, { ...exam, one, regulation: plain(regulation), semester: plain(semester).split('-').map((part) => ROMAN[part]).join('-'), subject: niceSubject(plain(subject)), file, branches: new Set() });
    }
    papers.get(key).branches.add(branchName(branch));
  }
  const branchesOf = ({ one, branches }) => (perExam.get(one) === 1 && branches.size > MANY ? 'All branches' : [...branches].join(', '));
  return bySubject(
    [...papers.values()]
      .sort((a, b) => b.order - a.order)
      .map((paper) => [paper.subject, [paper.year, [paper.months, paper.semester, paper.regulation].filter(Boolean).join(', '), branchesOf(paper), paper.file]]),
  );
}

/** Opens the whole tree, one page after the other, because the portal remembers the last step in a cookie. Then it asks how big the PDFs are. That takes some minutes. */
export async function read() {
  const visit = visitor();
  const open = (step, depth) => visit(`${SITE}syllabus_action.html?type=previousQPapers&level=${encodeURIComponent(step)}&l123=${depth}`);
  const files = [];
  async function walk(step, depth) {
    const page = await open(step, depth);
    if (depth === DEPTH) files.push(...filesOf(page));
    else for (const next of stepsOf(page, depth + 1)) await walk(next, depth + 1);
  }
  await walk(COURSE, 0);
  return subjectsOf(await forEvery(files, async (file) => [file, await sizeOf(FOLDER + file.split('/').map(encodeURIComponent).join('/'))]));
}
