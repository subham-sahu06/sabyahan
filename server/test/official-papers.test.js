import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readExam, readPaperName, subjectKey } from '../../client/scripts/paper-names.js';
import * as anna from '../../client/scripts/papers-of-anna.js';
import { filesOf, subjectsOf } from '../../client/scripts/papers-of-bput.js';
import * as jntuh from '../../client/scripts/papers-of-jntuh.js';
import * as rgpv from '../../client/scripts/papers-of-rgpv.js';
import { findSubjects, LISTED, yearsOf } from '../../client/src/lib/official-papers.js';

/** The library names its files in another way every year. */
const NAMES = {
  'ADCANCED MECHANICS OF SOLIDS BTECH 6TH SEMESTER REGULAR BACK 2015-16 Q CODE W319_AMOS.pdf': ['Advanced Mechanics of Solids', 6, 'B.Tech', 'Regular/Back'],
  'DATA STRUCTURE USING C 2ND SEM BACK.pdf': ['Data Structure using C', 2, '', 'Back'],
  'OBJECT ORIENTED PROGRAMMING UNISING JAVA-CSE- 3RD SEM REGULAR & BACK EXAM-2018-19.pdf': ['Object Oriented Programming using Java', 3, '', 'Regular/Back'],
  'ADVANCED CONSTRUCTION MATERIALS-HB862-CE-1BPE-19-20(MTECH).pdf': ['Advanced Construction Materials', null, 'M.Tech', ''],
  'Internet of Things_7th_23-24_CE-CSE-EE-ETC_RIT7D001-Btech.pdf': ['Internet of Things', 7, 'B.Tech', ''],
  'M160 Digital Systems Design 4TH SEM ECE, ELECTRONICS & C.E ETC.pdf': ['Digital Systems Design', 4, '', ''],
  'Bio-Chemical Engineering, B-Tech, 5th sem Regular Exam, BIOTECH, 2025-26.pdf': ['Bio-Chemical Engineering', 5, 'B.Tech', 'Regular'],
  'IPME AND ENGG.METARIALS 3RD SEM.pdf': ['Introduction to Physical Metallurgy and Engineering Materials', 3, '', ''],
  'Introduction to 3D Printing 7th sem.pdf': ['Introduction to 3D Printing', 7, '', ''],
};

test('the name of a file says subject, semester, degree and attempt', () => {
  for (const [file, expected] of Object.entries(NAMES)) {
    const { subject, semester, stream, attempt } = readPaperName(file);
    assert.deepEqual([subject, semester, stream, attempt], expected, file);
  }
});

test('two ways to write a subject are one subject, two subjects stay two', () => {
  const same = (a, b) => subjectKey(a) === subjectKey(b);
  assert.ok(same('Digital System Design', 'Digital Systems Design'));
  assert.ok(same('Geo Technical Engineering', 'Geotechnical Engineering'));
  assert.ok(same('Basics of Electrical Engineering', 'Basic Electrical Engineering'));
  assert.ok(!same('Basic Electrical Engineering', 'Basic Electronics Engineering'));
  assert.ok(!same('Mathematics I', 'Mathematics II'));
  assert.equal(subjectKey('24-06-22'), '');
});

const folder = (...names) =>
  names.map((name, i) => `<div class="flip-entry" id="entry-1a_B-${i}" tabindex="0"><a href="x"><div class="flip-entry-title">${name}</div></a></div>`).join('');

test('a list has one entry for each subject, with the newest paper first', () => {
  const subjects = subjectsOf({
    '2018-19': filesOf(folder('ENVIORNMENTAL ENGINEERING &amp; SEFTY - AEIE- 5th sem Back Exam-2018-19.pdf', 'Heat Transfer.oxps', '24-06-22.pdf')),
    '2024-25': filesOf(folder('Environmental Engineering &amp; Safety 5th sem Regular Examination 2024-25 Branch AEIE CSE.pdf', 'Physics 1st sem.pdf')),
  });
  assert.deepEqual(subjects, [
    { name: 'Environmental Engineering and Safety', papers: [['2024-25', 'Semester 5, Regular', 'AEIE, CSE', '1a_B-0'], ['2018-19', 'Semester 5, Back', 'AEIE', '1a_B-0']] },
    { name: 'Physics', papers: [['2024-25', 'Semester 1', '', '1a_B-1']] },
  ]);
  assert.deepEqual(yearsOf(subjects), ['2024-25', '2018-19']);
  assert.deepEqual(findSubjects(subjects).map(({ name }) => name), ['Environmental Engineering and Safety', 'Physics']);
  assert.deepEqual(findSubjects(subjects, 'phy').map(({ name }) => name), ['Physics']);
  assert.equal(findSubjects(subjects, 'safety', '2018-19')[0].papers.length, 1);
  assert.deepEqual(findSubjects(subjects, 'phy', '2018-19'), []);
});

