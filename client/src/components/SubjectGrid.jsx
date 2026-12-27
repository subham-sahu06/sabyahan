/** The ruled grid of a printed paper: cells share their lines, and the last one takes what is left of its row. */
export function RuledGrid({ as: List = 'div', children }) {
  return (
    <div className="@container overflow-hidden">
      <List className="-mb-px -mr-px flex flex-wrap *:min-w-0 *:grow *:basis-full *:border-b *:border-r *:border-line @min-[800px]:*:basis-1/2 @min-[1480px]:*:basis-1/3">
        {children}
      </List>
    </div>
  );
}

/** A code hangs from the top edge of its cell like the index flag of a file. */
export function CodeFlag({ children }) {
  return (
    <span className="wide flex h-9 items-center rounded-b bg-cover px-3 text-[17px] font-semibold tabular-nums text-white">
      {children}
    </span>
  );
}

/** One subject with everything under it. A subject whose code changed carries both codes. The flag has the colour of the `year`. */
export function SubjectCell({ codes, name, year, text, children }) {
  return (
    <section data-year={year} className="@container px-4 pb-1 sm:px-6">
      <p className="flex flex-wrap gap-1">
        <span className="sr-only">Subject code </span>
        {codes.map((code) => <CodeFlag key={code}>{code}</CodeFlag>)}
      </p>
      <h3 className="mt-3 break-words text-[22px] font-medium leading-7">{name}</h3>
      {text && <p className="text-[15px] leading-6 text-ink-2">{text}</p>}
      <ul className="mt-1 divide-y divide-line @min-[848px]:grid @min-[848px]:grid-cols-[repeat(auto-fit,minmax(400px,1fr))] @min-[848px]:gap-x-12 @min-[848px]:divide-y-0">
        {children}
      </ul>
    </section>
  );
}
