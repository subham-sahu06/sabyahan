import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filesOf, subjectsOf } from '../../client/scripts/official-papers.js';
import { readPaperName, subjectKey } from '../../client/scripts/paper-names.js';
import { findSubjects, yearsOf } from '../../client/src/lib/official-papers.js';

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