test('the exam is read from every way in which libraries write it', () => {
  const exams = { 'Nov/Dec 2025': ['2025', 'Nov/Dec'], "Apr'2014": ['2014', 'Apr'], "Nov' 13": ['2013', 'Nov'], 'May-12': ['2012', 'May'], 'FebruaryMarch-2022': ['2022', 'Feb/Mar'], 'December-2019January-2020': ['2019', 'Dec/Jan'] };
  for (const [text, expected] of Object.entries(exams)) {
    const { year, months } = readExam(text);
    assert.deepEqual([year, months], expected, text);
  }
  assert.equal(readExam(''), null);
  assert.equal(readExam('156AH - COMPILER DESIGN'), null);
});

test('Anna University: codes go out of the name, and a paper of two departments is one paper', () => {
  const row = (semester, name, when, file) => `<tr><td align="center">${semester}</td><td><a href="${file}">${name}</a></td><td>${when}</td></tr>`;
  const head = '<table><tr><th>Semester</th><th>Subject</th><th>Year</th></tr>';
  const subjects = anna.subjectsOf({
    it: head + row(4, 'IT 5402 Design &amp; Analysis of Algorithms', 'Nov/Dec 2024', 'qbank2/IT 5402_NOV_DEC 2024.pdf') + row(2, 'PH 3202 Physics of Semiconductors', 'Apr/May 2025', 'qbank2/PH 3202.pdf'),
    ece: head + row(2, 'PH 3202 Physics of Semiconductors', 'Apr/May 2025', 'qbank2/PH 3202.pdf') + row(3, 'CE 3151 ????', 'Apr/May 2025', 'qbank2/CE 3151.pdf'),
    mech: head + row(3, 'CE 271 Mechanics Of Solids / CE 9201 Strength Of Materials - I', "Apr'2014", 'qbank/1.pdf') + row(3, 'GE 1 Notes', 'Apr 2014', 'qbank/1.html'),
  });
  assert.deepEqual(subjects, [
    { name: 'Design and Analysis of Algorithms', papers: [['2024', 'Nov/Dec, Semester 4, IT 5402', 'IT', 'qbank2/IT 5402_NOV_DEC 2024.pdf']] },
    { name: 'Mechanics of Solids', papers: [['2014', 'Apr/May, Semester 3, CE 271', 'Mechanical', 'qbank/1.pdf']] },
    { name: 'Physics of Semiconductors', papers: [['2025', 'Apr/May, Semester 2, PH 3202', 'IT, ECE', 'qbank2/PH 3202.pdf']] },
    { name: 'Strength of Materials I', papers: [['2014', 'Apr/May, Semester 3, CE 271', 'Mechanical', 'qbank/1.pdf']] },
  ]);
});

test('Anna University: a wrong link is replaced by the one that opens, and a paper without one is left out', () => {
  const page = ['qbank/1.PDF', 'qbank2MA 1.pdf', 'qbank1/IT%202.pdf'].map((file, i) => `<tr><td>1</td><td><a href="${file}">MA ${100 + i} Calculus</a></td><td>Apr 2014</td></tr>`).join('');
  const [{ papers }] = anna.subjectsOf({ it: page }, { 'qbank/1.PDF': 'qbank/1.pdf', 'qbank2/MA 1.pdf': '' });
  assert.deepEqual(papers.map(([, , , link]) => link), ['qbank/1.pdf', 'qbank1/IT 2.pdf']);
  assert.deepEqual(anna.spellings('qbank/1.PDF'), ['qbank/1.PDF', 'qbank/1.pdf']);
  assert.ok(anna.spellings('qbank2/CY23C01_APR_MAY 2025.pdf').includes('qbank2/CY 23C01_APR_MAY 2025.pdf'));
  assert.ok(anna.spellings('qbank2/CS 23303_NOV_DEC_2024.pdf').includes('qbank2/CS 23303_NOV_DEC 2024.pdf'));
});

