import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { details, pdf, startTestApp } from './helpers.js';

let app;
let cookie;
before(async () => {
  app = await startTestApp('notes');
  cookie = await app.login();
});
after(() => app.stop());

const waiting = async () => (await (await app.get('/api/admin/notes?status=pending', cookie)).json()).notes;

test('a note is hidden until the admin approves it, then shows everywhere', async () => {
  assert.equal((await app.upload()).status, 201);
  const [note] = await waiting();

  assert.equal((await (await app.get('/api/notes')).json()).total, 0);
  assert.equal((await (await app.get('/api/search?q=data')).json()).notes.length, 0);
  assert.equal((await (await app.get('/api/notes/options')).json()).combinations.length, 0);
  assert.equal((await app.get(`/api/notes/${note.id}/download`)).status, 404);

  assert.equal((await app.send('POST', `/api/admin/notes/${note.id}/approve`, {}, cookie)).status, 200);

  const list = await (await app.get('/api/notes?subjectCode=DEMO-301&semester=3')).json();
  assert.equal(list.total, 1);
  assert.deepEqual(Object.keys(list.notes[0]).sort(), [
    'branch', 'contributorBranch', 'contributorName', 'id', 'semester', 'stream', 'subject', 'subjectCode', 'title', 'year',
  ]);
  const { combinations } = await (await app.get('/api/notes/options')).json();
  assert.deepEqual(combinations, [
    { stream: 'B.Tech', branch: 'CSE', subject: 'Data Structures', subjectCode: 'DEMO-301', semester: 3 },
  ]);
  const download = await app.get(`/api/notes/${note.id}/download`);
  assert.equal(download.status, 200);
  assert.match(download.headers.get('content-disposition'), /^attachment; filename="?Data-Structures-DEMO-301-Test-Verma-2025\.pdf"?$/);
  assert.deepEqual(Buffer.from(await download.arrayBuffer()), pdf());
});

test('approval reuses the live spelling but keeps different subjects apart', async () => {
  await app.upload({ stream: 'btech', branch: 'cse', subject: 'data  structures' });
  await app.upload({ subject: 'Data Structures++' });
  for (const note of await waiting()) await app.send('POST', `/api/admin/notes/${note.id}/approve`, {}, cookie);
  const { combinations } = await (await app.get('/api/notes/options')).json();
  assert.deepEqual(combinations.map((row) => row.subject).sort(), ['Data Structures', 'Data Structures++']);
  assert.deepEqual([...new Set(combinations.map((row) => row.stream))], ['B.Tech']);
});

test('search needs every word and treats symbols as plain text', async () => {
  const count = async (q) => (await (await app.get(`/api/search?q=${encodeURIComponent(q)}`)).json()).notes.length;
  assert.equal(await count('structures verma'), 3);
  assert.equal(await count('structures physics'), 0);
  assert.equal(await count('++'), 1);
  assert.equal(await count('.*'), 0);
  assert.equal(await count('   '), 0);
});

test('rejected notes leave the site, and only they can be deleted', async () => {
  const [note] = (await (await app.get('/api/admin/notes?status=approved', cookie)).json()).notes;
  assert.equal((await app.send('DELETE', `/api/admin/notes/${note.id}`, {}, cookie)).status, 409);
  const files = (await app.storedFiles()).length;
  await app.send('POST', `/api/admin/notes/${note.id}/reject`, {}, cookie);
  assert.equal((await app.get(`/api/notes/${note.id}/download`)).status, 404);
  assert.equal((await app.send('DELETE', `/api/admin/notes/${note.id}`, {}, cookie)).status, 200);
  assert.equal((await app.storedFiles()).length, files - 1);
});

test('the admin can fix details, with the same checks', async () => {
  await app.upload();
  const [note] = await waiting();
  const bad = await app.send('PUT', `/api/admin/notes/${note.id}`, { ...note, semester: 40 }, cookie);
  assert.equal(bad.status, 400);
  assert.ok((await bad.json()).fields.semester);
  const good = await app.send('PUT', `/api/admin/notes/${note.id}`, { ...note, subject: 'Physics', status: 'approved' }, cookie);
  assert.equal((await good.json()).note.subject, 'Physics');
  assert.equal((await waiting()).length, 1, 'editing never publishes');
});

test('an import puts modules online in order, once, and every branch finds the 1st year', async () => {
  const { importNotes } = await import('../src/lib/import-notes.js');
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'lumester-notes-'));
  await fs.writeFile(path.join(folder, 'notes.pdf'), pdf());
  const titles = ['Module 2: Laser', 'Module 1: Waves'];
  const notes = titles.map((title) => ({ ...details, file: 'notes.pdf', title, subject: 'Applied Physics', subjectCode: 'DEMO-100', semester: 1 }));
  await fs.writeFile(path.join(folder, 'notes.json'), JSON.stringify({ notes: [...notes, { ...notes[0], title: 'x'.repeat(81) }] }));
  assert.deepEqual(await importNotes(folder), { added: 2, skipped: 0, failed: 1 });
  assert.deepEqual(await importNotes(folder), { added: 0, skipped: 2, failed: 1 });
  await fs.rm(folder, { recursive: true });

  const list = await (await app.get('/api/notes?subjectCode=DEMO-100&branch=Mechanical')).json();
  assert.deepEqual(list.notes.map(({ title, branch }) => [title, branch]), [['Module 1: Waves', 'All branches'], ['Module 2: Laser', 'All branches']]);
  const download = await app.get(`/api/notes/${list.notes[0].id}/download`);
  assert.match(download.headers.get('content-disposition'), /Applied-Physics-DEMO-100-Module-1-Waves-Test-Verma-2025\.pdf/);
  assert.equal((await (await app.get('/api/search?q=laser')).json()).notes.length, 1);
});

test('odd input gets a clean answer', async () => {
  assert.equal((await app.get('/api/notes/not-an-id/download')).status, 404);
  assert.equal((await app.get('/api/notes?stream[$ne]=x&stream=a&stream=b')).status, 200);
  assert.equal((await app.get('/api/notes?page=-4')).status, 200);
  assert.equal((await app.get('/api/nothing')).status, 404);
});
