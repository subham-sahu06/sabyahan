/** Cards of one size, three in a row on a laptop. */
export function CardGrid({ as: List = 'div', children }) {
  return <List className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">{children}</List>;
}

/** A subject or branch code, always in the same place and in the same look, so the eye finds it first. */
export function Code({ children }) {
  return <span className="wide rounded-md bg-lit-2 px-2.5 py-1 font-semibold tabular-nums text-glow">{children}</span>;
}

/**
 * One subject with everything under it. A subject whose code changed carries both codes.
 * Cards in one row share their lines, so the papers start at the same height even when a name is long.
 */
export function SubjectCard({ codes, name, lines = [], className = '', children }) {
  return (
    <section className={`row-span-2 grid min-w-0 grid-rows-subgrid gap-y-0 card rounded-2xl p-5 lg:p-6 ${className}`}>
      <div className="pb-4">
        <p className="flex flex-wrap gap-2">
          <span className="sr-only">Subject code </span>
          {codes.map((code) => <Code key={code}>{code}</Code>)}
        </p>
        <h3 className="mt-3 break-words text-xl font-semibold">{name}</h3>
        {lines.map((line) => <p key={line} className="mt-1 text-sm text-ink-2">{line}</p>)}
      </div>
      <ul className="divide-y divide-line border-t border-line *:py-4 *:last:pb-0">{children}</ul>
    </section>
  );
}
