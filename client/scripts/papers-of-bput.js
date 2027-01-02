/** The question papers of BPUT that the library of PMEC Berhampur keeps open for everyone on Google Drive. */
import { load } from './load.js';
import { bySubject, readPaperName } from './paper-names.js';
import { plainText } from './read-html.js';

/** One folder for each exam year. The special exam of 2018-19 is left out, its files are not PDFs. */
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

/** The PDFs on the page of a folder: [{ id, name }] */
export const filesOf = (html) =>
  [...html.matchAll(/id="entry-([\w-]+)"[\s\S]*?flip-entry-title">([^<]*)</g)]
    .map(([, id, name]) => ({ id, name: plainText(name) }))
    .filter(({ name }) => /\.pdf$/i.test(name));

/** The name of a file says everything about the paper. */
export const subjectsOf = (years) =>
  bySubject(
    Object.entries(years)
      .flatMap(([year, files]) =>
        files.map(({ id, name }) => {
          const { subject, semester, stream, attempt, branches } = readPaperName(name);
          return [subject, [year, [stream, semester && `Semester ${semester}`, attempt].filter(Boolean).join(', '), branches.join(', '), id]];
        }),
      )
      .sort(([, a], [, b]) => a[1].localeCompare(b[1])),
  );

export async function read() {
  const years = await Promise.all(
    Object.entries(FOLDERS).map(async ([year, id]) => {
      const files = filesOf(await load(`https://drive.google.com/embeddedfolderview?id=${id}`));
      if (!files.length) throw new Error(`the folder of ${year} is empty`);
      return [year, files];
    }),
  );
  return subjectsOf(Object.fromEntries(years));
}
