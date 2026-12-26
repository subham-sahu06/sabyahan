import { Link } from 'react-router';

const papersText = (count) => (count === 1 ? '1 paper' : `${count} papers`);

/** Each stream is a small practical file: green cover, black taped spine. */
export function StreamCards({ cards, linkTo }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {cards.map((card) => (
        <li key={card.slug}>
          <Link
            to={linkTo(card)}
            className="flex min-h-36 flex-col justify-between rounded-md border-l-[12px] border-tape bg-cover p-4 text-white transition-[background-color,transform] duration-150 hover:bg-cover-2 active:scale-[0.98] sm:min-h-44 sm:p-5"
          >
            <span className="wide break-words text-[28px] font-medium leading-9">{card.name}</span>
            <span className="tabular-nums text-on-cover">{papersText(card.count)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Branches are the sheets inside that file: the same spine, on white. */
export function BranchCards({ cards, linkTo }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
      {cards.map((card) => (
        <li key={card.slug} className={`grid ${card.note ? 'sm:col-span-2' : ''}`}>
          <Link
            to={linkTo(card)}
            className="flex min-h-[88px] flex-col justify-between gap-2 rounded-md border border-l-[12px] border-ink-3 border-l-tape bg-white px-4 py-3 transition-[background-color,border-color,transform] duration-150 hover:border-ink hover:bg-raised active:scale-[0.98]"
          >
            <span>
              <span className="block break-words text-[18px] font-medium leading-6">{card.name}</span>
              {card.note && <span className="block text-[15px] leading-5 text-ink-2">{card.note}</span>}
            </span>
            <span className="flex items-baseline justify-between gap-4 text-[15px] leading-5 text-ink-2">
              <span className="tabular-nums">{papersText(card.count)}</span>
              <span className="narrow">{card.code}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
