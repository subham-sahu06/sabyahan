import { useEffect, useRef, useState } from 'react';
import { checkFile, FilePicker } from '../components/FilePicker.jsx';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { emptyNote, NoteFields } from '../components/NoteFields.jsx';
import { Button, FormEnd, FormPart, Message, Panel } from '../components/ui.jsx';
import { sendForm } from '../lib/api.js';
import { useApi, useTitle } from '../lib/hooks.js';

const missing = {
  stream: 'Fill in stream',
  branch: 'Fill in branch',
  subject: 'Fill in subject',
  subjectCode: 'Fill in subject code',
  semester: 'Pick a semester',
  year: 'Pick the year of these notes',
  contributorName: 'Fill in your name',
  contributorBranch: 'Fill in your branch',
};

export function UploadNotes() {
  useTitle('Upload your notes');
  const [values, setValues] = useState(emptyNote);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState('');
  const [progress, setProgress] = useState(null);
  const [sent, setSent] = useState(null);
  const form = useRef(null);
  const options = useApi('/notes/options');
  const sending = progress !== null;

  useEffect(() => {
    if (Object.values(errors).some(Boolean)) form.current?.querySelector('[aria-invalid="true"]')?.focus();
    // Only jump when a new set of errors arrives from pressing the button.
  }, [errors.stamp]);

  const showErrors = (found) => setErrors({ ...found, stamp: Date.now() });

  async function submit(event) {
    event.preventDefault();
    if (sending) return;
    setProblem('');
    const found = Object.fromEntries(Object.entries(missing).filter(([name]) => !String(values[name]).trim()));
    const fileError = checkFile(file);
    if (fileError) found.file = fileError;
    if (Object.keys(found).length) {
      showErrors(found);
      return;
    }

    const body = new FormData();
    for (const [name, value] of Object.entries(values)) body.set(name, value);
    body.set('file', file);
    setErrors({});
    setProgress(0);
    try {
      await sendForm('/notes', body, setProgress);
      setSent(values.subject.trim());
      window.scrollTo(0, 0);
    } catch (error) {
      setProblem(error.message);
      if (Object.keys(error.fields).length) showErrors(error.fields);
    } finally {
      setProgress(null);
    }
  }

  function shareMore() {
    // Same person, same class. After one module the next one is likely, else a new subject.
    setValues(values.title ? { ...values, title: '' } : { ...values, subject: '', subjectCode: '' });
    setFile(null);
    setSent(null);
  }

  return (
    <Layout>
      <PageHead title="Upload your notes" text="The admin checks every PDF first. After that it goes live in Notes with your name on it." />
      <PageBody>
        {sent ? (
          <div role="status">
            <Message title="Your notes are with the admin" text={`${sent} will show up in Notes once it is approved. You do not need to do anything else.`}>
              <Button onClick={shareMore}>Upload another PDF</Button>
              <Button look="line" to="/notes">Go to Notes</Button>
            </Message>
          </div>
        ) : (
          <Panel>
            <form ref={form} noValidate onSubmit={submit}>
              <FormPart title="Your PDF">
                <FilePicker
                  file={file}
                  error={errors.file}
                  onPick={(picked) => {
                    setFile(picked);
                    setProblem('');
                    setErrors({ ...errors, file: checkFile(picked) });
                  }}
                />
              </FormPart>
              <NoteFields
                own
                values={values}
                errors={errors}
                combinations={options.data?.combinations}
                onChange={(next, name) => {
                  setValues(next);
                  setErrors({ ...errors, [name]: null });
                }}
              />
              <FormEnd problem={problem}>
                <Button type="submit" disabled={sending} className="w-full sm:w-auto sm:min-w-56">
                  {!sending && 'Send for checking'}
                  {sending && (progress < 100 ? `Uploading ${progress}%` : 'Saving')}
                </Button>
              </FormEnd>
            </form>
          </Panel>
        )}
      </PageBody>
    </Layout>
  );
}
