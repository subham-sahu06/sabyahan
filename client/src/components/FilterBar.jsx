import { Select } from './Field.jsx';
import { Button } from './ui.jsx';

/**
 * One row of dropdowns above a list. fields: [{ name, label, all, options: [{ value, label }] }]
 * `all` is what a dropdown says when nothing is chosen. A field without it says where the student is,
 * and choosing there opens another page. A phone leaves those out, the way back is right above.
 */
export function FilterBar({ title, fields, picked, disabled, onPick, onClear }) {
  const anyPicked = fields.some(({ name, all }) => all && picked[name]);
  return (
    <form aria-label={title} onSubmit={(event) => event.preventDefault()} className="mb-6 grid grid-cols-2 gap-3 lg:mb-8 lg:flex">
      {fields.map(({ name, label, all, options, wide }) => {
        const value = picked[name] ?? '';
        // A link can hold a value that is no longer there. Show it, so the choice can be changed.
        const shown = value && !options.some((option) => option.value === value) ? [{ value, label: value }, ...options] : options;
        return (
          <Select
            key={name}
            aria-label={label}
            value={value}
            disabled={disabled || !shown.length}
            onChange={(event) => onPick(name, event.target.value)}
            className={`lg:flex-1 ${wide ? 'col-span-2' : ''} ${all ? '' : 'max-lg:hidden'}`}
            look={all && value ? 'border-blue bg-tint-1 font-medium text-blue-dark' : 'border-line-2'}
          >
            {all && <option value="">{all}</option>}
            {shown.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </Select>
        );
      })}
      {anyPicked && <Button look="quiet" onClick={onClear} className="justify-self-start">Clear</Button>}
    </form>
  );
}
