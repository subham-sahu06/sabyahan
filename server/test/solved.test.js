import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { blocksOf, groupsOf, marksOf, papersWithIt, readSolved } from '../../client/src/lib/solved-text.js';

const SAMPLE = `---
subject: Physics
papers: 2024-25, 2023-24
checked:
---

# Waves

## What is a wave?
> 2023-24 | 1 a | 2 | Define a wave | and name one.

It **carries** energy.

# Heat

## What is heat?
> 2024-25 | 1 b | 2 | What is heat?
> 2023-24 | 2 a | 8 | Explain heat.

Energy that moves.

## How is heat measured?
> 2023-24 | 2 a | 8 | Explain heat.

With a calorimeter.
`;

test('the topic that came in the most papers is first, and a question that two answers share counts once', () => {
  const { subject, papers, topics } = readSolved(SAMPLE);
  assert.equal(subject, 'Physics');
  assert.deepEqual(papers, ['2024-25', '2023-24']);
  assert.deepEqual(topics.map(({ title, slug, rank, papers: count, marks }) => [title, slug, rank, count, marks]), [
    ['Heat', 'heat', 1, 2, [2, 8]],
    ['Waves', 'waves', 2, 1, [2]],
  ]);
  assert.deepEqual(topics[1].questions[0].asked, [{ paper: '2023-24', number: '1 a', marks: 2, words: 'Define a wave | and name one.' }]);
  assert.deepEqual(groupsOf(topics).map((group) => papersWithIt(group.papers, papers.length)), ['In all 2 papers', 'In 1 of 2 papers']);
  assert.equal(marksOf(topics[0]), '2 and 8 marks');
});

test('an answer is read as paragraphs, lists, tables, programs and drawings', () => {
  const text = 'One\ntwo\n\n- a\n- b\n1. c\n\n| x | y |\n| --- | --- |\n| 1 | 2 |\n\n```\nif (a)\n\n  b();\n```\n```gantt\nP1 0 8\n```';
  assert.deepEqual(blocksOf(text), [
    { type: 'paragraph', text: 'One two' },
    { type: 'list', items: ['a', 'b'] },
    { type: 'steps', items: ['c'] },
    { type: 'table', head: ['x', 'y'], rows: [['1', '2']] },
    { type: 'program', lines: ['if (a)', '', '  b();'] },
    { type: 'gantt', lines: ['P1 0 8'] },
  ]);
});

const folder = new URL('../../client/src/solved/', import.meta.url);
const drawings = readFileSync(new URL('../../client/src/components/Figures.jsx', import.meta.url), 'utf8').split('export const FIGURES')[1];

for (const file of readdirSync(folder, { recursive: true }).filter((name) => name.endsWith('.md'))) {
  test(`every question in ${file} says where it was asked and has an answer`, () => {
    const { papers, topics, ...head } = readSolved(readFileSync(new URL(file, folder), 'utf8'));
    for (const name of ['university', 'stream', 'semester', 'subject', 'code']) assert.ok(head[name], name);
    assert.equal(new Set(topics.map(({ slug }) => slug)).size, topics.length, 'two topics have the same address');
    for (const { title, asked, blocks } of topics.flatMap(({ questions }) => questions)) {
      assert.ok(asked.length && asked.every(({ paper, number, marks, words }) => papers.includes(paper) && number && marks > 0 && words), title);
      assert.ok(blocks.length, title);
      for (const { type, lines, head: cells, rows } of blocks) {
        if (type === 'figure') assert.match(drawings, new RegExp(`\\b${lines[0]}:`), title);
        if (type === 'table') assert.ok(rows.every((row) => row.length === cells.length), `${title}: a row of a table has too many or too few cells`);
      }
    }
  });
}
