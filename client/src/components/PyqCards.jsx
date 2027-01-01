import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { papersText } from '../lib/paper-options.js';
import { Code } from './SubjectGrid.jsx';

// The boxes get a little lighter from the 1st year to the last.
const yearTint = (year) => ['bg-lit-1', 'bg-lit-2', 'bg-lit-3', 'bg-lit-4'][Math.min(year, 4) - 1];
const shortNumber = (card) => card.number.replace(' and ', ' & ');

/** The number of the semester, small, next to the name of its page. */
export function SemesterSign({ card }) {
  return (
    <span aria-hidden="true" className={`wide flex h-16 min-w-16 shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-3 text-3xl font-semibold text-glow lg:h-20 lg:min-w-20 ${yearTint(Math.max(card.year, 2))}`}>
      {shortNumber(card)}
    </span>
  );
}

function SemesterTile({ card, to }) {
  return (
    <Link to={to} className={`group flex min-h-36 min-w-0 flex-col rounded-xl p-4 transition-colors duration-150 hover:bg-beam hover:text-deep ${yearTint(card.year)}`}>
      <span className="text-sm">Semester</span>
      <span className="wide whitespace-nowrap text-[44px] font-semibold leading-[52px] tabular-nums text-glow transition-colors duration-150 group-hover:text-deep">
        {shortNumber(card)}
      </span>
      <span className="mt-auto pt-2 text-sm">{card.yearText}</span>
      <span className="text-sm tabular-nums">{papersText(card.count)}</span>
    </Link>
  );
}

/** How many places the semesters take in a row. "1 and 2" takes two. */
const placeOf = (card) => (card.number.includes('and') ? 2 : 1);
const placesOf = (cards) => cards.reduce((sum, card) => sum + placeOf(card), 0);

const COLUMNS = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };
const SPANS = { 1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3', 4: 'lg:col-span-4' };

/**
 * The semesters of one stream. "1 and 2" is as wide as two others, so all eight fill two rows of four.
 * With fewer of them the last one takes what is left of its row, and the card has no hole.
 */
function SemesterTiles({ cards, linkTo }) {
  const widths = cards.map(placeOf);
  const total = placesOf(cards);
  const columns = { 1: 1, 2: 2, 3: 3, 5: 3, 6: 3 }[total] ?? 4;
  const free = (columns - (total % columns)) % columns;
  return (
    <ul className={`grid flex-1 grid-cols-2 gap-3 ${COLUMNS[columns]}`}>
      {cards.map((card, i) => {
        const last = i === cards.length - 1;
        const onPhone = widths[i] === 2 || (last && total % 2) ? 'col-span-2' : '';
        return (
          <li key={card.slug} className={`grid ${onPhone} ${SPANS[widths[i] + (last ? free : 0)]}`}>
            <SemesterTile card={card} to={linkTo(card)} />
          </li>
        );
      })}
    </ul>
  );
}

/**
 * One card for each stream with its semesters inside. streams: [{ slug, name, count, semesters }]
 * Three short cards stand side by side. Any other odd number has B.Tech, the tallest, next to two others, so no place stays empty.
 */
export function StreamCards({ streams, linkTo }) {
  const odd = streams.length > 1 && streams.length % 2 === 1;
  const sideBySide = streams.length === 3 && streams.every(({ semesters }) => placesOf(semesters) <= 3);
  const grid = [odd ? '' : 'items-start', sideBySide ? 'lg:grid-cols-3' : ''].join(' ');
  const first = [odd ? 'md:first:row-span-2' : '', sideBySide ? 'lg:first:row-span-1' : ''].join(' ');
  return (
    <div className={`grid gap-4 md:grid-cols-2 lg:gap-6 ${grid}`}>
      {streams.map(({ slug, name, count, semesters }) => (
        <section key={slug} className={`flex flex-col card rounded-3xl p-3 ${first}`}>
          <div className="flex items-baseline justify-between gap-4 px-3 pb-4 pt-3">
            <h2 className="wide text-2xl font-semibold">{name}</h2>
            <p className="tabular-nums text-ink-2">{papersText(count)}</p>
          </div>
          <SemesterTiles cards={semesters} linkTo={(card) => linkTo(slug, card)} />
        </section>
      ))}
    </div>
  );
}

/**
 * The branches of a semester, three in a row on a laptop and two on a tablet.
 * The cards of the last row share its width, so no place stays empty.
 */
export function BranchCards({ cards, linkTo }) {
  const left = cards.length % 3;
  const widthOf = (i) => {
    const onTablet = cards.length % 2 && i === cards.length - 1 ? 'sm:col-span-2' : '';
    const inLastRow = left > 0 && i >= cards.length - left;
    return `${onTablet} ${!inLastRow ? 'lg:col-span-2' : left === 2 ? 'lg:col-span-3' : 'lg:col-span-6'}`;
  };
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
      {cards.map((card, i) => (
        <li key={card.slug} className={`grid ${widthOf(i)}`}>
          <Link to={linkTo(card)} className="flex min-w-0 flex-col card rounded-2xl p-5 transition-colors duration-150 hover:border-glow lg:p-6">
            {card.code && <span className="mb-3 flex"><Code>{card.code}</Code></span>}
            <span className="break-words text-xl font-semibold">{card.name}</span>
            <span className="mt-auto flex items-center justify-between pt-1 tabular-nums text-ink-2">
              {papersText(card.count)}
              <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
