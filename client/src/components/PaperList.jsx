import { branchText, isFirstYear, marksText, PART_NAMES, sharedText, subjectCards } from '../lib/paper-options.js';
import { CardColumns, SubjectCard } from './SubjectGrid.jsx';
import { Button } from './ui.jsx';

function PaperRow({ paper, details, showCode }) {
  const about = `${paper.subject}, ${PART_NAMES[paper.part]} ${paper.examYear}`;
  return (
    <li className="@container">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 grow basis-32 flex-wrap items-baseline gap-x-4 @max-[335px]:justify-between @min-[336px]:block">
          <p className="text-lg font-semibold tabular-nums">
            {paper.examYear}
            {showCode && <span className="ml-3 text-base font-medium text-glow">{paper.subjectCode}</span>}
          </p>
          {details.filter(Boolean).map((detail) => <p key={detail} className="text-sm text-ink-2">{detail}</p>)}
        </div>
        <div className="grid grid-cols-2 gap-2 @max-[335px]:w-full @min-[336px]:grid-cols-[auto_auto]">
          <Button look="soft" href={`/api/papers/${paper.id}/view`} target="_blank" rel="noreferrer" aria-label={`View ${about}`}>View</Button>
          <Button look="line" href={`/api/papers/${paper.id}/download`} download aria-label={`Download ${about}`}>Download</Button>
        </div>
      </div>
    </li>
  );
}

/** `branchNames` is given where papers of many branches and universities meet, like the search. Then every row says whose paper it is. */
export function PaperList({ papers, branchNames }) {
  return (
    <CardColumns items={subjectCards(papers, Boolean(branchNames))} rowsOf={(card) => card.papers.length}>
      {(card) => (
        <SubjectCard key={card.key} codes={card.codes} name={card.subject}>
          {card.papers.map((paper) => (
            <PaperRow
              key={paper.id}
              paper={paper}
              showCode={card.codes.length > 1}
              details={[
                marksText(paper),
                // Elsewhere the page itself says which semester it is.
                [(branchNames || isFirstYear(paper)) && `Semester ${paper.semester}`, paper.attempt.includes('Back') && paper.attempt].filter(Boolean).join(', '),
                branchNames ? branchText(paper, branchNames) : !isFirstYear(paper) && sharedText(paper),
                branchNames && paper.university,
              ]}
            />
          ))}
        </SubjectCard>
      )}
    </CardColumns>
  );
}
