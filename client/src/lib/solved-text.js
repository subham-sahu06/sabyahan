/** "# Title" or "## Title" and everything under it, up to the next one */
const partsOf = (text, mark) =>
  text.split(new RegExp(`^${mark} `, 'm')).slice(1).map((part) => {
    const end = part.indexOf('\n');
    return { title: part.slice(0, end).trim(), text: part.slice(end + 1) };
  });

const cellsOf = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());

/** How each line of an answer begins. A line that fits none of them belongs to a paragraph. */
const KINDS = [
  { type: 'table', starts: /^\|/ },
  { type: 'list', starts: /^- / },
  { type: 'steps', starts: /^\d+\. / },
];

/**
 * The small part of Markdown that answers are written in: paragraphs, lists, tables and text between two lines of ```.
 * The word after the first ``` says what it is: a figure, a gantt chart, the frames of a memory, the path of a disk head, or nothing for a program.
 */
export function blocksOf(text) {
  const blocks = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.startsWith('```')) {
      const end = lines.indexOf('```', i + 1);
      blocks.push({ type: line.slice(3).trim() || 'program', lines: lines.slice(i + 1, end) });
      i = end;
      continue;
    }
    const { type, starts } = KINDS.find((kind) => kind.starts.test(line)) ?? { type: 'paragraph', starts: /^(?!```|\||- |\d+\. )\S/ };
    const from = i;
    while (i + 1 < lines.length && starts.test(lines[i + 1])) i += 1;
    const own = lines.slice(from, i + 1);
    if (type === 'table') blocks.push({ type, head: cellsOf(own[0]), rows: own.slice(2).map(cellsOf) });
    else if (type === 'paragraph') blocks.push({ type, text: own.join(' ') });
    else blocks.push({ type, items: own.map((item) => item.replace(starts, '')) });
  }
  return blocks;
}

/** "> 2024-25 Back | 2 g | 6 | the words of the question": in which paper it was asked, where, for how many marks and how. */
function askedIn(line) {
  const [paper, number, marks, ...words] = line.slice(1).split('|').map((part) => part.trim());
  return { paper, number, marks: Number(marks), words: words.join(' | ') };
}

function questionOf({ title, text }) {
  const lines = text.split('\n');
  return {
    title,
    asked: lines.filter((line) => line.startsWith('>')).map(askedIn),
    blocks: blocksOf(lines.filter((line) => !line.startsWith('>')).join('\n')),
  };
}

/** Each place in a paper once, also when two answers share one question. */
const placesOf = (asked) => [...new Map(asked.map((one) => [`${one.paper} ${one.number}`, one])).values()];

/**
 * One file of solved papers: { university, subject, code, papers, topics, … }. The topic that came in the most papers is first.
 * Where two came equally often, the one that had more marks is first.
 */
export function readSolved(file) {
  const [, top, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(file);
  const head = Object.fromEntries(top.split('\n').map((line) => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()]));
  const topics = partsOf(body, '#').map(({ title, text }) => {
    const questions = partsOf(text, '##').map(questionOf);
    const places = placesOf(questions.flatMap(({ asked }) => asked));
    return {
      title,
      slug: title.toLowerCase().replaceAll("'", '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      questions,
      papers: new Set(places.map(({ paper }) => paper)).size,
      marks: places.map(({ marks }) => marks),
    };
  });
  const total = ({ marks }) => marks.reduce((sum, one) => sum + one, 0);
  return {
    ...head,
    papers: head.papers.split(', '),
    topics: topics.sort((a, b) => b.papers - a.papers || total(b) - total(a)).map((topic, i) => ({ ...topic, rank: i + 1 })),
  };
}

/** The topics in groups, by the number of papers they came in. */
export function groupsOf(topics) {
  const counts = [...new Set(topics.map(({ papers }) => papers))];
  return counts.map((papers) => ({ papers, topics: topics.filter((topic) => topic.papers === papers) }));
}

export const papersWithIt = (papers, of) => (papers === of ? `In all ${of} papers` : `In ${papers} of ${of} papers`);

/** "2, 6 and 8 marks": for how many marks the questions of a topic came. */
export const marksOf = ({ marks }) => `${new Intl.ListFormat('en-GB').format([...new Set(marks)].sort((a, b) => a - b).map(String))} marks`;
