import { useEffect, useState } from 'react';
import { AdminHead } from '../components/AdminHead.jsx';
import { AdminPapers } from '../components/AdminPapers.jsx';
import { Field } from '../components/Field.jsx';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { NoteFields } from '../components/NoteFields.jsx';
import { Code } from '../components/SubjectGrid.jsx';
import { Button, FormEnd, LoadError, Loading, Message, Panel, Switch } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useApi, usePagedNotes, useTitle } from '../lib/hooks.js';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError('Fill in both');
      return;
    }
    setBusy(true);
    setError('');
    try {
      onLogin(await api('/admin/login', { method: 'POST', body: { username, password } }));
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  }

  return (
    <Layout>
      <PageHead title="Admin login" text="Only the admin logs in. Students can read, download and upload without any account" />
      <PageBody>
        <form onSubmit={submit} noValidate className="max-w-md space-y-5 card rounded-2xl p-5 sm:p-8">
          <Field label="Username">
            {(aria) => <input {...aria} autoComplete="username" autoCapitalize="none" spellCheck="false" value={username} onChange={(event) => setUsername(event.target.value)} className="control" />}
          </Field>
          <Field label="Password">
            {(aria) => <input {...aria} type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="control" />}
          </Field>
          {error && <p role="alert" className="text-red">{error}</p>}
          <Button type="submit" disabled={busy} className="w-full">{busy ? 'Checking' : 'Log in'}</Button>
        </form>
      </PageBody>
    </Layout>
  );
}

const TABS = [
  { status: 'pending', name: 'Waiting' },
  { status: 'approved', name: 'Live' },
  { status: 'rejected', name: 'Rejected' },
];

const emptyText = {
  pending: ['Nothing to check', 'New uploads from students land here'],
  approved: ['No live notes', 'Approve an upload and it shows here and on the Notes page'],
  rejected: ['No rejected notes', 'Rejected notes stay here until you delete them'],
};

