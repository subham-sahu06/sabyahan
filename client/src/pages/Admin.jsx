import { useEffect, useState } from 'react';
import { AdminCover } from '../components/AdminCover.jsx';
import { AdminPapers } from '../components/AdminPapers.jsx';
import { CoverTitle, Layout } from '../components/Layout.jsx';
import { NoteFields } from '../components/NoteFields.jsx';
import { Button, FieldError, FormEnd, LoadError, LoadingLines, Message, Sheet, SheetHead } from '../components/ui.jsx';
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
    <Layout
      cover={
        <>
          <CoverTitle>Admin login</CoverTitle>
          <form onSubmit={submit} noValidate className="label-paper">
            <div className="space-y-4 p-3 sm:p-4">
              <div>
                <label htmlFor="username" className="block text-[15px] leading-5">Username</label>
                <input id="username" autoComplete="username" autoCapitalize="none" spellCheck="false" value={username} onChange={(event) => setUsername(event.target.value)} className="filled" />
              </div>
              <div>
                <label htmlFor="password" className="block text-[15px] leading-5">Password</label>
                <input id="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} aria-describedby="login-error" className="filled" />
              </div>
              <div role="alert"><FieldError id="login-error">{error}</FieldError></div>
              <Button type="submit" disabled={busy} className="w-full">{busy ? 'Checking' : 'Log in'}</Button>
            </div>
          </form>
        </>
      }
    >
      <Sheet>
        <Message title="Only the admin logs in" text="Students can read, download and upload without any account">
          <Button look="line" to="/notes">Go to Notes</Button>
        </Message>
      </Sheet>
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
    ['Subject code', note.subjectCode],
    ['Semester', note.semester],
    ['Shared by', `${note.contributorName}, ${note.contributorBranch}`],
    ['Year', note.year],
    ['Sent on', sentOn.format(new Date(note.sentAt))],
  ];

  return (
    <li className="px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <h3 className="min-w-0 break-words text-[20px] font-medium leading-7 text-pen">{note.subject}</h3>
        {note.sample && <span className="shrink-0 pt-1 text-sm leading-5 text-ink-3">Sample</span>}
      </div>
      <dl className="mt-3 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label} className="flex gap-3 py-1">
            <dt className="narrow w-24 shrink-0 text-[15px]">{label}</dt>
            <dd className={`min-w-0 break-words ${label === 'Sent on' ? 'text-ink-2' : 'text-pen'}`}>{value}</dd>
          </div>
        ))}
      </dl>
      {problem && <p role="alert" className="mt-3 text-red">{problem}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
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
    if (!list.data || (list.loading && !list.notes.every((note) => note.status === status))) return <LoadingLines />;
    if (!list.notes.length) {
      if (list.loading) return <LoadingLines />;
      const [title, text] = emptyText[status];
      return <Message title={title} text={text} />;
    }
    return (
      <>
        <SheetHead title={TABS.find((tab) => tab.status === status).name} />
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
      </>
    );
  }

  return (
    <Layout
      cover={
        <AdminCover title="Check notes" username={username} onLoggedOut={onLoggedOut}>
          <div className="label-paper">
            <div role="group" aria-label="Which notes" className="px-3 py-1 sm:px-4">
              {TABS.map((tab) => (
                <button
                  key={tab.status}
                  type="button"
                  aria-pressed={status === tab.status}
                  onClick={() => setStatus(tab.status)}
                  className="flex h-12 w-full items-center justify-between border-b border-line transition-colors duration-150 last:border-b-0 hover:text-pen aria-pressed:font-medium aria-pressed:text-pen"
                >
                  {tab.name}
                  <span className="tabular-nums">{counts?.[tab.status] ?? ''}</span>
                </button>
              ))}
            </div>
          </div>
        </AdminCover>
      }
    >
      <Sheet>{body()}</Sheet>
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
  if (admin === undefined && me.loading) return <Layout cover={<CoverTitle>Admin</CoverTitle>}><Sheet><LoadingLines /></Sheet></Layout>;
  if (admin === undefined && me.error && me.error.status !== 401) {
    return <Layout cover={<CoverTitle>Admin</CoverTitle>}><Sheet><LoadError error={me.error} retry={me.retry} /></Sheet></Layout>;
  }
  return <Login onLogin={setAdmin} />;
}