test('JNTU Hyderabad: the steps of the portal are read whole, and a paper of many branches is one paper', () => {
  const page = '<a href="syllabus.html?type=previousQPapers">Courses</a><a href="syllabus_action.html?type=previousQPapers&level=9.CRYPTOGRAPHY & NETWORK SECURITY&l123=4">9</a><a href="resources/files/previousQPapers/1.B.Tech/1.R18/6.III-II/5.CSE/1.COMPILER DESIGN/February-2023.pdf">1</a>';
  assert.deepEqual(jntuh.stepsOf(page, 4), ['9.CRYPTOGRAPHY & NETWORK SECURITY']);
  assert.deepEqual(jntuh.stepsOf(page, 3), []);
  const file = '1.R18/6.III-II/5.CSE/1.COMPILER DESIGN/February-2023.pdf';
  assert.deepEqual(jntuh.filesOf(page), [file]);
  const older = '1.R18/6.III-II/5.CSE/1.COMPILER DESIGN/AugustSeptember-2021.pdf';
  const other = '1.R18/6.III-II/4.ECE/3.COMPILER DESIGN/February-2023.pdf';
  const files = [[file, 900], ['1.R18/6.III-II/7.IT/2.COMPILER DESIGN/February-2023.pdf', 900], [other, 700], [older, 900], ['1.R18/6.III-II/5.CSE/1.COMPILER DESIGN/156AH - COMPILER DESIGN.pdf', 900]];
  // ECE had another paper, its file has another size. A file without an exam in its name is no paper.
  assert.deepEqual(jntuh.subjectsOf(files), [
    { name: 'Compiler Design', papers: [['2023', 'Feb, 3-2, R18', 'CSE, IT', file], ['2023', 'Feb, 3-2, R18', 'ECE', other], ['2021', 'Aug/Sep, 3-2, R18', 'CSE', older]] },
  ]);
  const branches = ['CE', 'EEE', 'ME', 'ECE', 'CSE', 'IT', 'CSE AIML'].map((branch, i) => [`1.R18/5.III-I/${i + 1}.${branch}/1.ECONOMICS/March-2022.pdf`, 800]);
  const lines = (list) => jntuh.subjectsOf(list)[0].papers.map(([, , line]) => line);
  assert.deepEqual(lines(branches), ['All branches']);
  assert.deepEqual(lines(branches.slice(4)), ['CSE, IT, CSE (AIML)']);
  // One branch had its own paper, so the others are named. A file that is not there counts for nothing.
  assert.deepEqual(lines([...branches, ['1.R18/5.III-I/9.AE/1.ECONOMICS/March-2022.pdf', 500]]), ['CE, EEE, ME, ECE, CSE, IT, CSE (AIML)', 'AE']);
  assert.deepEqual(lines([...branches, ['1.R18/5.III-I/9.AE/1.ECONOMICS/March-2022.pdf', 0]]), ['All branches']);
});

test('RGPV: papers with one code are one subject, and the line is the one printed on the paper', () => {
  const row = (...cells) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`;
  const link = (id) => `<a href="https://drive.google.com/open?id=${id}" target="_blank">Click Here</a>`;
  const ids = ['a', 'b', 'c'].map((letter) => letter.repeat(33));
  const html = row(1, 7606, 'ENGG. ECONOMICS', 2025, 'S', link(ids[0])) + row(2, 7606, 'ENGG. ECONOMICS', 2025, 'F', link(ids[1])) + row(3, 7606, 'ENGINEERING ECO', 2016, 'PT_F', link(ids[2])) + row(4, '', '', 2016, 'F', link(ids[2]));
  assert.deepEqual(rgpv.subjectsOf(html), [
    { name: 'Engineering Economics', papers: [['2025', 'S/2025/7606', '', ids[0]], ['2025', 'F/2025/7606', '', ids[1]], ['2016', 'Part time, F/2016/7606', '', ids[2]]] },
  ]);
});

for (const { short, official: { file, paperAt } } of LISTED) {
  test(`every paper in the list of ${short} has a subject, a year and a place where it opens`, () => {
    const subjects = JSON.parse(readFileSync(new URL(`../../client/public${file}`, import.meta.url), 'utf8'));
    assert.equal(new Set(subjects.map(({ name }) => name)).size, subjects.length);
    for (const { name, papers } of subjects) {
      assert.ok(name && papers.length, name);
      for (const [year, about, branches, id] of papers) {
        assert.match(year, /^20\d\d(-\d\d)?$/, name);
        assert.ok(typeof about === 'string' && typeof branches === 'string', name);
        assert.match(paperAt(id), /^https:\/\/[\w.]+\/\S+$/, name);
      }
    }
  });
}
