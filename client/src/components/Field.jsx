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
      <label htmlFor={id} className="mb-1.5 block font-medium">{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {hint && !error && <p id={hintId} className="mt-1 text-sm text-ink-3">{hint}</p>}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}

/** `className` is for the box around it, `look` for the control itself. */
export function Select({ className = '', look = '', children, ...props }) {
  return (
    <div className={`relative min-w-0 ${className}`}>
      <select className={`control pr-9 ${look}`} {...props}>
        {children}
      </select>
      <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" className="pointer-events-none absolute right-3 top-[13px] daylight text-ink-2" />
    </div>
  );
}

/** A text box that offers values already in use and still takes a new one. */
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
            className="control"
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
        <Select onChange={(event) => onChange(event.target.value)} {...aria} {...select}>
          <option value="">{empty}</option>
          {options.map((option) => {
            const { value, label: text } = option.label ? option : { value: option, label: option };
            return <option key={value} value={value}>{text}</option>;
          })}
        </Select>
      )}
    </Field>
  );
}
