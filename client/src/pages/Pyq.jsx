import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ChoiceLabel } from '../components/ChoiceLabel.jsx';
import { CoverTitle, Layout } from '../components/Layout.jsx';
import { PaperList } from '../components/PaperList.jsx';
import { BranchCards, SemesterCards, StreamCards } from '../components/PyqCards.jsx';
import { Button, LoadError, LoadingLines, Message, Sheet, SheetHead } from '../components/ui.jsx';
import { query } from '../lib/api.js';
import { useApi, useTitle } from '../lib/hooks.js';
import { readLastPlace, saveLastPlace } from '../lib/last-place.js';
import {
  branchCards, clearedChoices, closestStep, filterPapers, FIRST_YEAR, optionsFor, PAPER_FIELDS, papersAt, PART_NAMES, pathNames, pyqPath, semesterCards, streamCards,
} from '../lib/paper-options.js';
import { NotFound } from './NotFound.jsx';

/** Divider tabs of a practical file: the open one is one piece with the sheet, the other sits behind it. */
function Tabs({ part, linkTo, counts }) {
  return (
    <nav aria-label="Mid Semester or End Semester" className="relative z-[1] flex items-end gap-1 sm:px-6">
      {Object.entries(PART_NAMES).map(([key, name]) => {
        const open = key === part;
        return (
          <Link
            key={key}
            to={linkTo(key)}
            aria-current={open ? 'page' : undefined}
            className={`flex items-center gap-2 whitespace-nowrap rounded-t-lg border border-ink px-3 text-[15px] transition-colors duration-150 sm:px-6 sm:text-base ${
              open ? '-mb-px h-13 border-b-white bg-white font-medium' : 'h-11 border-b-0 bg-raised text-ink-2 hover:text-ink'
            }`}
          >
            {name}
            {counts && (
              <span className="tabular-nums text-ink-2">
                {counts[key]}
                <span className="sr-only"> papers</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function BackLink({ to, children }) {
  return (
    <Link to={to} className="-mx-2 flex h-11 items-center gap-2 self-start rounded px-2 text-on-cover transition-colors duration-150 hover:text-white lg:mt-6">
      <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
      {children}
    </Link>
  );
}

function LastPlace({ to, children }) {
  return (
    <Link to={to} className="label-paper block lg:mt-3">
      <span className="flex min-h-[72px] items-center gap-4 px-3 py-3 sm:px-4">
        <span className="min-w-0 flex-1">
          <span className="block text-sm leading-5">Last opened</span>
          <span className="block break-words text-[18px] font-medium leading-6 text-pen">{children}</span>
        </span>
        <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
      </span>
    </Link>
  );
}

export function Pyq() {
  const { part } = useParams();
  return Object.hasOwn(PART_NAMES, part) ? <Section /> : <NotFound />;
}

/** Stream, then semester, then branch, then the papers. B.Tech semester 1 and 2 go straight to the papers. */
function Section() {
  const { part, stream, semester, branch } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { data, error, retry } = useApi('/papers');
  const [last] = useState(readLastPlace);

  const all = data?.papers ?? [];
  const branchNames = data?.branchNames ?? {};
  const inPart = (key) => all.filter((paper) => paper.part === key);
  const papers = inPart(part);
  const otherPart = part === 'mid' ? 'end' : 'mid';

  const firstYear = semester === FIRST_YEAR;
  const path = [stream, semester, firstYear ? '' : branch].filter(Boolean);
  const atPapers = firstYear || Boolean(branch);
  // Names come from every saved paper, so a page can say where it is even when this section has nothing there.
  const names = pathNames(all, branchNames, ...path);
  const place = [PART_NAMES[part], ...names].join(', ');
  const year = semesterCards(all, stream).find((card) => card.slug === semester)?.year;
  useTitle(place);

  const here = atPapers ? papersAt(papers, ...path) : [];
  const picked = Object.fromEntries(PAPER_FIELDS.map(({ name }) => [name, params.get(name) ?? '']));
  const choose = (next) => setParams(query(next), { replace: true, preventScrollReset: true });

  useEffect(() => {
    if (here.length) saveLastPlace(path);
  }, [here.length, path.join('/')]);

  function tabLink(key) {
    if (!data) return pyqPath(key, ...path);
    const there = closestStep(inPart(key), ...path);
    // The same page in the other section also keeps the choices that exist there.
    const same = atPapers && there.length === path.length;
    return pyqPath(key, ...there) + (same ? query(clearedChoices(papersAt(inPart(key), ...there), picked)) : '');
  }

  function shortcut() {
    if (!data || !last) return null;
    const lastPart = [part, otherPart].find((key) => papersAt(inPart(key), ...last).length);
    if (!lastPart) return null;
    return (
      <LastPlace to={pyqPath(lastPart, ...last)}>
        {[lastPart !== part && PART_NAMES[lastPart], ...pathNames(all, branchNames, ...last)].filter(Boolean).join(', ')}
      </LastPlace>
    );
  }

  /** The label on the cover fills up step by step. Every step can be changed right there, without going back. */
  function label() {
    const toOptions = (cards, text) => cards.map((card) => ({ value: card.slug, label: text(card) }));
    const steps = [
      { name: 'stream', label: 'Stream', onPhone: false, options: toOptions(streamCards(papers), (card) => card.name) },
      { name: 'semester', label: 'Semester', options: stream ? toOptions(semesterCards(papers, stream), (card) => card.number) : [] },
      {
        name: 'branch',
        label: 'Branch',
        onPhone: false,
        options: semester ? toOptions(branchCards(papers, branchNames, stream, semester), (card) => [card.code, card.name].filter(Boolean).join(' - ')) : [],
        empty: firstYear ? 'All branches' : 'Choose',
      },
    ];
    const pages = {
      stream: (value) => [value],
      semester: (value) => closestStep(papers, stream, value, branch),
      branch: (value) => [stream, semester, value],
    };
    const filters = PAPER_FIELDS.map((field) => ({ ...field, options: optionsFor(here, picked, field.name).map((value) => ({ value, label: value })) }));
    return (
      <ChoiceLabel
        title="Find papers"
        fields={[...steps.map((step) => ({ empty: 'Choose', ...step, step: true })), ...(here.length ? filters : [])]}
        picked={{ ...picked, stream, semester, branch }}
        disabled={!data}
        className={here.length ? '' : 'max-lg:hidden'}
        onPick={(name, value) => (pages[name] ? navigate(pyqPath(part, ...pages[name](value))) : choose(clearedChoices(here, { ...picked, [name]: value }, name)))}
        onClear={() => choose({})}
      />
    );
  }

  function cover() {
    const back = [null, ['All streams'], ['All semesters', stream], [`All ${names[1] ?? ''} branches`, stream, semester]][path.length];
    return (
      <>
        {back && <BackLink to={pyqPath(part, ...back.slice(1))}>{back[0]}</BackLink>}
        <CoverTitle>{names.length === path.length && names.length ? names.at(-1) : 'PYQ'}</CoverTitle>
        {label()}
        {!stream && shortcut()}
      </>
    );
  }

  function nothingHere() {
    const elsewhere = closestStep(inPart(otherPart), ...path);
    const found = elsewhere.length === path.length;
    return (
      <Message
        title={`No ${PART_NAMES[part]} papers here`}
        text={found ? `There are papers in ${PART_NAMES[otherPart]}` : 'The link may be old or typed wrong'}
      >
        {found && <Button to={pyqPath(otherPart, ...elsewhere)}>Open {PART_NAMES[otherPart]}</Button>}
        <Button look={found ? 'line' : 'solid'} to={pyqPath(part)}>See all streams</Button>
      </Message>
    );
  }

  function sheet() {
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data) return <LoadingLines />;
    if (!papers.length && !stream) {
      return <Message title={`No ${PART_NAMES[part]} papers yet`} text="They show up here as soon as the admin adds them" />;
    }
    if (!papersAt(papers, ...path).length) return nothingHere();

    const head = (text, note) => (
      <SheetHead title={place} note={note}>
        <p role="status" className="tabular-nums text-ink-2">{text}</p>
      </SheetHead>
    );
    const next = (card) => pyqPath(part, ...path, card.slug);

    if (!stream) {
      return <>{head('Choose your stream')}<StreamCards cards={streamCards(papers)} linkTo={next} /></>;
    }
    if (!semester) {
      const cards = semesterCards(papers, stream);
      // Seven files hold all eight semesters of B.Tech, because 1 and 2 are one.
      return <>{head('Choose your semester', cards.length < 7 && 'More semesters come here as their papers are added')}<SemesterCards cards={cards} linkTo={next} /></>;
    }
    if (!atPapers) {
      return <>{head('Choose your branch', 'More branches come here as their papers are added')}<BranchCards cards={branchCards(papers, branchNames, stream, semester)} linkTo={next} /></>;
    }
    const found = filterPapers(here, picked);
    if (!found.length) {
      return (
        <Message title="No papers for this" text="The link may be old. Clear the choices to see every paper">
          <Button onClick={() => choose({})}>Clear choices</Button>
        </Message>
      );
    }
    return (
      <>
        {head(found.length === 1 ? '1 paper' : `${found.length} papers`, firstYear && 'Papers of semester 1 and 2 are the same for all branches')}
        <PaperList papers={found} />
      </>
    );
  }

  const counts = data && Object.fromEntries(Object.keys(PART_NAMES).map((key) => [key, papersAt(inPart(key), ...path).length]));
  return (
    <Layout cover={cover()} year={year}>
      <Tabs part={part} counts={counts} linkTo={tabLink} />
      <Sheet>{sheet()}</Sheet>
    </Layout>
  );
}
