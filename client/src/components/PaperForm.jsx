import { useEffect, useRef, useState } from 'react';
import { sendForm } from '../lib/api.js';
import { isBTech, isFirstYear, OPEN_ELECTIVE, PART_NAMES, semesterText, timeText } from '../lib/paper-options.js';
import { HOME_UNIVERSITY, UNIVERSITIES } from '../lib/universities.js';
import { SelectField, TextField } from './Field.jsx';
import { checkFile, FilePicker } from './FilePicker.jsx';
import { Button, FieldError, FormEnd, FormPart, ListHead, Panel } from './ui.jsx';

const semesters = Array.from({ length: 10 }, (_, i) => ({ value: i + 1, label: semesterText(i + 1) }));
const empty = { part: '', university: HOME_UNIVERSITY, stream: '', branches: [], semester: '', subject: '', subjectCode: '', examYear: '', attempt: '', maxMarks: '', minutes: '' };
const unique = (values) => [...new Set(values)].sort();

function ChoiceBox({ type, checked, onChange, children, ...input }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type={type} checked={checked} onChange={onChange} className="size-5 shrink-0 accent-beam" {...input} />
      <span className={`min-w-0 break-words ${checked ? 'font-medium' : ''}`}>{children}</span>
    </label>
  );
}

function Branches({ chosen, names, error, onChange, onNewBranch }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [problem, setProblem] = useState('');
  // These two stand alone. With one of them no branch is ticked.
  const alone = {
    ALL: 'All branches of this stream',
    [OPEN_ELECTIVE]: 'Open Elective, a subject that students choose themselves',
  };
  const picked = chosen.find((value) => alone[value]);

  function toggle(item) {
    const without = chosen.filter((value) => value !== item);
    onChange(chosen.includes(item) ? without : [...without, item]);
  }

  function addBranch() {
    const cleanCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9&-]{1,12}$/.test(cleanCode) || !name.trim()) {
      setProblem('Fill in a short code, like CVL, and the full name');
      return;
    }
    if (!names[cleanCode]) onNewBranch(cleanCode, name.trim());
    onChange([...new Set([...chosen, cleanCode])]);
    setCode('');
    setName('');
    setProblem('');
  }

  // Enter in these two lines adds the branch and does not send the whole form.
  const onKeyDown = (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    addBranch();
  };

  return (
    <FormPart title="Branches" aria-describedby={error ? 'branches-error' : undefined}>
      <FieldError id="branches-error">{error}</FieldError>
      {Object.entries(alone).map(([value, label]) => (
        <ChoiceBox key={value} type="checkbox" checked={picked === value} aria-invalid={error ? true : undefined} onChange={() => onChange(picked === value ? [] : [value])}>{label}</ChoiceBox>
      ))}
      {!picked && (
        <>
          <div className="grid gap-x-8 border-t border-line pt-1 sm:grid-cols-2">
            {Object.entries(names).filter(([value]) => !alone[value]).map(([value, label]) => (
              <ChoiceBox key={value} type="checkbox" checked={chosen.includes(value)} onChange={() => toggle(value)}>{label}</ChoiceBox>
            ))}
          </div>
          <div className="mt-4 grid items-end gap-x-6 gap-y-4 sm:grid-cols-[8rem_1fr_auto]" onKeyDown={onKeyDown}>
            <TextField label="New branch code" maxLength={12} autoCapitalize="characters" value={code} onChange={setCode} />
            <TextField label="Full name" maxLength={80} value={name} onChange={setName} />
            <Button look="line" onClick={addBranch}>Add branch</Button>
          </div>
          <FieldError>{problem}</FieldError>
        </>
      )}
    </FormPart>
  );
}

