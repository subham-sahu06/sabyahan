import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { config } from '../src/config.js';
import {
  branchCards, branchPapers, branchText, clearedChoices, closestStep, filterPapers, marksText, optionsFor, pyqPath, semesterText,
  streamCards,
} from '../../client/src/lib/paper-options.js';
import { samplePdf } from '../scripts/sample-pdf.js';
import { startTestApp } from './helpers.js';

let app;
let cookie;
before(async () => {
  app = await startTestApp('papers');
  cookie = await app.login();
});
after(() => app.stop());

const chemistry = {
  part: 'end', stream: 'B.Tech', branches: ['CAI', 'MEC'], semester: 1, subject: 'Applied Chemistry',
  subjectCode: 'che-100', examYear: '2024-25', attempt: 'Regular',
  branchNames: { CAI: 'CAI - CSE (AI & ML)', MEC: 'MEC - Mechanical Engineering' },
};

function sendPaper(method, route, details, file, as = cookie) {
  const form = new FormData();
  form.set('details', JSON.stringify(details));
  if (file) form.set('file', new Blob([file], { type: 'application/pdf' }), 'paper.pdf');
  return fetch(app.url + route, { method, body: form, headers: as ? { cookie: as } : {} });
}
const add = (details, file, as) => sendPaper('POST', '/api/admin/papers', { ...chemistry, ...details }, file, as);
const list = async (part = '') => (await (await app.get(`/api/papers?part=${part}`)).json()).papers;
const pdf = (name) => samplePdf([name]);

test('without a login, adding, changing and deleting give 401 and change nothing', async () => {
  const { paper } = await (await add({}, pdf('chemistry'))).json();
  assert.equal(paper.subjectCode, 'CHE-100');
  const files = await app.storedFiles();

  assert.equal((await add({ examYear: '2023-24' }, pdf('x'), null)).status, 401);
  assert.equal((await sendPaper('PUT', `/api/admin/papers/${paper.id}`, { ...chemistry, subject: 'Hacked' }, pdf('y'), null)).status, 401);
  assert.equal((await fetch(`${app.url}/api/admin/papers/${paper.id}`, { method: 'DELETE' })).status, 401);
  assert.equal((await app.get('/api/admin/papers')).status, 401);
  assert.ok([404, 405].includes((await app.send('POST', '/api/papers', chemistry)).status), 'no public way to add');

  assert.deepEqual((await list()).map((row) => row.subject), ['Applied Chemistry']);
  assert.deepEqual(await app.storedFiles(), files);
});

test('the same PDF and the same exam are refused, and the answer names the paper', async () => {
  const samePdf = await add({ examYear: '2023-24' }, pdf('chemistry'));
  assert.equal(samePdf.status, 409);
  assert.match((await samePdf.json()).message, /PDF is already there: CHE-100 Applied Chemistry, End Semester 2024-25/);

  // Written a little differently, but the same stream and code.
  const sameExam = await add({ stream: 'btech', subjectCode: 'CHE100' }, pdf('another scan'));
  assert.equal(sameExam.status, 409);
  assert.match((await sameExam.json()).message, /paper is already there: CHE-100/);

  assert.equal((await app.storedFiles()).length, 1);
  assert.equal((await add({ attempt: 'Back' }, pdf('back paper'))).status, 201, 'another attempt is another paper');
});

test('mid and end papers never mix', async () => {
  assert.equal((await add({ part: 'mid' }, pdf('chemistry mid'))).status, 201);
  assert.deepEqual([...new Set((await list('mid')).map((row) => row.part))], ['mid']);
  assert.deepEqual([...new Set((await list('end')).map((row) => row.part))], ['end']);
  assert.equal((await list()).length, (await list('mid')).length + (await list('end')).length);
});

