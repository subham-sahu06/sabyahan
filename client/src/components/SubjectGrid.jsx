import { useSyncExternalStore } from 'react';

// The same widths at which the other grids of the site get two and three columns
const wider = ['(min-width: 640px)', '(min-width: 1024px)'].map((width) => window.matchMedia(width));
const countColumns = () => 1 + wider.filter(({ matches }) => matches).length;

function onResize(listener) {
  wider.forEach((width) => width.addEventListener('change', listener));
  return () => wider.forEach((width) => width.removeEventListener('change', listener));
}

/** The top of a card is a little higher than one row of it. */
const TOP = 1.3;

/**
 * Cards of different length without empty places: each card goes into the column that is the shortest so far,
 * and the last one of a column fills it, so all columns end at the same height. `rowsOf` says how many rows a card has.
 */
export function CardColumns({ items, rowsOf, children }) {
  // Two cards share the whole width, so no column stays empty.
  const count = Math.min(useSyncExternalStore(onResize, countColumns), items.length);
  const columns = Array.from({ length: count }, () => ({ length: 0, items: [] }));
  for (const item of items) {
    const shortest = columns.reduce((best, column) => (column.length < best.length ? column : best));
    shortest.items.push(item);
    shortest.length += TOP + rowsOf(item);
  }
  return (
    <div className="grid gap-4 lg:gap-6" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
      {columns.map((column, i) => (
        <div key={i} className="flex min-w-0 flex-col gap-4 *:last:grow lg:gap-6">{column.items.map(children)}</div>
      ))}
    </div>
  );
}

/**
 * For cards of one size: three in a row on a laptop and two on a tablet. Where three do not fit evenly,
 * the last rows have two wider cards, so no place stays empty. Gives the class for the card with this number.
 */
export const fullGrid = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6';
export function placeOf(i, count) {
  const wider = count === 1 ? 0 : [0, 4, 2][count % 3];
  const onTablet = count % 2 && i === count - 1 ? 'sm:col-span-2' : '';
  return `${onTablet} ${count === 1 ? 'lg:col-span-6' : i >= count - wider ? 'lg:col-span-3' : 'lg:col-span-2'}`;
}

/** A subject or branch code, always in the same place and in the same look, so the eye finds it first. */
export function Code({ children }) {
  return <span className="wide rounded-md bg-lit-2 px-2.5 py-1 font-semibold tabular-nums text-glow">{children}</span>;
}

/**
 * One subject with everything under it. A subject whose code changed carries both codes.
 * In a grid, cards of one row share their lines, so the list starts at the same height even when a name is long.
 */
export function SubjectCard({ codes, name, lines = [], className = '', children }) {
  return (
    <section className={`row-span-2 grid min-w-0 grid-rows-subgrid content-start gap-y-0 card rounded-2xl p-5 lg:p-6 ${className}`}>
      <div className="pb-4">
        {codes.length > 0 && (
          <p className="mb-3 flex flex-wrap gap-2">
            <span className="sr-only">Subject code </span>
            {codes.map((code) => <Code key={code}>{code}</Code>)}
          </p>
        )}
        <h3 className="break-words text-xl font-semibold">{name}</h3>
        {lines.map((line) => <p key={line} className="mt-1 text-sm text-ink-2">{line}</p>)}
      </div>
      <ul className="divide-y divide-line border-t border-line *:py-4 *:last:pb-0">{children}</ul>
    </section>
  );
}
