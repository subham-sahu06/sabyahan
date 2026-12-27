import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Spine } from './Layout.jsx';
import { CodeFlag, RuledGrid } from './SubjectGrid.jsx';

const papersText = (count) => (count === 1 ? '1 paper' : `${count} papers`);

/** A practical file lying on the sheet: cloth cover, laced spine and a pasted label with one big line and a few small ones. */
function PracticalFile({ to, year, title, big, lines, className = '' }) {
  return (
    <Link
      to={to}
      data-year={year}
      className={`cloth relative flex h-full items-center justify-center overflow-hidden rounded-md py-6 pl-6 pr-2 transition-[background-color,transform] duration-150 hover:bg-cover-2 active:scale-[0.98] @min-[250px]:pl-11 @min-[250px]:pr-6 ${className}`}
    >
      <Spine small />
      <span className="label-paper w-full max-w-[380px]">
        <span className="block px-2.5 pb-3 pt-2 @min-[250px]:px-4 @min-[250px]:pb-5 @min-[250px]:pt-3">
          <span className="block text-[15px] leading-5">{title}</span>
          <span className="wide block break-words border-b border-ink-3 pb-1 text-[24px] font-medium leading-[1.25] text-pen @min-[250px]:text-[34px]">{big}</span>
          {lines.map((line) => <span key={line} className="block border-b border-ink-3 pb-0.5 pt-2 font-medium tabular-nums text-pen @min-[250px]:text-[18px]">{line}</span>)}
        </span>
      </span>
    </Link>
  );
}

export function StreamCards({ cards, linkTo }) {
  return (
    <ul className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-6 sm:p-6">
      {cards.map((card) => (
        <li key={card.slug} className="@container">
          <PracticalFile to={linkTo(card)} title="Stream" big={card.name} lines={[papersText(card.count)]} className="sm:min-h-[clamp(240px,42vh,420px)]" />
        </li>
      ))}
    </ul>
  );
}

/** The files of one stream, side by side. The cloth of a file goes by its year. */
export function SemesterCards({ cards, linkTo }) {
  return (
    <ul className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] sm:gap-6 sm:p-6">
      {cards.map((card) => (
        <li key={card.slug} className="@container">
          <PracticalFile to={linkTo(card)} year={card.year} title="Semester" big={card.number} lines={[card.yearText, papersText(card.count)]} className="aspect-[4/5]" />
        </li>
      ))}
    </ul>
  );
}

/** The branches of one semester, in the same ruled grid as their papers. */
export function BranchCards({ cards, linkTo }) {
  return (
    <RuledGrid as="ul">
      {cards.map((card) => (
        <li key={card.slug} className="grid">
          <Link to={linkTo(card)} className="group flex min-w-0 flex-col px-4 pb-4 transition-colors duration-150 hover:bg-raised focus-visible:-outline-offset-2 sm:px-6">
            <span className="flex">{card.code && <CodeFlag>{card.code}</CodeFlag>}</span>
            <span className="mt-3 flex items-end gap-4">
              <span className="min-w-0 flex-1">
                <span className="block break-words text-[22px] font-medium leading-7">{card.name}</span>
                <span className="block text-[15px] leading-6 tabular-nums text-ink-2">{papersText(card.count)}</span>
              </span>
              <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" className="mb-[3px] shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
            </span>
          </Link>
        </li>
      ))}
    </RuledGrid>
  );
}
