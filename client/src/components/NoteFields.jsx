import { fits, optionsFor } from '../lib/note-options.js';
import { SelectField, TextField } from './Field.jsx';
import { FormPart } from './ui.jsx';

const thisYear = new Date().getFullYear();
const years = Array.from({ length: 12 }, (_, i) => thisYear - i);
const semesters = Array.from({ length: 10 }, (_, i) => i + 1);

export const emptyNote = {
  stream: '', branch: '', subject: '', subjectCode: '', title: '', semester: '',
  contributorName: '', contributorBranch: '', year: '',
};

/** The details of one note. Used by the upload form and by the admin when fixing details. */
export function NoteFields({ values, errors, onChange, combinations = [], own = false }) {
  function change(name, value) {
    const next = { ...values, [name]: value };
    if (name === 'branch' && values.contributorBranch === values.branch) next.contributorBranch = value;
    if (name === 'subject') {
      const known = combinations.filter(
        (row) => row.subject === value && (!next.branch || fits(row, 'branch', next.branch)) && (!next.stream || row.stream === next.stream),
      );
      if (known.length === 1) {
        next.subjectCode ||= known[0].subjectCode;
        next.semester ||= String(known[0].semester);
      }
    }
    onChange(next, name);
  }

  const field = (name) => ({
    name,
    value: String(values[name]),
    error: errors[name],
    onChange: (value) => change(name, value),
  });
  const yearOptions = values.year && !years.includes(Number(values.year)) ? [...years, Number(values.year)] : years;

  return (
    <>
      <FormPart title="About the notes">
        <div className="grid gap-x-6 gap-y-6 sm:grid-cols-6">
          <TextField label="Stream" className="sm:col-span-3" hint="Like B.Tech or BCA" maxLength={40} suggestions={optionsFor(combinations, values, 0)} {...field('stream')} />
          <TextField label="Branch" className="sm:col-span-3" hint="Like CSE or Mechanical" maxLength={60} suggestions={optionsFor(combinations, values, 1)} {...field('branch')} />
          <TextField label="Subject" className="sm:col-span-4" maxLength={100} suggestions={optionsFor(combinations, values, 2)} {...field('subject')} />
          <TextField label="Subject code" className="sm:col-span-2" maxLength={20} autoCapitalize="characters" suggestions={optionsFor(combinations, values, 3)} {...field('subjectCode')} />
          <SelectField label="Semester" className="sm:col-span-3" options={semesters} {...field('semester')} />
          <SelectField label="Year of the notes" className="sm:col-span-3" options={yearOptions} {...field('year')} />
          <TextField label="Module or topic (optional)" className="sm:col-span-6" hint="If the PDF is only one part, like Module 1: Laser" maxLength={80} {...field('title')} />
        </div>
      </FormPart>
      <FormPart title="Shared by">
        <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
          <TextField label={own ? 'Your name' : 'Name'} hint="Shown next to the notes" maxLength={60} autoComplete="name" {...field('contributorName')} />
          <TextField label={own ? 'Your branch' : 'Their branch'} maxLength={60} {...field('contributorBranch')} />
        </div>
      </FormPart>
    </>
  );
}