test('B.Tech semester 1 and 2 papers are saved for all branches and show only in 1st year', async () => {
  // The form sent CAI and MEC with every paper so far. The server saved ALL.
  const saved = (await (await app.get('/api/admin/papers', cookie)).json()).papers;
  assert.ok(saved.length > 0 && saved.every((paper) => paper.branches.join() === 'ALL'));
  assert.equal((await add({ part: 'mid', semester: 2, subject: 'Human Values', subjectCode: 'ENG-100', branches: [] }, pdf('values'))).status, 201);

  const { papers, branchNames } = await (await app.get('/api/papers?part=mid')).json();
  assert.deepEqual(branchCards(papers, branchNames, 'btech'), [
    { slug: '1st-year', name: '1st year', note: 'Semester 1 and 2, all branches', code: '', count: 2 },
  ]);
  assert.deepEqual(branchPapers(papers, 'btech', '1st-year').map((paper) => paper.semester).sort(), [1, 2]);
  assert.equal(branchPapers(papers, 'btech', 'cai').length, 0);
});

test('a B.Tech branch card appears with its first paper of semester 3, and ALL there means the ten branches', async () => {
  const cards = async () => {
    const { papers, branchNames } = await (await app.get('/api/papers?part=end')).json();
    return branchCards(papers, branchNames, 'btech').map((card) => [card.slug, card.count]);
  };
  assert.deepEqual(await cards(), [['1st-year', 2]]);
  // No branch name is sent: the ten B.Tech branches are always known.
  assert.equal((await add({ semester: 3, subject: 'Drawing', subjectCode: 'MEC-300', branches: ['CVL'], branchNames: {} }, pdf('drawing'))).status, 201);
  assert.deepEqual(await cards(), [['1st-year', 2], ['cvl', 1]]);

  const { paper } = await (await add({ semester: 4, subject: 'Economics', subjectCode: 'ECO-400', branches: ['ALL'] }, pdf('economics'))).json();
  const all = await cards();
  assert.equal(all.length, 11);
  assert.deepEqual(all.filter(([, count]) => count === 2).map(([slug]) => slug).sort(), ['1st-year', 'cvl']);
  await app.send('DELETE', `/api/admin/papers/${paper.id}`, {}, cookie);
});

test('one code on two subjects: both can be added, and choosing the code keeps both', async () => {
  const second = { part: 'mid', semester: 2, subject: 'English for Technical Writing', subjectCode: 'ENG-100' };
  assert.equal((await add(second, pdf('english'))).status, 201);
  assert.equal((await add(second, pdf('english again'))).status, 409, 'the same subject twice is still refused');

  const papers = branchPapers(await list('mid'), 'btech', '1st-year');
  const picked = clearedChoices(papers, { subject: '', code: 'ENG-100', year: '' }, 'code');
  assert.deepEqual(filterPapers(papers, picked).map((paper) => paper.subject).sort(), ['English for Technical Writing', 'Human Values']);
  await app.send('DELETE', `/api/admin/papers/${papers.find((paper) => paper.subject === second.subject).id}`, {}, cookie);
});

test('each branch can have its own paper for one subject code, and each shows only in its own card', async () => {
  const python = { semester: 3, subject: 'Python Programming', subjectCode: 'PYT-200', branchNames: {} };
  const ids = [];
  for (const [details, file] of [
    [{ branches: ['ECE'] }, 'python ece'],
    [{ branches: ['CSE', 'CST'] }, 'python cse'],
    [{ stream: 'BCA', branches: ['ALL'] }, 'python bca'],
  ]) {
    const answer = await add({ ...python, ...details }, pdf(file));
    assert.equal(answer.status, 201, file);
    ids.push((await answer.json()).paper.id);
  }

  const { papers, branchNames } = await (await app.get('/api/papers?part=end')).json();
  const inCard = (stream, branch) => branchPapers(papers, stream, branch).filter((paper) => paper.subjectCode === 'PYT-200').map((paper) => paper.id);
  assert.deepEqual(inCard('btech', 'ece'), [ids[0]]);
  assert.deepEqual(inCard('btech', 'cse'), [ids[1]]);
  assert.deepEqual(inCard('btech', 'cst'), [ids[1]]);
  assert.deepEqual(inCard('bca', branchCards(papers, branchNames, 'bca')[0].slug), [ids[2]]);

  // A branch still cannot get two papers for one exam.
  const again = await add({ ...python, branches: ['ECE', 'EEE'] }, pdf('python ece again'));
  assert.equal(again.status, 409);
  assert.match((await again.json()).message, /B\.Tech ECE/);
  assert.equal((await add({ ...python, branches: ['ALL'] }, pdf('python for all'))).status, 409);
  for (const id of ids) await app.send('DELETE', `/api/admin/papers/${id}`, {}, cookie);
});

