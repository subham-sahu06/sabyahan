import { Download } from 'lucide-react';
import { yearOf } from '../lib/paper-options.js';
import { RuledGrid, SubjectCell } from './SubjectGrid.jsx';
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
    <RuledGrid>
      {groupBySubject(notes).map(([key, group]) => {
        const { subject, subjectCode, semester, branch, stream } = group[0];
        return (
          <SubjectCell key={key} codes={[subjectCode]} name={subject} year={yearOf(semester)} text={`Semester ${semester}, ${stream} ${branch}`}>
            {group.map((note) => (
              <li key={note.id} className="flex items-center gap-4 py-4 sm:gap-6">
                <div className="min-w-0 flex-1">
                  <p className="break-words text-[18px] font-semibold leading-6">{note.contributorName}</p>
                  <p className="flex flex-wrap gap-x-4 text-[15px] leading-6 text-ink-2">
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
          </SubjectCell>
        );
      })}
    </RuledGrid>
  );
}
