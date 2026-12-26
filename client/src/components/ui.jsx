import { Link } from 'react-router';

const base =
  'inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] disabled:opacity-60 disabled:active:scale-100';
const looks = {
  solid: 'px-4 bg-ink text-white hover:bg-[#2b3832]',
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

export function Message({ title, text, children }) {
  return (
    <div className="settle border-t border-ink pt-6">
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
      <div aria-hidden="true" className="border-t border-line">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex h-[72px] items-center border-b border-line">
            <div className="h-3 rounded-sm bg-raised" style={{ width: `${[44, 32, 52][i % 3]}%` }} />
          </div>
        ))}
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