test('outside B.Tech, cards are by branch from semester 1, and ALL means every branch seen in that stream', async () => {
  const bsc = { part: 'mid', stream: 'B.Sc', branchNames: { AGR: 'Agriculture', CSC: 'Computer Science' } };
  await add({ ...bsc, part: 'end', subject: 'Agronomy', subjectCode: 'AGR-111', branches: ['AGR'] }, pdf('agronomy'));
  await add({ ...bsc, part: 'end', subject: 'Java', subjectCode: 'CSC-302', semester: 5, branches: ['CSC'] }, pdf('java'));
  // Seen only in end sem papers, and still counts for the mid sem one.
  const { paper } = await (await add({ ...bsc, subject: 'Yoga', subjectCode: 'YOG-100', branches: ['ALL'] }, pdf('yoga'))).json();
  const { papers, branchNames } = await (await app.get('/api/papers?part=mid')).json();
  assert.deepEqual(branchCards(papers, branchNames, 'bsc').map((card) => card.name), ['Agriculture', 'Computer Science']);
  await app.send('DELETE', `/api/admin/papers/${paper.id}`, {}, cookie);
});

test('a new stream gets its cards by itself, first as All branches, then with real ones', async () => {
  await add({ part: 'mid', stream: 'MCA', subject: 'Web Basics', subjectCode: 'MCA-101', branches: ['ALL'] }, pdf('mca all'));
  const read = async () => (await app.get('/api/papers?part=mid')).json();
  let { papers, branchNames } = await read();
  assert.deepEqual(streamCards(papers).map((card) => [card.slug, card.count]), [['btech', 2], ['mca', 1]]);
  assert.deepEqual(branchCards(papers, branchNames, 'mca'), [{ slug: 'all', name: 'All branches', code: '', count: 1 }]);

  await add({ part: 'mid', stream: 'MCA', subject: 'Data Mining', subjectCode: 'MCA-102', branches: ['MDS'], branchNames: { MDS: 'MDS - Data Science' } }, pdf('mca one'));
  ({ papers, branchNames } = await read());
  assert.deepEqual(branchCards(papers, branchNames, 'mca'), [{ slug: 'mds', name: 'Data Science', code: 'MDS', count: 2 }]);
});

test('no card is empty, and each count is the number of papers inside', async () => {
  const { papers, branchNames } = await (await app.get('/api/papers')).json();
  for (const part of ['mid', 'end']) {
    const inPart = papers.filter((paper) => paper.part === part);
    for (const stream of streamCards(inPart)) {
      const branches = branchCards(inPart, branchNames, stream.slug);
      assert.ok(stream.count > 0 && branches.length > 0);
      for (const branch of branches) assert.equal(branchPapers(inPart, stream.slug, branch.slug).length, branch.count);
    }
  }
  assert.equal(pyqPath('end', 'btech', 'cai'), '/pyq/end/btech/cai');
});

test('switching between Mid and End keeps the branch only if it has papers there', async () => {
  const mid = await list('mid');
  const end = await list('end');
  assert.deepEqual(closestStep(mid, 'btech', '1st-year'), ['btech', '1st-year']);
  assert.deepEqual(closestStep(end, 'btech', 'cvl'), ['btech', 'cvl']);
  assert.deepEqual(closestStep(mid, 'btech', 'cvl'), ['btech']);
  assert.deepEqual(closestStep(end, 'btech', 'xyz'), ['btech']);
  assert.deepEqual(closestStep(end, 'mca', 'mds'), []);
});

