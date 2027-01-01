import { ALL_BRANCHES } from '../lib/note-options.js';
import { CardGrid, SubjectCard } from './SubjectGrid.jsx';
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

export function NoteList({ notes }) {
  return (
    <CardGrid>
      {groupBySubject(notes).map(([key, group]) => {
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
          >
            {group.map((note) => <NoteRow key={note.id} note={note} showPerson={!onePerson} />)}
          </SubjectCard>
        );
      })}
    </CardGrid>
  );
}
