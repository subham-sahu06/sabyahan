import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { useLoaded } from '../lib/hooks.js';
import { findSubjects, yearsOf } from '../lib/official-papers.js';
import { Select } from './Field.jsx';
import { SiteCards } from './SiteCards.jsx';
import { CardColumns, SubjectCard } from './SubjectGrid.jsx';
import { Button, ListHead, LoadError, Loading, Message, outside } from './ui.jsx';

/** A card shows its newest papers first. The rest opens with a button, so one subject does not fill the whole page. */
const ROWS = 3;

/** About how high a card is, in rows of 80 pixels. A long line of branches takes two or three lines. */
function heightOf({ papers }) {
  const rows = papers.slice(0, ROWS).map(([, about, branches]) => Math.max(76, 60 + 20 * ((about ? 1 : 0) + Math.ceil(branches.length / 38))));
  return rows.reduce((sum, row) => sum + row, papers.length > ROWS ? 56 : 0) / 80;
}

function OfficialPaper({ subject, paper: [year, about, branches, id], paperAt }) {
  return (
    <li className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-lg font-semibold tabular-nums">{year}</p>
        {[about, branches].filter(Boolean).map((line) => <p key={line} className="break-words text-sm text-ink-2">{line}</p>)}
      </div>
      <Button look="soft" href={paperAt(id)} {...outside} aria-label={`View ${subject}, ${year}${about && `, ${about}`}`}>
        View
        <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" />
      </Button>
    </li>
  );
}

function OfficialSubject({ name, papers, paperAt }) {
  const [open, setOpen] = useState(false);
  return (
    <SubjectCard codes={[]} name={name}>
      {(open ? papers : papers.slice(0, ROWS)).map((paper) => <OfficialPaper key={paper[3] + paper[1]} subject={name} paper={paper} paperAt={paperAt} />)}
      {papers.length > ROWS && (
        <li>
          <Button look="quiet" aria-expanded={open} aria-label={`${open ? 'Fewer' : 'All'} papers of ${name}`} onClick={() => setOpen(!open)} className="-mx-2 -my-1">
            {open ? 'Show fewer' : 'Show all papers'}
          </Button>
        </li>
      )}
    </SubjectCard>
  );
}

/** One card for each subject. An opened card stays in its column, so nothing jumps around. `paperAt` says where a paper opens. */
export function OfficialSubjects({ subjects, paperAt }) {
  return (
    <CardColumns items={subjects} rowsOf={heightOf}>
      {({ name, papers }) => <OfficialSubject key={`${name} ${papers.length}`} name={name} papers={papers} paperAt={paperAt} />}
    </CardColumns>
  );
}

const FIRST = 12;
const MORE = 24;

/** The list of subjects with a box to find one and the exam years. */
function SubjectFinder({ subjects, paperAt }) {
  const [params] = useSearchParams();
  const [words, setWords] = useState(params.get('subject') ?? '');
  const [year, setYear] = useState('');
  const [shown, setShown] = useState(FIRST);
  const found = findSubjects(subjects, words, year);

  function pick(change) {
    setShown(FIRST);
    change();
  }

  return (
    <>
      <form role="search" onSubmit={(event) => event.preventDefault()} className="mb-4 grid gap-3 sm:grid-cols-2 lg:mb-6 lg:grid-cols-3 lg:gap-6">
        <input
          type="search"
          aria-label="Find a subject"
          autoComplete="off"
          maxLength={60}
          placeholder="Find a subject, like Thermodynamics"
          value={words}
          onChange={(event) => pick(() => setWords(event.target.value))}
          className="control lg:col-span-2"
        />
        <Select aria-label="Exam year" value={year} onChange={(event) => pick(() => setYear(event.target.value))} look={year ? 'bg-lit-2! bg-none! font-medium text-glow' : ''}>
          <option value="">All exam years</option>
          {yearsOf(subjects).map((value) => <option key={value} value={value}>{value}</option>)}
        </Select>
      </form>
      <p role="status" className="sr-only">{(words || year) && `${found.length} subjects found`}</p>
      {found.length ? <OfficialSubjects subjects={found.slice(0, shown)} paperAt={paperAt} /> : (
        <Message title="No subject with this name" text="Try one word of it, or choose all exam years">
          <Button onClick={() => pick(() => { setWords(''); setYear(''); })}>See all subjects</Button>
        </Message>
      )}
      {found.length > shown && (
        <div className="mt-6 flex justify-center">
          <Button look="line" onClick={() => setShown(shown + MORE)}>Show more subjects</Button>
        </div>
      )}
    </>
  );
}

/** Papers that a university or its college keeps open on its own website: by subject where there is a list, else only the way there. */
export function OfficialPapers({ official: { text, file, paperAt, links } }) {
  const { data, error, retry } = useLoaded(file);

  function body() {
    if (!file || data?.length === 0) return <SiteCards sites={links} fill />;
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data) return <Loading />;
    return <SubjectFinder subjects={data} paperAt={paperAt} />;
  }

  return (
    <section>
      <ListHead title="Official papers" note={text} />
      {body()}
    </section>
  );
}