test('dropdown options never lead to an empty list, and a change clears only what no longer fits', async () => {
  const papers = branchPapers(await list(), 'btech', '1st-year');
  const fields = ['semester', 'subject', 'code', 'year'];
  function walk(picked, index) {
    if (index === fields.length) return;
    for (const value of ['', ...optionsFor(papers, picked, fields[index])]) {
      const next = { ...picked, [fields[index]]: value };
      assert.ok(filterPapers(papers, next).length > 0, JSON.stringify(next));
      walk(next, index + 1);
    }
  }
  walk({ semester: '', subject: '', code: '', year: '' }, 0);

  const picked = { semester: '', subject: 'Applied Chemistry', code: 'CHE-100', year: '2024-25' };
  assert.deepEqual(clearedChoices(papers, { ...picked, subject: 'Human Values' }, 'subject'), {
    semester: '', subject: 'Human Values', code: '', year: '2024-25',
  });
});

test('max marks and time are optional, checked, and shown with the branch', async () => {
  const wrong = await (await add({ examYear: '2021-22', maxMarks: '-5', minutes: '2 hr' }, pdf('marks'))).json();
  assert.deepEqual(Object.keys(wrong.fields), ['maxMarks', 'minutes']);
  const { paper } = await (await add({ examYear: '2021-22', maxMarks: '50', minutes: '150' }, pdf('marks'))).json();
  assert.deepEqual([paper.maxMarks, paper.minutes], [50, 150]);
  const shown = (await list('end')).find((row) => row.id === paper.id);
  assert.equal(marksText(shown), '50 marks, 2 hr 30 min');
  assert.equal(branchText(shown, {}), 'B.Tech, all branches');
  await sendPaper('PUT', `/api/admin/papers/${paper.id}`, { ...chemistry, examYear: '2021-22', maxMarks: '', minutes: 60 });
  assert.equal(marksText((await list('end')).find((row) => row.id === paper.id)), '1 hr');
  await app.send('DELETE', `/api/admin/papers/${paper.id}`, {}, cookie);

  assert.equal(marksText({ maxMarks: null, minutes: null }), '');
  assert.equal(branchText({ stream: 'B.Sc', branches: ['AGR'] }, { AGR: 'Agriculture' }), 'B.Sc Agriculture');
  assert.equal(branchText({ stream: 'B.Tech', branches: ['CSE', 'CST'] }, {}), 'B.Tech CSE, CST');
  assert.equal(semesterText('5'), 'Semester 5 (3rd year)');
});

test('a paper without Mid Semester or End Semester is refused', async () => {
  const answer = await add({ part: undefined, examYear: '2020-21' }, pdf('no section'));
  assert.equal(answer.status, 400);
  assert.deepEqual((await answer.json()).fields, { part: 'Choose Mid Semester or End Semester' });
});

test('view opens in the browser, download saves with a clear name', async () => {
  const paper = (await list('end')).find((row) => row.subjectCode === 'CHE-100' && row.attempt === 'Regular');
  const view = await app.get(`/api/papers/${paper.id}/view`);
  assert.match(view.headers.get('content-disposition'), /^inline/);
  assert.equal(view.headers.get('content-type'), 'application/pdf');
  const download = await app.get(`/api/papers/${paper.id}/download`);
  assert.equal(download.headers.get('content-disposition'), 'attachment; filename="CHE-100 Applied Chemistry End Sem 2024-25.pdf"');
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), pdf('chemistry'));
  assert.equal((await app.get('/api/papers/nope/view')).status, 404);
});

test('details are checked on the server', async () => {
  const fieldsOf = async (details, file = pdf('bad')) => Object.keys((await (await add(details, file)).json()).fields ?? {});
  assert.deepEqual(await fieldsOf({ examYear: '2026-28' }), ['examYear']);
  assert.deepEqual(await fieldsOf({ examYear: '2026' }), ['examYear']);
  assert.deepEqual(await fieldsOf({ semester: 3, branches: [] }), ['branches']);
  assert.deepEqual(await fieldsOf({ semester: 3, branches: ['NEW'] }), ['branches'], 'a new branch needs its full name');
  assert.deepEqual(await fieldsOf({ part: 'both', attempt: 'Maybe', semester: 0 }), ['part', 'semester', 'attempt']);
  assert.deepEqual(await fieldsOf({ examYear: '1999-00', part: 'mid' }), ['examYear']);
  assert.deepEqual(await fieldsOf({ examYear: '2020-21' }, Buffer.from('not a pdf')), ['file']);
  assert.deepEqual(await fieldsOf({ examYear: '2020-21' }, null), ['file']);
});

