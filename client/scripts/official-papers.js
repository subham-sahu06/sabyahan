/**
 * Writes public/official/bput.json, the list of question papers that the library of PMEC Berhampur keeps open for everyone.
 * The PDFs stay in the library, the site only shows where they are. Run `npm run papers:official` again when a new exam year is there.
 */
import fs from 'node:fs/promises';
import net from 'node:net';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readPaperName, subjectKey } from './paper-names.js';

/** One folder on Google Drive for each exam year. The special exam of 2018-19 is left out, its files are not PDFs. */
const FOLDERS = {
  '2025-26': '1TF1HGusSMhp9XT9Y1Q9KvjGjGvPU5bv5',
  '2024-25': '13NZeC2OYYxE689mkiTJoFplYPzSlodVT',
  '2023-24': '1F-T6L6q24YeG-rZayDWJG2spEKP3Brgd',
  '2022-23': '1-8I7RO7Qo85H57S-QLpMmGNP4Yx1Cm9v',
  '2021-22': '1dAa4gxmJqMn_vzlhsqqDz7uUgH4zv38L',
  '2019-20': '1VRywDBY3cs3_ns1fj4mSx3XykWfGrKGP',
  '2018-19': '1NtFL2uR6emBc6Zqwu6HHPv-z2grKa-8F',
  '2017-18': '1WMJvj86YYDtFE2-XjWSkQvFljQUi1z22',
  '2016-17': '1ZgNrOe_msU5jCGL7tkBb-uJV1qskW_kF',
  '2015-16': '1FBY3JRxJNUt9Rx9_ULHO9u_0PTEjyNgO',
};
const FILE = fileURLToPath(new URL('../public/official/bput.json', import.meta.url));

const SIGNS = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };
const plainText = (html) =>
  html
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (all, name) => SIGNS[name] ?? all)
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

/** The PDFs on the page of a folder: [{ id, name }] */
export const filesOf = (html) =>
  [...html.matchAll(/id="entry-([\w-]+)"[\s\S]*?flip-entry-title">([^<]*)</g)]
    .map(([, id, name]) => ({ id, name: plainText(name) }))
    .filter(({ name }) => /\.pdf$/i.test(name));

/**
 * One entry for each subject: { name, papers }. A paper is [exam year, what its name says about it, branches, id on Google Drive],
 * newest first. It is that short because there are thousands of them.
 */
export function subjectsOf(years) {
  const subjects = new Map();
  for (const [year, files] of Object.entries(years)) {
    for (const { id, name } of files) {
      const { subject, semester, stream, attempt, branches } = readPaperName(name);
      const key = subjectKey(subject);
      if (!key) continue;
      if (!subjects.has(key)) subjects.set(key, { names: new Map(), papers: [] });
      const { names, papers } = subjects.get(key);
      names.set(subject, (names.get(subject) ?? 0) + 1);
      papers.push([year, [stream, semester && `Semester ${semester}`, attempt].filter(Boolean).join(', '), branches.join(', '), id]);
    }
  }
  return [...subjects.values()]
    .map(({ names, papers }) => ({
      // Of two ways to write a subject the more common one is its name.
      name: [...names].sort((a, b) => b[1] - a[1])[0][0],
      papers: papers.sort((a, b) => b[0].localeCompare(a[0]) || a[1].localeCompare(b[1])),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

async function load(address) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(address, { signal: AbortSignal.timeout(120_000) });
      if (!response.ok) throw new Error(`it answered ${response.status}`);
      return await response.text();
    } catch (error) {
      if (attempt === 3) throw new Error(`Google Drive did not open, ${error.cause?.code ?? error.message}`);
    }
  }
}

async function main() {
  // Node gives up on a slow connection after a quarter of a second. That is too short for the internet of a hostel.
  net.setDefaultAutoSelectFamilyAttemptTimeout(10_000);
  console.log('Reading the question papers of the library. This takes a minute');
  const years = await Promise.all(
    Object.entries(FOLDERS).map(async ([year, id]) => {
      const files = filesOf(await load(`https://drive.google.com/embeddedfolderview?id=${id}`));
      if (!files.length) throw new Error(`The folder of ${year} is empty`);
      return [year, files];
    }),
  );
  const subjects = subjectsOf(Object.fromEntries(years));
  await fs.writeFile(FILE, `[\n${subjects.map((subject) => JSON.stringify(subject)).join(',\n')}\n]\n`);
  console.log(`BPUT: ${subjects.reduce((sum, { papers }) => sum + papers.length, 0)} papers in ${subjects.length} subjects`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main().catch((error) => console.log(`${error.message}. The list stays as it was. Try again later with npm run papers:official`));
}
