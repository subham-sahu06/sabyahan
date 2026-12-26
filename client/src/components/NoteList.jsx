import { Download } from 'lucide-react';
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

export function NoteList({ notes, heading: Heading = 'h2' }) {
  return (
    <div className="space-y-10">
      {groupBySubject(notes).map(([key, group]) => {
        const { subject, subjectCode, semester, branch, stream } = group[0];
        return (
          <section key={key}>
            <Heading className="text-[20px] font-medium leading-7">{subject}</Heading>
            <p className="narrow pb-3 text-[15px] leading-5 text-ink-2">
              {subjectCode}, semester {semester}, {stream} {branch}
            </p>
            <ul className="border-t border-ink">
              {group.map((note) => (
                <li key={note.id} className="flex min-h-[72px] items-center gap-4 border-b sm:gap-6 border-line py-3">
                  <div className="min-w-0 flex-1 sm:flex sm:items-baseline sm:gap-6">
                    <p className="break-words font-medium text-pen sm:w-2/5">{note.contributorName}</p>
                    <p className="flex flex-wrap gap-x-3 text-[15px] leading-5 text-ink-2 sm:flex-1 sm:justify-between">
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
                    <Download size={18} strokeWidth={1.5} aria-hidden="true" />
                    Download
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
