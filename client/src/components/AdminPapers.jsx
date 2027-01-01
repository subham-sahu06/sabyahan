import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { api } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { branchText, marksText, papersText, PART_NAMES } from '../lib/paper-options.js';
import { AdminHead } from './AdminHead.jsx';
import { Layout, PageBody } from './Layout.jsx';
import { PaperForm } from './PaperForm.jsx';
import { Code } from './SubjectGrid.jsx';
import { Button, ListHead, LoadError, Loading, Message, Panel, Switch } from './ui.jsx';

function PaperRow({ paper, branchNames, onChange, onDeleted, onLoggedOut }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const about = `${paper.subject}, ${PART_NAMES[paper.part]} ${paper.examYear}`;

  async function remove() {
    setBusy(true);
    setProblem('');
    try {
      await api(`/admin/papers/${paper.id}`, { method: 'DELETE' });
      onDeleted();
    } catch (error) {
      if (error.status === 401) onLoggedOut();
      setProblem(error.message);
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <li className="px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <p className="w-28"><Code>{paper.subjectCode}</Code></p>
        <div className="min-w-0 grow basis-72">
          <h3 className="break-words text-lg font-semibold">{paper.subject}</h3>
          <p className="flex flex-wrap gap-x-4 text-sm text-ink-2">
            <span className="font-medium text-ink">{paper.examYear}</span>
            <span>Semester {paper.semester}</span>
            <span>{branchText(paper, branchNames)}</span>
            <span>{paper.university}</span>
            {marksText(paper) && <span>{marksText(paper)}</span>}
            {paper.attempt && <span>{paper.attempt}</span>}
          </p>
        </div>
        {!confirming && (
          <div className="flex flex-wrap gap-2">
            <Button look="line" href={`/api/papers/${paper.id}/view`} target="_blank" rel="noreferrer" aria-label={`Open PDF, ${about}`}>Open PDF</Button>
            <Button look="line" onClick={onChange} aria-label={`Change ${about}`}>Change</Button>
            <Button look="danger" onClick={() => setConfirming(true)} aria-label={`Delete ${about}`}>Delete</Button>
          </div>
        )}
      </div>
      {confirming && (
        <div role="group" aria-label={`Delete ${about}?`} className="mt-3 flex flex-wrap items-center gap-3">
          <p className="w-full sm:w-auto">Delete this paper and its PDF for good?</p>
          <Button look="danger" disabled={busy} onClick={remove}>{busy ? 'Deleting' : 'Yes, delete'}</Button>
          <Button look="line" disabled={busy} autoFocus onClick={() => setConfirming(false)}>Keep it</Button>
        </div>
      )}
      {problem && <p role="alert" className="mt-2 text-red">{problem}</p>}
    </li>
  );
}

/** Mid Semester and End Semester are two separate lists. One of them is chosen before anything else. */
export function AdminPapers({ username, onLoggedOut }) {
  const params = useParams();
  const part = Object.hasOwn(PART_NAMES, params.part ?? '') ? params.part : null;
  const navigate = useNavigate();
  // Changing the version makes a new path, which loads a fresh list after every save.
  const [version, setVersion] = useState(0);
  const { data, error, retry } = useApi(`/admin/papers?v=${version}`);
  const [words, setWords] = useState('');
  // null: the list, else the open form: { part, paper }, where a new one has no paper.
  const [form, setForm] = useState(null);
  const editing = form?.part === part ? form : null;
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (error?.status === 401) onLoggedOut();
  }, [error, onLoggedOut]);

  function open(next) {
    setForm(next);
    setNotice('');
    window.scrollTo(0, 0);
  }

  function done(message, paper) {
    setNotice(message);
    setForm(null);
    setVersion((n) => n + 1);
    // A paper moved to the other section opens in the list where it now is.
    if (paper.part !== part) navigate(`/admin/pyq/${paper.part}`);
    window.scrollTo(0, 0);
  }

  const wanted = words.toLowerCase().split(/\s+/).filter(Boolean);
  const inPart = (key) => (data?.papers ?? []).filter((paper) => paper.part === key);
  const found = inPart(part).filter((paper) => {
    const text = [
      paper.subject, paper.subjectCode, paper.examYear, paper.university, paper.stream, paper.attempt,
      `semester ${paper.semester}`, ...paper.branches.map((code) => data.branchNames[code] ?? code),
    ].join(' ').toLowerCase();
    return wanted.every((word) => text.includes(word));
  });

  function body() {
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data) return <Loading cards={1} className="" />;
    if (!part) {
      return (
        <Message title="Mid Semester or End Semester?" text="Choose a list first. A new paper goes into the list you open" />
      );
    }
    if (editing) {
      return (
        <PaperForm
          key={editing.paper?.id ?? 'new'}
          part={part}
          paper={editing.paper}
          papers={data.papers}
          branchNames={data.branchNames}
          btechBranches={data.btechBranches}
          onSaved={(paper) => done(`Saved ${paper.subject}, ${PART_NAMES[paper.part]} ${paper.examYear}`, paper)}
          onCancel={() => open(null)}
          onLoggedOut={onLoggedOut}
        />
      );
    }
    return (
      <>
        <ListHead title={`${PART_NAMES[part]}, ${papersText(found.length)}`}>
          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <input type="search" aria-label={`Find in ${PART_NAMES[part]}`} placeholder="Find a paper" autoComplete="off" value={words} onChange={(event) => setWords(event.target.value)} className="control sm:w-72" />
            <Button onClick={() => open({ part, paper: null })}>Add a paper</Button>
          </div>
        </ListHead>
        {found.length ? (
          <Panel>
            <ul className="divide-y divide-line">
              {found.map((paper) => (
                <PaperRow key={paper.id} paper={paper} branchNames={data.branchNames} onChange={() => open({ part, paper })} onDeleted={() => done(`Deleted ${paper.subject}, ${PART_NAMES[paper.part]} ${paper.examYear}`, paper)} onLoggedOut={onLoggedOut} />
              ))}
            </ul>
          </Panel>
        ) : (
          <Message
            title={wanted.length ? 'No paper matches' : `No ${PART_NAMES[part]} papers yet`}
            text={wanted.length ? 'Use fewer words, or check the spelling' : 'Add the first one and it shows on the PYQ page right away'}
          />
        )}
      </>
    );
  }

  const parts = Object.entries(PART_NAMES).map(([key, name]) => ({
    key,
    name,
    to: `/admin/pyq/${key}`,
    open: key === part,
    count: data ? inPart(key).length : null,
    onClick: () => { setForm(null); setNotice(''); },
  }));
  return (
    <Layout>
      <AdminHead title="Papers" username={username} onLoggedOut={onLoggedOut} />
      <PageBody>
        <Switch label="Lists" items={parts} className="mb-8 lg:w-fit" />
        {notice && <p role="status" className="settle mb-6 rounded-xl bg-lit-1 px-4 py-3 font-medium text-glow">{notice}</p>}
        {body()}
      </PageBody>
    </Layout>
  );
}