test('the admin can change details, replace the PDF and delete', async () => {
  const paper = (await list('end')).find((row) => row.subjectCode === 'MEC-300');
  const route = `/api/admin/papers/${paper.id}`;
  const details = { ...chemistry, subject: 'Drawing', subjectCode: 'MEC-300', semester: 3, branches: ['CVL'] };
  const before = await app.storedFiles();

  assert.equal((await sendPaper('PUT', route, { ...details, semester: 4 })).status, 200);
  assert.deepEqual(await app.storedFiles(), before, 'the PDF stays when only details change');
  assert.equal((await sendPaper('PUT', route, details, pdf('chemistry'))).status, 409);
  assert.equal((await sendPaper('PUT', route, details, pdf('clean scan'))).status, 200);
  assert.equal((await app.storedFiles()).length, before.length);
  const file = await app.get(`/api/papers/${paper.id}/download`);
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), pdf('clean scan'));

  assert.equal((await app.send('DELETE', route, {}, cookie)).status, 200);
  assert.equal((await app.get(`/api/papers/${paper.id}/download`)).status, 404);
  assert.equal((await app.storedFiles()).length, before.length - 1);
});

test('search finds papers by subject name and code', async () => {
  const found = async (q) => (await (await app.get(`/api/search?q=${encodeURIComponent(q)}`)).json()).papers;
  assert.equal((await found('applied chem')).length, 3);
  assert.deepEqual((await found('eng-100')).map((row) => [row.part, row.examYear]), [['mid', '2024-25']]);
  assert.equal((await found('zzz')).length, 0);
});

test('importing twice adds 19 and then 0, and clearing sample notes leaves papers alone', async () => {
  for (const { id } of await list()) await app.send('DELETE', `/api/admin/papers/${id}`, {}, cookie);
  const folder = path.join(config.uploadsDir, '..', `import-${path.basename(config.uploadsDir)}`);
  await fs.mkdir(folder);
  try {
    const papers = Array.from({ length: 19 }, (_, i) => ({
      file: `${i}.pdf`, part: i < 8 ? 'mid' : 'end', stream: 'B.Tech', branches: i % 2 ? ['ALL'] : ['CSE'],
      semester: 1, subject: `Subject ${i}`, code: `SUB-${i}`, examYear: '2025-26', attempt: null, qCode: `Q${i}`,
      maxMarks: 50, minutes: 150,
    }));
    await fs.writeFile(path.join(folder, 'papers.json'), JSON.stringify({ branchNames: { CSE: 'CSE - Computer Science' }, papers }));
    await Promise.all(papers.map(({ file }) => fs.writeFile(path.join(folder, file), pdf(file))));

    const { importPapers } = await import('../src/lib/import-papers.js');
    assert.deepEqual(await importPapers(folder), { added: 19, skipped: 0, failed: 0 });
    assert.deepEqual(await importPapers(folder), { added: 0, skipped: 19, failed: 0 });

    const { Paper } = await import('../src/models/paper.js');
    const stored = await Paper.collection.find().toArray();
    assert.ok(stored.every((paper) => paper.maxMarks === 50 && paper.minutes === 150));
    assert.ok(!JSON.stringify([stored, await list()]).includes('qCode'), 'the question paper code is never stored or sent');

    const uri = `${process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017'}/lumester_test_papers`;
    const env = { ...process.env, MONGODB_URI: uri, UPLOADS_DIR: config.uploadsDir, STORAGE: 'local' };
    await promisify(execFile)(process.execPath, [path.join(import.meta.dirname, '../scripts/seed.js'), '--clear'], { env });
    assert.equal((await list('mid')).length, 8);
    assert.equal((await list('end')).length, 11);
    assert.equal((await app.storedFiles()).length, 19);
  } finally {
    await fs.rm(folder, { recursive: true, force: true });
  }
});
