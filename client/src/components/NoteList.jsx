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

export function NoteList({ notes }) {
  return (
    <CardGrid>
      {groupBySubject(notes).map(([key, group]) => {
        const { subject, subjectCode, semester, branch, stream } = group[0];
        return (
          <SubjectCard key={key} codes={[subjectCode]} name={subject} text={`Semester ${semester}, ${stream} ${branch}`}>
            {group.map((note) => (
              <li key={note.id} className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium">{note.contributorName}</p>
                  <p className="flex flex-wrap gap-x-3 text-sm text-ink-2">
                    <span className="break-words">{note.contributorBranch}</span>
                    <span className="tabular-nums">{note.year}</span>
                  </p>
                </div>
                <Button
                  look="line"
                  href={`/api/notes/${note.id}/download`}
                  download
                  aria-label={`Download ${subject} notes by ${note.contributorName}, ${note.year}`}
                >
                  Download
                </Button>
              </li>
            ))}
          </SubjectCard>
        );
      })}
    </CardGrid>
  );
}
