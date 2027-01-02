/**
 * Writes the lists in public/official: which question papers universities and their colleges keep open for everyone, by subject.
 * The PDFs stay where they are, the site only shows the way there. Run `npm run papers:official` again when a new exam is over,
 * or only for some of them, like `npm run papers:official -- anna jntuh`.
 */
import fs from 'node:fs/promises';
import * as anna from './papers-of-anna.js';
import * as bput from './papers-of-bput.js';
import * as jntuh from './papers-of-jntuh.js';
import * as rgpv from './papers-of-rgpv.js';

const LISTS = { bput, anna, jntuh, rgpv };
const wanted = process.argv.slice(2).filter((name) => Object.hasOwn(LISTS, name));

for (const name of wanted.length ? wanted : Object.keys(LISTS)) {
  console.log(`Reading the papers of ${name}${['anna', 'jntuh'].includes(name) ? '. This takes some minutes' : ''}`);
  try {
    const subjects = await LISTS[name].read();
    if (!subjects.length) throw new Error('No papers were there');
    await fs.writeFile(new URL(`../public/official/${name}.json`, import.meta.url), `[\n${subjects.map((subject) => JSON.stringify(subject)).join(',\n')}\n]\n`);
    console.log(`${subjects.reduce((sum, { papers }) => sum + papers.length, 0)} papers in ${subjects.length} subjects`);
  } catch (error) {
    console.log(`${error.message}. The list of ${name} stays as it was. Try again later`);
  }
}
