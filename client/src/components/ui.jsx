import { useId } from 'react';
import { Link } from 'react-router';

const base =
  'inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100';
const looks = {
  solid: 'px-4 bg-blue text-white hover:bg-blue-dark',
  soft: 'px-4 bg-tint-2 text-blue-dark hover:bg-blue hover:text-white',
  line: 'px-4 border border-line-2 bg-white text-ink hover:border-ink',
  danger: 'px-4 border border-line-2 bg-white text-red hover:border-red',
  quiet: 'px-2 text-blue-dark hover:underline underline-offset-4',
};

/** For a link to another website. It opens next to this one, so the student does not lose the page. */
export const outside = { target: '_blank', rel: 'noreferrer' };

export function Button({ look = 'solid', to, href, className = '', ...props }) {
  const classes = `${base} ${looks[look]} ${className}`;
  if (to) return <Link to={to} className={classes} {...props} />;
  if (href) return <a href={href} className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}

/** Two or three choices side by side, one of them open. An item with `to` is a link, any other a button. A count of null is still loading. */
export function Switch({ label, items, className = '' }) {
  return (
    <div role="group" aria-label={label} className={`grid auto-cols-fr grid-flow-col gap-1 rounded-xl border border-line bg-white p-1 ${className}`}>
      {items.map(({ key, name, count, open, to, onClick }) => {
        const Item = to ? Link : 'button';
        const kind = to ? { to, onClick, 'aria-current': open ? 'page' : undefined } : { type: 'button', onClick, 'aria-pressed': open };
        return (
          <Item
            key={key}
            {...kind}
            className={`flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 transition-colors duration-150 sm:px-5 ${
              open ? 'bg-blue font-medium text-white' : 'text-ink-2 hover:bg-mist hover:text-ink'
            }`}
          >
            {name}
            {count !== undefined && <span className={`text-sm tabular-nums ${open ? 'text-tint-2' : 'text-ink-3'}`}>{count ?? '\u2007\u2007'}</span>}
          </Item>
        );
      })}
    </div>
  );
}

/** A white card with a hairline edge that holds a form or a long list. */
export function Panel({ className = '', ...props }) {
  return <div className={`overflow-hidden rounded-2xl border border-line bg-white ${className}`} {...props} />;
}

/** The name of a list, and on the right how many it holds or what to do. */
export function ListHead({ title, note, children }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
      {note && <p className="w-full text-ink-2">{note}</p>}
    </div>
  );
}

export function Message({ title, text, children }) {
  return (
    <div className="settle rounded-2xl bg-mist px-5 py-8 sm:px-8 sm:py-12">
      <h2 className="text-xl font-semibold">{title}</h2>
      {text && <p className="mt-1 max-w-lg text-ink-2">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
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

/** Empty cards in the place where the real ones will be. */
export function Loading({ cards = 6, className = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div role="status">
      <span className="sr-only">Loading</span>
      <div aria-hidden="true" className={`grid gap-4 lg:gap-6 ${className}`}>
        {Array.from({ length: cards }, (_, i) => <div key={i} className="h-52 rounded-2xl bg-mist" />)}
      </div>
    </div>
  );
}

/** One part of a form: its name on the left, the boxes to fill in on the right. */
export function FormPart({ title, children, ...props }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="grid gap-x-12 gap-y-5 border-b border-line px-4 py-8 sm:px-8 lg:grid-cols-[1fr_3fr]" {...props}>
      <h3 id={id} className="text-lg font-semibold">{title}</h3>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** The last part of a form: what went wrong, if anything, and the buttons in line with the boxes. */
export function FormEnd({ problem, children }) {
  return (
    <div className="grid gap-x-12 px-4 py-6 sm:px-8 lg:grid-cols-[1fr_3fr]">
      <div className="lg:col-start-2">
        {problem && <p role="alert" className="mb-4 text-red">{problem}</p>}
        <div className="flex flex-wrap gap-3">{children}</div>
      </div>
    </div>
  );
}

export function FieldError({ id, children }) {
  if (!children) return null;
  return <p id={id} className="mt-1 text-sm text-red">{children}</p>;
}
