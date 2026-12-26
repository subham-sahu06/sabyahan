import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import mongoose from 'mongoose';
import { config, requireConfig } from '../src/config.js';
import { Admin, setAdmin } from '../src/models/admin.js';

requireConfig('mongoUri');

let hidden = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!hidden) process.stdout.write(chunk, encoding);
    done();
  },
});
const prompt = readline.createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });

async function askHidden(question) {
  process.stdout.write(question);
  hidden = true;
  const answer = await prompt.question('');
  hidden = false;
  process.stdout.write('\n');
  return answer;
}

function stop(message) {
  console.error(message);
  process.exit(1);
}

const username = (await prompt.question('Admin username: ')).trim();
if (!username) stop('Username cannot be empty');
const password = await askHidden('Password, at least 10 characters: ');
if (password.length < 10) stop('Password is too short');
if (Buffer.byteLength(password) > 72) stop('Password is too long, keep it under 72 characters');
if ((await askHidden('Same password again: ')) !== password) stop('The two passwords do not match');
prompt.close();

await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 8000 });
await Admin.init();
await setAdmin(username, password);
await mongoose.disconnect();
console.log(`Admin login saved for "${username}". Any older login is now signed out.`);
