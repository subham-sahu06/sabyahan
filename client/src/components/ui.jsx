import { useId } from 'react';
import { Link } from 'react-router';

const base =
  'inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100';
const looks = {
  solid: 'px-4 bg-ink text-white hover:bg-ink-hover',
  line: 'px-4 border border-ink-3 bg-white text-ink hover:border-ink hover:bg-raised',
  danger: 'px-4 border border-red bg-white text-red hover:bg-[#fbefee]',
  quiet: 'px-1 text-ink underline decoration-ink-3 underline-offset-4 hover:decoration-ink',
};

export function Button({ look = 'solid', to, href, className = '', ...props }) {
  const classes = `${base} ${looks[look]} ${className}`;
  if (to) return <Link to={to} className={classes} {...props} />;
  if (href) return <a href={href} className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}

/** A white sheet with a printed edge. On a phone it runs from side to side. */
export function Sheet({ className = '', ...props }) {
  return <div className={`-mx-4 overflow-hidden border-y border-ink bg-white sm:mx-0 sm:rounded-lg sm:border-x ${className}`} {...props} />;
}

/** A sheet nobody has written on yet: a message on top, and empty ruled lines down to its end. */
export function BlankSheet({ children }) {
  return (
    <Sheet className="lg:flex lg:min-h-[calc(100dvh-168px)] lg:flex-col">
      {children}
      <div aria-hidden="true" className="blank-lines h-60 border-t border-line lg:h-auto lg:flex-1" />
    </Sheet>
  );
}

/** The top line of a sheet: what is on it, and on the right how many or what to do. */
export function SheetHead({ title, note, heading: Heading = 'h2', children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-b border-ink px-4 py-5 sm:px-6">
      <Heading className="break-words text-[20px] font-medium leading-7">{title}</Heading>
      {children}
      {note && <p className="w-full text-ink-2">{note}</p>}
    </div>
  );
}

export function Message({ title, text, children }) {
  return (
    <div className="settle px-4 pb-8 pt-6 sm:px-6">
      <h2 className="text-[20px] font-medium leading-7">{title}</h2>
      {text && <p className="mt-1 max-w-md text-ink-2">{text}</p>}
      {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function LoadError({ error, retry }) {
  return (
    <div role="alert">
      <Message title="This did not load" text={error.message}>
        <Button onClick={retry}>Try again</Button>
      </Message>
    </div>
  );
}

/** Empty ruled lines, the way a fresh sheet looks before anyone writes on it. */
export function LoadingLines({ rows = 6 }) {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div aria-hidden="true" className="divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex h-[72px] items-center px-4 sm:px-6">
            <div className="h-3 rounded-sm bg-raised" style={{ width: `${[44, 32, 52][i % 3]}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** One ruled part of a form: its name on the left, the lines to fill in on the right. */
export function FormPart({ title, children, ...props }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid gap-x-12 gap-y-5 border-b border-line px-4 py-8 sm:px-6 xl:grid-cols-[1fr_3fr]" {...props}>
      <h3 id={id} className="text-[18px] font-medium leading-7">{title}</h3>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** The last part of a form: what went wrong, if anything, and the buttons in line with the fields. */
export function FormEnd({ problem, children }) {
  return (
    <div className="grid gap-x-12 px-4 py-6 sm:px-6 xl:grid-cols-[1fr_3fr]">
      <div className="xl:col-start-2">
        {problem && <p role="alert" className="mb-4 text-red">{problem}</p>}
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </div>
  );
}

export function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1 text-sm leading-5 text-red">
      {children}
    </p>
  );
}
