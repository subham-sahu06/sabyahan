import { SelectLine } from './Field.jsx';

/**
 * The pasted label with one dropdown per line. fields: [{ name, label, options: [{ value, label }] }]
 * A field marked `step` says where the student is: it moves to another page and never goes back to All.
 */
export function ChoiceLabel({ title, fields, picked, disabled, onPick, onClear, className = '' }) {
  const anyPicked = fields.some(({ name, step }) => !step && picked[name]);
  return (
    <>
      <form aria-label={title} className={`label-paper ${className}`} onSubmit={(event) => event.preventDefault()}>
        <div className="px-3 pb-4 pt-1 sm:px-4">
          {fields.map(({ name, label, options, step, onPhone = true, empty = 'All' }) => {
            const value = picked[name] ?? '';
            // A link can hold a value that is no longer there. Show it, so the choice can be changed.
            const shown = value && !options.some((option) => option.value === value) ? [{ value, label: value }, ...options] : options;
            return (
              <div key={name} className={`flex items-center gap-3 pt-1 ${step ? '' : 'lg:block lg:pt-3'} ${onPhone ? '' : 'max-lg:hidden'}`}>
                <label htmlFor={`pick-${name}`} className="max-lg:narrow w-20 shrink-0 text-base sm:w-24">{label}</label>
                <SelectLine id={`pick-${name}`} value={value} disabled={disabled || !shown.length} onChange={(event) => onPick(name, event.target.value)}>
                  {!(step && value) && <option value="">{empty}</option>}
                  {shown.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </SelectLine>
              </div>
            );
          })}
        </div>
      </form>
      {anyPicked && (
        <button type="button" onClick={onClear} className="-mx-2 mt-2 h-11 self-start rounded px-2 font-medium underline decoration-on-cover underline-offset-4">
          Clear choices
        </button>
      )}
    </>
  );
}
