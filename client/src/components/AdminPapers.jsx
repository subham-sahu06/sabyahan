import { useEffect, useState } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router';
import { api } from '../lib/api.js';
import { useApi } from '../lib/hooks.js';
import { branchText, marksText, PART_NAMES, yearOf } from '../lib/paper-options.js';
import { AdminCover } from './AdminCover.jsx';
import { Layout } from './Layout.jsx';
import { PaperForm } from './PaperForm.jsx';
import { Button, LoadError, LoadingLines, Message, Sheet, SheetHead } from './ui.jsx';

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
    <li data-year={yearOf(paper.semester)} className="px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <p className="wide w-24 text-[17px] font-semibold tabular-nums leading-6 text-cover">{paper.subjectCode}</p>
        <div className="min-w-0 grow basis-72">
          <h3 className="break-words text-[18px] font-medium leading-6">{paper.subject}</h3>
          <p className="flex flex-wrap gap-x-4 text-[15px] leading-6 text-ink-2">
            <span className="font-medium text-ink">{paper.examYear}</span>
            <span>Semester {paper.semester}</span>
            <span>{branchText(paper, branchNames)}</span>
            {marksText(paper) && <span>{marksText(paper)}</span>}
            {paper.attempt && <span>{paper.attempt}</span>}
          </p>
        </div>
        {!confirming && (
          <div className="flex flex-wrap gap-3">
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
      paper.subject, paper.subjectCode, paper.examYear, paper.stream, paper.attempt,
      `semester ${paper.semester}`, ...paper.branches.map((code) => data.branchNames[code] ?? code),
    ].join(' ').toLowerCase();
    return wanted.every((word) => text.includes(word));
  });

  function body() {
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data) return <LoadingLines />;
    if (!part) {
      return (
        <Message title="Mid Semester or End Semester?" text="Choose a list first. A new paper goes into the list you open">
          {Object.entries(PART_NAMES).map(([key, name]) => <Button key={key} look="line" to={`/admin/pyq/${key}`}>{name}</Button>)}
        </Message>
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
        <SheetHead title={PART_NAMES[part]} note={notice && <span role="status" className="settle block font-medium text-ink">{notice}</span>}>
          <div className="flex items-center gap-6">
            <p className="tabular-nums text-ink-2">{found.length === 1 ? '1 paper' : `${found.length} papers`}</p>
            <Button onClick={() => open({ part, paper: null })}>Add a paper</Button>
          </div>
        </SheetHead>
        {found.length ? (
          <ul className="divide-y divide-line">
            {found.map((paper) => (
              <PaperRow key={paper.id} paper={paper} branchNames={data.branchNames} onChange={() => open({ part, paper })} onDeleted={() => done(`Deleted ${paper.subject}, ${PART_NAMES[paper.part]} ${paper.examYear}`, paper)} onLoggedOut={onLoggedOut} />
            ))}
          </ul>
        ) : (
          <Message
            title={wanted.length ? 'No paper matches' : `No ${PART_NAMES[part]} papers yet`}
            text={wanted.length ? 'Use fewer words, or check the spelling' : 'Add the first one and it shows on the PYQ page right away'}
          />
        )}
      </>
    );
  }

  return (
    <Layout
      cover={
        <AdminCover title="Papers" username={username} onLoggedOut={onLoggedOut}>
          <div className="label-paper">
            <nav aria-label="Lists" className="px-3 py-1 sm:px-4">
              {Object.entries(PART_NAMES).map(([key, name]) => (
                <NavLink
                  key={key}
                  to={`/admin/pyq/${key}`}
                  onClick={() => { setForm(null); setNotice(''); }}
                  className="flex h-12 items-center justify-between border-b border-line transition-colors duration-150 last:border-b-0 hover:text-pen aria-[current=page]:font-medium aria-[current=page]:text-pen"
                >
                  {name}
                  <span className="tabular-nums">{data && inPart(key).length}</span>
                </NavLink>
              ))}
            </nav>
          </div>
          {part && !editing && (
            <div className="label-paper mt-3">
              <div className="px-3 pb-4 pt-3 sm:px-4">
                <label htmlFor="paper-search" className="block text-[15px] leading-5">Find in {PART_NAMES[part]}</label>
                <input id="paper-search" type="search" autoComplete="off" value={words} onChange={(event) => setWords(event.target.value)} className="filled" />
              </div>
            </div>
          )}
        </AdminCover>
      }
    >
      <Sheet>{body()}</Sheet>
    </Layout>
  );
}