const sentOn = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function AdminNote({ note, combinations, onChanged, onLoggedOut }) {
  const [draft, setDraft] = useState(null);
  const [errors, setErrors] = useState({});
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function run(method, action, body) {
    setBusy(true);
    setProblem('');
    try {
      await api(`/admin/notes/${note.id}${action}`, { method, body });
      setDraft(null);
      onChanged();
    } catch (error) {
      if (error.status === 401) onLoggedOut();
      setErrors(error.fields ?? {});
      setProblem(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (draft) {
    return (
      <li>
        <form noValidate onSubmit={(event) => { event.preventDefault(); run('PUT', '', draft); }}>
          <NoteFields
            values={draft}
            errors={errors}
            combinations={combinations}
            onChange={(next, name) => { setDraft(next); setErrors({ ...errors, [name]: null }); }}
          />
          <FormEnd problem={problem}>
            <Button type="submit" disabled={busy}>Save details</Button>
            <Button look="line" disabled={busy} onClick={() => { setDraft(null); setErrors({}); setProblem(''); }}>Cancel</Button>
          </FormEnd>
        </form>
      </li>
    );
  }

  const about = `${note.subject} by ${note.contributorName}`;
  const details = [
    ['Stream', note.stream],
    ['Branch', note.branch],
    ['Semester', note.semester],
    ['Shared by', `${note.contributorName}, ${note.contributorBranch}`],
    ['Year', note.year],
    ['Sent on', sentOn.format(new Date(note.sentAt))],
  ];

  return (
    <li className="px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p><Code>{note.subjectCode}</Code></p>
          <h3 className="mt-3 break-words text-xl font-semibold">{note.subject}</h3>
          {note.title && <p className="mt-1 break-words text-ink-2">{note.title}</p>}
        </div>
        {note.sample && <span className="shrink-0 text-sm text-ink-3">Sample</span>}
      </div>
      <dl className="mt-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label} className="flex gap-3 py-1">
            <dt className="w-20 shrink-0 text-ink-2">{label}</dt>
            <dd className="min-w-0 break-words">{value}</dd>
          </div>
        ))}
      </dl>
      {problem && <p role="alert" className="mt-3 text-red">{problem}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button look="line" href={`/api/admin/notes/${note.id}/file`} target="_blank" rel="noreferrer" aria-label={`Open PDF, ${about}`}>Open PDF</Button>
        {note.status !== 'approved' && (
          <Button disabled={busy} onClick={() => run('POST', '/approve')} aria-label={`Approve ${about}`}>Approve</Button>
        )}
        {note.status !== 'rejected' && (
          <Button look="danger" disabled={busy} onClick={() => run('POST', '/reject')} aria-label={`${note.status === 'approved' ? 'Take down' : 'Reject'} ${about}`}>
            {note.status === 'approved' ? 'Take down' : 'Reject'}
          </Button>
        )}
        {note.status === 'rejected' && !confirming && (
          <Button look="danger" disabled={busy} onClick={() => setConfirming(true)}>Delete</Button>
        )}
        {confirming && (
          <Button look="danger" disabled={busy} onClick={() => run('DELETE', '')} onBlur={() => setConfirming(false)} autoFocus>
            Delete for good?
          </Button>
        )}
        <Button look="quiet" disabled={busy} onClick={() => setDraft({ ...note, semester: String(note.semester), year: String(note.year) })}>
          Fix details
        </Button>
      </div>
    </li>
  );
}

function Dashboard({ username, onLoggedOut }) {
  const [status, setStatus] = useState('pending');
  // Changing the version makes a new path, which loads a fresh list after every action.
  const [version, setVersion] = useState(0);
  const list = usePagedNotes(`/admin/notes?status=${status}&v=${version}`);
  const options = useApi(`/notes/options?v=${version}`);
  const counts = list.data?.counts;

  useEffect(() => {
    if (list.error?.status === 401) onLoggedOut();
  }, [list.error, onLoggedOut]);

  function body() {
    if (list.error) return <LoadError error={list.error} retry={list.retry} />;
    if (!list.data || (list.loading && !list.notes.every((note) => note.status === status))) return <Loading cards={1} className="" />;
    if (!list.notes.length) {
      if (list.loading) return <Loading cards={1} className="" />;
      const [title, text] = emptyText[status];
      return <Message title={title} text={text} />;
    }
    return (
      <Panel>
        <ul className="divide-y divide-line">
          {list.notes.map((note) => (
            <AdminNote key={note.id} note={note} combinations={options.data?.combinations} onChanged={() => setVersion((n) => n + 1)} onLoggedOut={onLoggedOut} />
          ))}
        </ul>
        {(list.hasMore || list.moreError) && (
          <div className="border-t border-line px-4 py-6 sm:px-6">
            {list.moreError && <p role="alert" className="mb-4 text-red">{list.moreError.message}</p>}
            {list.hasMore && (
              <Button look="line" className="w-full" disabled={list.loadingMore} onClick={list.loadMore}>
                {list.loadingMore ? 'Loading' : 'Show more'}
              </Button>
            )}
          </div>
        )}
      </Panel>
    );
  }

  return (
    <Layout>
      <AdminHead title="Check notes" username={username} onLoggedOut={onLoggedOut} />
      <PageBody>
        <Switch
          label="Which notes"
          items={TABS.map((tab) => ({ key: tab.status, name: tab.name, count: counts?.[tab.status] ?? null, open: status === tab.status, onClick: () => setStatus(tab.status) }))}
          className="mb-8 lg:w-fit"
        />
        {body()}
      </PageBody>
    </Layout>
  );
}

export default function Admin({ section }) {
  useTitle('Admin');
  const me = useApi('/admin/me');
  // undefined: ask the server, null: logged out, object: logged in
  const [admin, setAdmin] = useState(undefined);
  const [loggedOut] = useState(() => () => setAdmin(null));

  const current = admin === undefined ? me.data : admin;
  const Section = section === 'pyq' ? AdminPapers : Dashboard;
  if (current) return <Section username={current.username} onLoggedOut={loggedOut} />;
  if (admin === undefined && (me.loading || (me.error && me.error.status !== 401))) {
    return (
      <Layout>
        <PageHead title="Admin" />
        <PageBody>{me.loading ? <Loading cards={1} className="" /> : <LoadError error={me.error} retry={me.retry} />}</PageBody>
      </Layout>
    );
  }
  return <Login onLogin={setAdmin} />;
}
