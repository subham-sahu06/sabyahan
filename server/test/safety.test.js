import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Admin, setAdmin } from '../src/models/admin.js';
import { pdf, startTestApp } from './helpers.js';

let app;
before(async () => {
  app = await startTestApp('safety', { uploadsPerHour: 6, failedLoginsPer15Min: 3 });
});
after(() => app.stop());

const login = (username, password) => app.send('POST', '/api/admin/login', { username, password });

test('uploads: only real PDFs under 20 MB, and nothing is kept from a refused one', async () => {
  const fake = await app.upload({}, Buffer.from('<html>not a pdf</html>'));
  assert.equal(fake.status, 400);
  assert.equal((await fake.json()).fields.file, 'This file is not a PDF');

  const missing = await app.upload({ subject: '  ', year: 1890 }, null);
  assert.deepEqual(Object.keys((await missing.json()).fields).sort(), ['file', 'subject', 'year']);

  const real = pdf();
  const marker = real.lastIndexOf('%%EOF');
  const padded = (size) => Buffer.concat([real.subarray(0, marker), Buffer.alloc(size - real.length, '%'), real.subarray(marker)]);
  const limit = 20 * 1024 * 1024;
  assert.equal((await app.upload({}, padded(limit + 1024))).status, 413);
  assert.deepEqual(await app.storedFiles(), []);
  assert.equal((await app.upload({}, padded(limit - 1024))).status, 201);
  assert.equal((await app.storedFiles()).length, 1);
});

test('uploads are rate limited', async () => {
  await app.upload();
  await app.upload();
  const blocked = await app.upload();
  assert.equal(blocked.status, 429);
  assert.match((await blocked.json()).message, /Too many uploads/);
});

test('every admin route needs a login', async () => {
  const id = '0'.repeat(24);
  const calls = [
    ['GET', '/api/admin/me'], ['GET', '/api/admin/notes'], ['GET', `/api/admin/notes/${id}/file`],
    ['PUT', `/api/admin/notes/${id}`], ['POST', `/api/admin/notes/${id}/approve`],
    ['POST', `/api/admin/notes/${id}/reject`], ['DELETE', `/api/admin/notes/${id}`],
  ];
  for (const [method, route] of calls) {
    const res = method === 'GET' ? await app.get(route) : await app.send(method, route);
    assert.equal(res.status, 401, `${method} ${route}`);
  }
  assert.equal((await app.get('/api/admin/me', 'sabyahan_admin=forged.token.here')).status, 401);
});

test('the password is stored as a hash and the cookie is locked down', async () => {
  const admin = await Admin.findOne();
  assert.match(admin.passwordHash, /^\$2[aby]\$12\$/);
  const res = await login('testadmin', 'test-password-1');
  assert.match(res.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
});

test('a new password signs out old sessions', async () => {
  const cookie = await app.login();
  assert.equal((await app.get('/api/admin/me', cookie)).status, 200);
  await setAdmin('testadmin', 'test-password-1');
  assert.equal((await app.get('/api/admin/me', cookie)).status, 401);
  assert.equal(await Admin.countDocuments(), 1);
});

test('wrong logins are limited, even with the right password afterwards', async () => {
  for (let i = 0; i < 3; i += 1) assert.equal((await login('testadmin', 'wrong-password')).status, 401);
  assert.equal((await login('testadmin', 'test-password-1')).status, 429);
});
