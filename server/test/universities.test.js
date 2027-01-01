import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { findUniversities, officialPapers, papersOf, UNIVERSITIES, universityAt } from '../../client/src/lib/universities.js';
import { samplePdf } from '../scripts/sample-pdf.js';
import { startTestApp } from './helpers.js';

let app;
let cookie;
before(async () => {
  app = await startTestApp('universities');
  cookie = await app.login();
});
after(() => app.stop());

const exam = {
  part: 'end', stream: 'B.Tech', branches: ['ALL'], semester: 5, subject: 'Operating Systems',
  subjectCode: 'CSE-301', examYear: '2026-27', attempt: 'Regular',
};

function add(details, name) {
  const form = new FormData();
  form.set('details', JSON.stringify({ ...exam, ...details }));
  form.set('file', new Blob([samplePdf([name])], { type: 'application/pdf' }), 'paper.pdf');
  return fetch(`${app.url}/api/admin/papers`, { method: 'POST', body: form, headers: { cookie } });
}
const list = async () => (await (await app.get('/api/papers')).json()).papers;

test('a paper without a university is from NIST, and another university can have the same exam', async () => {
  assert.equal((await add({}, 'nist')).status, 201);
  assert.equal((await add({ university: 'Utkal University' }, 'utkal')).status, 201);
  assert.equal((await add({ university: 'utkal  university' }, 'utkal again')).status, 409);

  const papers = await list();
  assert.deepEqual(papers.map((paper) => paper.university).sort(), ['NIST University', 'Utkal University']);
  // Only NIST has its fixed list of branches. At Utkal nobody has to choose one.
  const at = (slug) => papersOf(universityAt(slug, papers), papers)[0].branches;
  assert.ok(at('nist').includes('CAI'));
  assert.deepEqual(at('utkal'), ['ALL']);
});

test('papers from before the universities get the name of the first one', async () => {
  const { Paper, preparePapers } = await import('../src/models/paper.js');
  await Paper.collection.updateMany({ university: 'NIST University' }, { $unset: { university: '' } });
  await preparePapers();
  assert.equal(await Paper.countDocuments({ university: 'NIST University' }), 1);
});

test('a college brings up its university, and only universities with papers can be opened', () => {
  const papers = [{ university: 'NIST University', part: 'end' }];
  const { open, waiting } = findUniversities(papers, 'end');
  assert.equal(open[0].slug, 'nist');
  assert.equal(open.length + waiting.length, UNIVERSITIES.length);
  assert.ok(open.every((university) => university.ownPapers || officialPapers(university, 'end')));

  const pmec = findUniversities(papers, 'end', 'pmec berhampur');
  assert.deepEqual(pmec.open.map(({ slug }) => slug), ['bput']);
  assert.match(pmec.open[0].fitting[0], /Parala Maharaja/);
  assert.deepEqual(findUniversities(papers, 'end', 'nist').open.map(({ slug }) => slug), ['nist']);
  assert.ok(findUniversities([...papers, { university: 'KIIT', part: 'end' }], 'end', 'kiit').open.length, 'a new university opens with its first paper');
});

test('in Mid Semester only the official pages that have Mid papers are left', () => {
  assert.deepEqual(findUniversities([], 'mid').open.map(({ slug }) => slug), ['vssut']);
  assert.deepEqual(officialPapers(universityAt('vssut', []), 'mid').links.map(({ name }) => name), ['Production Engineering']);
  assert.ok(findUniversities([], 'end').open.length > 5);
});

test('every address is used once, and links go to secure pages', () => {
  const slugs = UNIVERSITIES.map(({ slug }) => slug);
  assert.equal(new Set(slugs).size, slugs.length);
  const links = UNIVERSITIES.flatMap((university) => officialPapers(university, 'end')?.links ?? []).map(({ href }) => href);
  assert.equal(new Set(links).size, links.length);
  assert.ok(links.every((href) => href.startsWith('https://')));
});
