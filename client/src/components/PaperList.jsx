import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { branchText, isFirstYear, marksText, PART_NAMES, sharedText, subjectCards } from '../lib/paper-options.js';
import { solvedLink } from '../lib/solved.js';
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

/** The way to the same papers with answers */
function SolvedRow({ to, subject }) {
  return (
    <li>
      <Link to={to} className="group -my-2 flex items-center justify-between gap-4 rounded-lg py-2" aria-label={`Most asked questions of ${subject}, with answers`}>
        <span>
          <span className="block text-lg font-semibold text-glow group-hover:underline underline-offset-4">Most asked questions</span>
          <span className="block text-sm text-ink-2">Every old question with its answer</span>
        </span>
        <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-glow" />
      </Link>
    </li>
  );
}

/** `branchNames` is given where papers of many branches and universities meet, like the search. Then every row says whose paper it is. */
export function PaperList({ papers, branchNames }) {
  return (
    <CardColumns items={subjectCards(papers, Boolean(branchNames))} rowsOf={(card) => card.papers.length + (solvedLink(card) ? 1 : 0)}>
      {(card) => (
        <SubjectCard key={card.key} codes={card.codes} name={card.subject}>
          {solvedLink(card) && <SolvedRow to={solvedLink(card)} subject={card.subject} />}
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
