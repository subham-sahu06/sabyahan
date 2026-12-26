import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { config } from '../src/config.js';
import { samplePdf } from '../scripts/sample-pdf.js';

/** Starts the app on a free port with its own empty database and upload folder. */
export async function startTestApp(name, limits) {
  config.sessionSecret = 'only-for-tests';
  config.storage = 'local';
  config.uploadsDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sabyahan-test-'));
  const base = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017';
  await mongoose.connect(`${base}/sabyahan_test_${name}`, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.dropDatabase();

  const { createApp } = await import('../src/app.js');
  const { setAdmin } = await import('../src/models/admin.js');
  await setAdmin('testadmin', 'test-password-1');
  const server = createApp({ uploadsPerHour: 100, failedLoginsPer15Min: 100, ...limits }).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;

  return {
    url,
    get: (route, cookie) => fetch(url + route, { headers: cookie ? { cookie } : {} }),
    send: (method, route, body, cookie) =>
      fetch(url + route, {
        method,
        headers: { 'content-type': 'application/json', ...(cookie && { cookie }) },
        body: JSON.stringify(body ?? {}),
      }),
    upload(fields = {}, file = pdf()) {
      const form = new FormData();
      for (const [key, value] of Object.entries({ ...details, ...fields })) form.set(key, String(value));
      if (file) form.set('file', new Blob([file], { type: 'application/pdf' }), 'notes.pdf');
      return fetch(`${url}/api/notes`, { method: 'POST', body: form });
    },
    async login() {
      const res = await this.send('POST', '/api/admin/login', { username: 'testadmin', password: 'test-password-1' });
      return res.headers.get('set-cookie').split(';')[0];
    },
    storedFiles: () => fs.readdir(config.uploadsDir),
    async stop() {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
      await fs.rm(config.uploadsDir, { recursive: true, force: true });
    },
  };
}

export const pdf = () => samplePdf(['Test file']);

export const details = {
  stream: 'B.Tech',
  branch: 'CSE',
  subject: 'Data Structures',
  subjectCode: 'demo-301',
  semester: 3,
  contributorName: 'Test Verma',
  contributorBranch: 'CSE',
  year: 2025,
};
