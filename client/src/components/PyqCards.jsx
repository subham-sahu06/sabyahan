import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { Code } from './SubjectGrid.jsx';

const shortNumber = (card) => card.number.replace(' and ', ' & ');

/** A small tile next to the name of a page, like the number of its semester. */
function Sign({ className = '', children }) {
  return (
    <span aria-hidden="true" className={`wide daylight h-16 min-w-16 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-lit-2 px-3 font-semibold text-glow lg:h-20 lg:min-w-20 ${className}`}>
      {children}
    </span>
  );
}

export const SemesterSign = ({ card }) => <Sign className="flex text-3xl">{shortNumber(card)}</Sign>;

/** On a phone the long name of a university needs the whole line, so its short name is left out. */
export const UniversitySign = ({ short }) => <Sign className="hidden text-2xl sm:flex lg:px-5">{short}</Sign>;

function SemesterTile({ card, to }) {
  return (
    <Link to={to} className="group flex min-h-32 min-w-0 flex-col rounded-xl bg-card/60 p-4 transition-colors duration-150 hover:bg-beam hover:text-deep">
      <span className="text-sm">Semester</span>
      <span className="wide whitespace-nowrap text-[44px] font-semibold leading-[52px] tabular-nums text-glow transition-colors duration-150 group-hover:text-deep">
        {shortNumber(card)}
      </span>
      <span className="mt-auto pt-2 text-sm">{card.yearText}</span>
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
 * One card for each stream with its semesters inside. streams: [{ slug, name, semesters }]
 * Three short cards stand side by side. Any other odd number has B.Tech, the tallest, next to two others.
 * An even number stands in pairs of one height, and one alone takes the whole width, so no place stays empty.
 */
export function StreamCards({ streams, linkTo }) {
  const odd = streams.length > 1 && streams.length % 2 === 1;
  const sideBySide = streams.length === 3 && streams.every(({ semesters }) => placesOf(semesters) <= 3);
  const grid = [streams.length > 1 ? 'md:grid-cols-2' : '', sideBySide ? 'lg:grid-cols-3' : ''].join(' ');
  const first = [odd ? 'md:first:row-span-2' : '', sideBySide ? 'lg:first:row-span-1' : ''].join(' ');
  return (
    <div className={`grid gap-4 lg:gap-6 ${grid}`}>
      {streams.map(({ slug, name, semesters }) => (
        <section key={slug} className={`flex flex-col card rounded-3xl p-3 ${first}`}>
          <h2 className="wide px-3 pb-4 pt-3 text-2xl font-semibold">{name}</h2>
          <SemesterTiles cards={semesters} linkTo={(card) => linkTo(slug, card)} />
        </section>
      ))}
    </div>
  );
}

/**
 * Cards to choose one thing from, like a branch or a university: three in a row on a laptop and two on a tablet.
 * Where three do not fit evenly, the last rows have two wider cards, so no place stays empty. cards: [{ slug, code, name, lines?, note? }]
 */
export function ChoiceCards({ cards, linkTo }) {
  const count = cards.length;
  const wider = count === 1 ? 0 : [0, 4, 2][count % 3];
  const widthOf = (i) => {
    const onTablet = count % 2 && i === count - 1 ? 'sm:col-span-2' : '';
    return `${onTablet} ${count === 1 ? 'lg:col-span-6' : i >= count - wider ? 'lg:col-span-3' : 'lg:col-span-2'}`;
  };
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
      {cards.map((card, i) => (
        <li key={card.slug} className={`grid ${widthOf(i)}`}>
          <Link to={linkTo(card)} className="flex min-w-0 flex-col card rounded-2xl p-5 transition-colors duration-150 hover:border-glow lg:p-6">
            <span className="mb-3 flex items-center justify-between gap-4">
              {card.code ? <Code>{card.code}</Code> : <span />}
              <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-2" />
            </span>
            <span className="break-words text-xl font-semibold">{card.name}</span>
            {card.lines?.map((line) => <span key={line} className="mt-1">{line}</span>)}
            {card.note && <span className="mt-auto pt-1 text-ink-2">{card.note}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
