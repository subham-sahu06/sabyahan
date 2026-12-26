import { Download } from 'lucide-react';
import { branchText, marksText, PART_NAMES } from '../lib/paper-options.js';
import { Button } from './ui.jsx';

function groupBySubject(papers) {
  const groups = new Map();
  for (const paper of papers) {
    const key = `${paper.subjectCode} ${paper.subject}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(paper);
  }
  return [...groups];
}

export function PaperList({ papers, branchNames, heading: Heading = 'h2' }) {
  return (
    <div className="space-y-10">
      {groupBySubject(papers).map(([key, group]) => (
        <section key={key}>
          <Heading className="break-words text-[20px] font-medium leading-7">{group[0].subject}</Heading>
          <p className="narrow pb-3 text-[15px] leading-5 text-ink-2">{group[0].subjectCode}</p>
          <ul className="border-t border-ink">
            {group.map((paper) => {
              const about = `${paper.subject}, ${PART_NAMES[paper.part]} ${paper.examYear}`;
              return (
                <li key={paper.id} className="flex flex-col gap-3 border-b border-line py-4 sm:min-h-[72px] sm:flex-row sm:items-center sm:gap-6 sm:py-3">
                  <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4 text-[15px] leading-6 text-ink-2">
                    <span className="text-base font-medium tabular-nums text-pen">{paper.examYear}</span>
                    <span>Semester {paper.semester}</span>
                    <span>{branchText(paper, branchNames)}</span>
                    {marksText(paper) && <span>{marksText(paper)}</span>}
                    {paper.attempt.includes('Back') && <span className="text-ink">{paper.attempt}</span>}
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:flex">
                    <Button look="line" href={`/api/papers/${paper.id}/view`} target="_blank" rel="noreferrer" aria-label={`View ${about}`}>
                      View
                    </Button>
                    <Button look="line" href={`/api/papers/${paper.id}/download`} download aria-label={`Download ${about}`}>
                      <Download size={18} strokeWidth={1.5} aria-hidden="true" />
                      Download
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
