import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { FieldError } from './ui.jsx';

/** A label, one control, and its hint or error. The control is a function that receives the ids. */
export function Field({ label, hint, error, children, className = '' }) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && !error && hintId].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[15px] leading-5">{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {hint && !error && <p id={hintId} className="mt-1 text-sm leading-5 text-ink-3">{hint}</p>}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}

export function SelectLine({ className = '', children, ...props }) {
  return (
    <div className="relative min-w-0 flex-1">
      <select className={`filled pr-7 ${props.value === '' ? 'font-normal text-ink-3' : ''} ${className}`} {...props}>
        {children}
      </select>
      <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" className="pointer-events-none absolute right-0 top-[13px] text-ink-3" />
    </div>
  );
}

/** A text line that offers values already in use and still takes a new one. */
export function TextField({ label, hint, error, className, suggestions = [], onChange, ...input }) {
  const listId = useId();
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(aria) => (
        <>
          <input
            type="text"
            autoComplete="off"
            list={suggestions.length ? listId : undefined}
            onChange={(event) => onChange(event.target.value)}
            className="filled"
            {...aria}
            {...input}
          />
          {suggestions.length > 0 && (
            <datalist id={listId}>
              {suggestions.map((value) => <option key={value} value={value} />)}
            </datalist>
          )}
        </>
      )}
    </Field>
  );
}

/** options: plain values, or { value, label } */
export function SelectField({ label, hint, error, className, options, empty = 'Choose', onChange, ...select }) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {(aria) => (
        <SelectLine onChange={(event) => onChange(event.target.value)} {...aria} {...select}>
          <option value="">{empty}</option>
          {options.map((option) => {
            const { value, label: text } = option.label ? option : { value: option, label: option };
            return <option key={value} value={value}>{text}</option>;
          })}
        </SelectLine>
      )}
    </Field>
  );
}