/** Adds a paper to `part`, or changes the one given. */
export function PaperForm({ part, paper, papers, branchNames, btechBranches, onSaved, onCancel, onLoggedOut }) {
  const [values, setValues] = useState(paper ? { ...paper, semester: String(paper.semester), maxMarks: paper.maxMarks ?? '', minutes: paper.minutes ?? '' } : { ...empty, part });
  const [newNames, setNewNames] = useState({});
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [failedAt, setFailedAt] = useState(0);
  const [problem, setProblem] = useState('');
  const [progress, setProgress] = useState(null);
  const form = useRef(null);
  const sending = progress !== null;

  useEffect(() => {
    if (failedAt) form.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [failedAt]);

  function change(name, value) {
    const next = { ...values, [name]: value };
    if (name === 'subject') {
      const codes = unique(papers.filter((row) => row.subject === value).map((row) => row.subjectCode));
      if (codes.length === 1) next.subjectCode = codes[0];
    }
    // A 1st year paper is saved for all branches. From semester 3 the admin ticks them.
    if (isFirstYear(values) && !isFirstYear(next) && next.branches.includes('ALL')) next.branches = [];
    setValues(next);
    setErrors({ ...errors, [name]: null, ...(next.subjectCode !== values.subjectCode && { subjectCode: null }) });
    setProblem('');
  }

  const field = (name) => ({ value: values[name], error: errors[name], onChange: (value) => change(name, value) });
  const allNames = { ...branchNames, ...newNames };
  // For B.Tech offer its own branches, not those of other streams.
  const offered = isBTech(values.stream)
    ? Object.fromEntries(Object.entries(allNames).filter(([code]) => btechBranches.includes(code) || newNames[code] || values.branches.includes(code)))
    : allNames;
  const used = (name) => unique(papers.map((row) => row[name]));

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    const fileError = paper && !file ? null : checkFile(file);
    if (fileError) {
      setErrors({ ...errors, file: fileError });
      setFailedAt(Date.now());
      return;
    }
    const body = new FormData();
    body.set('details', JSON.stringify({ ...values, branchNames: newNames }));
    if (file) body.set('file', file);
    setErrors({});
    setProblem('');
    setProgress(0);
    try {
      const saved = await sendForm(paper ? `/admin/papers/${paper.id}` : '/admin/papers', body, setProgress, paper ? 'PUT' : 'POST');
      onSaved(saved.paper);
    } catch (error) {
      if (error.status === 401) onLoggedOut();
      setErrors(error.fields);
      setProblem(error.message);
      setFailedAt(Date.now());
      setProgress(null);
    }
  }

  return (
    <>
      <ListHead title={paper ? `Change ${paper.subject}` : `Add a paper to ${PART_NAMES[part]}`} />
      <Panel>
        <form ref={form} noValidate onSubmit={submit}>
          <FormPart title="Question paper">
            <FilePicker
              file={file}
              error={errors.file}
              title="Question paper PDF"
              empty={paper ? 'The saved PDF stays as it is' : undefined}
              action={paper ? 'Replace PDF' : 'Choose PDF'}
              onPick={(picked) => {
                setFile(picked);
                setErrors({ ...errors, file: checkFile(picked) });
                setProblem('');
              }}
            />
          </FormPart>
          {paper && (
            <FormPart title="Section">
              <div className="flex flex-wrap gap-x-8">
                {Object.entries(PART_NAMES).map(([value, name]) => (
                  <ChoiceBox key={value} type="radio" name="part" checked={values.part === value} aria-invalid={errors.part ? true : undefined} onChange={() => change('part', value)}>{name}</ChoiceBox>
                ))}
              </div>
              <FieldError>{errors.part}</FieldError>
            </FormPart>
          )}
          <FormPart title="About the paper">
            <div className="grid gap-x-6 gap-y-6 sm:grid-cols-6">
              <TextField name="university" label="University" className="sm:col-span-6" hint="The one that wrote the paper" maxLength={80} suggestions={unique([...UNIVERSITIES.map(({ name }) => name), ...used('university')])} {...field('university')} />
              <TextField name="stream" label="Stream" className="sm:col-span-3" hint="Like B.Tech or B.Sc" maxLength={40} suggestions={used('stream')} {...field('stream')} />
              <SelectField name="semester" label="Semester" className="sm:col-span-3" options={semesters} {...field('semester')} />
              <TextField name="subject" label="Subject name" className="sm:col-span-4" maxLength={100} suggestions={used('subject')} {...field('subject')} />
              <TextField name="subjectCode" label="Subject code" className="sm:col-span-2" maxLength={20} autoCapitalize="characters" suggestions={used('subjectCode')} {...field('subjectCode')} />
              <TextField name="examYear" label="Exam year" className="sm:col-span-3" hint="Like 2026-27" maxLength={7} suggestions={used('examYear').reverse()} {...field('examYear')} />
              <SelectField name="attempt" label="Attempt" className="sm:col-span-3" empty="Not written on the paper" options={['Regular', 'Back', 'Regular/Back']} {...field('attempt')} />
              <TextField name="maxMarks" label="Max marks (optional)" className="sm:col-span-3" inputMode="numeric" maxLength={3} {...field('maxMarks')} />
              <TextField
                name="minutes"
                label="Time in minutes (optional)"
                className="sm:col-span-3"
                hint={Number(values.minutes) > 0 ? timeText(Number(values.minutes)) : 'Like 150 for 2 hr 30 min'}
                inputMode="numeric"
                maxLength={3}
                {...field('minutes')}
              />
            </div>
          </FormPart>
          {isFirstYear(values) ? (
            <FormPart title="Branches">
              <p className="text-ink-2">B.Tech semester 1 and 2 are the same for all branches. This paper goes in the Semester 1 and 2 card</p>
            </FormPart>
          ) : (
            <Branches
              chosen={values.branches}
              names={offered}
              error={errors.branches}
              onChange={(value) => change('branches', value)}
              onNewBranch={(code, name) => setNewNames({ ...newNames, [code]: name })}
            />
          )}
          <FormEnd problem={problem}>
            <Button type="submit" disabled={sending}>
              {!sending && (paper ? 'Save changes' : 'Add paper')}
              {sending && (file && progress < 100 ? `Uploading ${progress}%` : 'Saving')}
            </Button>
            <Button look="line" disabled={sending} onClick={onCancel}>Cancel</Button>
          </FormEnd>
        </form>
      </Panel>
    </>
  );
}
