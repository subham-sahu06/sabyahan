import { ALL_BRANCHES } from '../lib/note-options.js';
import { SubjectCard } from './SubjectGrid.jsx';
import { Button } from './ui.jsx';

function groupBySubject(notes) {
  const groups = new Map();
  for (const note of notes) {
    const key = JSON.stringify([note.subject, note.subjectCode, note.semester, note.branch, note.stream]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(note);
  }
  return [...groups];
}

const personOf = ({ contributorName, contributorBranch, year }) => `${contributorName}, ${contributorBranch}, ${year}`;

/** One PDF. "Module 1: Laser" stands in two lines, first the part and then what is in it. */
function NoteRow({ note, showPerson }) {
  const [part, ...topics] = note.title.split(': ');
  const lines = note.title
    ? [part, topics.join(': '), showPerson && personOf(note)]
    : [note.contributorName, `${note.contributorBranch}, ${note.year}`];
  const [first, ...more] = lines.filter(Boolean);
  return (
    <li className="flex items-center gap-4">
      <div className="min-w-0 flex-1">
        <p className="break-words font-medium">{first}</p>
        {more.map((line) => <p key={line} className="break-words text-sm text-ink-2">{line}</p>)}
      </div>
      <Button
        look="line"
        href={`/api/notes/${note.id}/download`}
        download
        aria-label={`Download ${note.subject} notes${note.title && `, ${note.title},`} by ${note.contributorName}, ${note.year}`}
      >
        Download
      </Button>
    </li>
  );
}

/**
 * Three cards stand in a row on a laptop, and the two or four that are left over stand two in a row.
 * On a tablet there are two in a row, and a last one without a neighbour takes the whole row.
 */
function widthOf(i, count) {
  if (count === 1) return 'lg:col-span-2';
  const leftOver = count % 3 === 1 ? 4 : count % 3;
  const alone = count % 2 && i === count - 1;
  return `${alone ? 'sm:col-span-2' : ''} ${i < count - leftOver ? 'lg:col-span-2' : 'lg:col-span-3'}`;
}

export function NoteList({ notes }) {
  const subjects = groupBySubject(notes);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
      {subjects.map(([key, group], i) => {
        const { subject, subjectCode, semester, branch, stream } = group[0];
        // When one person shared all the parts, the name stands once at the top and not in every row.
        const onePerson = group.every((note) => note.title && personOf(note) === personOf(group[0]));
        return (
          <SubjectCard
            key={key}
            codes={[subjectCode]}
            name={subject}
            lines={[
              `Semester ${semester}, ${stream}${branch === ALL_BRANCHES ? ', all branches' : ` ${branch}`}`,
              onePerson && `Shared by ${personOf(group[0])}`,
            ].filter(Boolean)}
            className={widthOf(i, subjects.length)}
          >
            {group.map((note) => <NoteRow key={note.id} note={note} showPerson={!onePerson} />)}
          </SubjectCard>
        );
      })}
    </div>
  );
}
