import { Download } from 'lucide-react';
import { branchText, marksText, PART_NAMES, sharedText, subjectCards, yearOf } from '../lib/paper-options.js';
import { RuledGrid, SubjectCell } from './SubjectGrid.jsx';

const action =
  'relative flex h-11 flex-1 items-center justify-center gap-2 px-4 font-medium transition-colors duration-150 first:rounded-l-md last:rounded-r-md hover:bg-raised focus-visible:z-10';

function PaperRow({ paper, details, showCode }) {
  const about = `${paper.subject}, ${PART_NAMES[paper.part]} ${paper.examYear}`;
  return (
    <li className="flex flex-col gap-3 py-4 @min-[400px]:flex-row @min-[400px]:items-center @min-[400px]:gap-6">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-3 text-[18px] font-semibold leading-6 tabular-nums">
          {paper.examYear}
          {showCode && <span className="font-medium text-cover">{paper.subjectCode}</span>}
        </p>
        <p className="flex flex-wrap gap-x-4 text-[15px] leading-6 text-ink-2">
          {details.filter(Boolean).map((detail) => <span key={detail}>{detail}</span>)}
        </p>
      </div>
      <div className="flex shrink-0 divide-x divide-ink-3 rounded-md border border-ink-3 bg-white">
        <a href={`/api/papers/${paper.id}/view`} target="_blank" rel="noreferrer" aria-label={`View ${about}`} className={action}>
          View
        </a>
        <a href={`/api/papers/${paper.id}/download`} download aria-label={`Download ${about}`} className={action}>
          <Download size={18} strokeWidth={1.5} aria-hidden="true" />
          Download
        </a>
      </div>
    </li>
  );
}

/** `branchNames` is given where papers of many branches meet, like the search. Then every row says whose paper it is. */
export function PaperList({ papers, branchNames }) {
  return (
    <RuledGrid>
      {subjectCards(papers, Boolean(branchNames)).map((card) => (
        <SubjectCell key={card.key} codes={card.codes} name={card.subject} year={yearOf(card.papers[0].semester)}>
          {card.papers.map((paper) => (
            <PaperRow
              key={paper.id}
              paper={paper}
              showCode={card.codes.length > 1}
              details={[
                `Semester ${paper.semester}`,
                branchNames ? branchText(paper, branchNames) : sharedText(paper),
                marksText(paper),
                paper.attempt.includes('Back') && paper.attempt,
              ]}
            />
          ))}
        </SubjectCell>
      ))}
    </RuledGrid>
  );
}
