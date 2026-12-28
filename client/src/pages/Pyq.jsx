import { useEffect } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { FilterBar } from '../components/FilterBar.jsx';
import { LastOpened } from '../components/LastOpened.jsx';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { PaperList } from '../components/PaperList.jsx';
import { BranchCards, SemesterSign, StreamCards } from '../components/PyqCards.jsx';
import { Button, LoadError, Loading, Message, Switch } from '../components/ui.jsx';
import { query } from '../lib/api.js';
import { useApi, useTitle } from '../lib/hooks.js';
import { saveLastPlace } from '../lib/last-place.js';
import {
  branchCards, clearedChoices, closestStep, filterPapers, FIRST_YEAR, OPEN_ELECTIVE, optionsFor, PAPER_FIELDS, papersAt, papersText, PART_NAMES, pathNames, pyqPath, semesterCards, streamCards,
} from '../lib/paper-options.js';
import { NotFound } from './NotFound.jsx';

export function Pyq() {
  const { part, stream, semester } = useParams();
  if (!Object.hasOwn(PART_NAMES, part)) return <NotFound />;
  // The first page has the semesters of every stream, so there is no page for a stream alone.
  if (stream && !semester) return <Navigate to={pyqPath(part)} replace />;
  return <Section />;
}

/** Semester, then branch, then the papers. B.Tech semester 1 and 2, and a stream without branches like BBA, go straight to the papers. */
function Section() {
  const { part, stream, semester, branch } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { data, error, retry } = useApi('/papers');

  const all = data?.papers ?? [];
  const branchNames = data?.branchNames ?? {};
  const inPart = (key) => all.filter((paper) => paper.part === key);
  const papers = inPart(part);
  const otherPart = part === 'mid' ? 'end' : 'mid';

  const firstYear = semester === FIRST_YEAR;
  const noBranches = firstYear || (papersAt(all, stream, semester).length > 0 && !branchCards(all, branchNames, stream, semester).length);
  const path = [stream, semester, noBranches ? '' : branch].filter(Boolean);
  const atPapers = Boolean(semester) && (noBranches || Boolean(branch));
  // Names come from every saved paper, so a page can say where it is even when this section has nothing there.
  const names = pathNames(all, branchNames, ...path);
  const known = names.length === path.length;
  useTitle([PART_NAMES[part], ...names].join(', '));

  const here = atPapers ? papersAt(papers, ...path) : [];
  const picked = Object.fromEntries(PAPER_FIELDS.map(({ name }) => [name, params.get(name) ?? '']));
  const found = filterPapers(here, picked);
  const choose = (next) => setParams(query(next), { replace: true, preventScrollReset: true });

  useEffect(() => {
    if (here.length) saveLastPlace([part, ...path]);
  }, [here.length, part, path.join('/')]);

  function partLink(key) {
    if (!data) return pyqPath(key, ...path);
    const there = closestStep(inPart(key), ...path);
    // The same page in the other section also keeps the choices that exist there.
    const same = atPapers && there.length === path.length;
    return pyqPath(key, ...there) + (same ? query(clearedChoices(papersAt(inPart(key), ...there), picked)) : '');
  }

  function head() {
    const parts = Object.entries(PART_NAMES).map(([key, name]) => ({
      key, name, to: partLink(key), open: key === part, count: data ? papersAt(inPart(key), ...path).length : null,
    }));
    const [streamName, semesterName, branchName] = known ? names : [];
    const back = [
      path.length > 0 && { to: pyqPath(part), name: 'PYQ' },
      path.length > 2 && { to: pyqPath(part, stream, semester), name: `${streamName}, ${semesterName}` },
    ].filter((link) => link && (known || link.name === 'PYQ'));
    const partPapers = `${PART_NAMES[part]} question papers`;
    function semesterLine() {
      if (firstYear) return 'same for all branches';
      if (noBranches) return partPapers;
      const electives = branchCards(papers, branchNames, stream, semester).some(({ code }) => code === OPEN_ELECTIVE);
      return `choose your branch${electives ? ' or Open Elective' : ''}`;
    }
    const text = {
      0: 'Previous year question papers. Choose your semester',
      2: `${streamName}, ${semesterLine()}`,
      3: partPapers,
    }[path.length];
    const card = semesterCards(all, stream).find(({ slug }) => slug === semester);
    // Until the names are here the line stays empty.
    const title = path.length && !data && !error ? '\u00a0' : (branchName ?? semesterName ?? 'PYQ');
    return (
      <PageHead title={title} text={known && text} back={back} sign={known && card && <SemesterSign card={card} />}>
        <Switch label="Mid Semester or End Semester" items={parts} className="shrink-0" />
      </PageHead>
    );
  }

  function filters() {
    const toOptions = (cards, text) => cards.map((card) => ({ value: card.slug, label: text(card) }));
    const pages = {
      semester: (value) => closestStep(papers, stream, value, branch),
      branch: (value) => [stream, semester, value],
    };
    const steps = [
      { name: 'semester', label: 'Semester', options: toOptions(semesterCards(papers, stream), (card) => card.name) },
      !noBranches && {
        name: 'branch',
        label: 'Branch',
        options: toOptions(branchCards(papers, branchNames, stream, semester), (card) => [card.code, card.name].filter(Boolean).join(' - ')),
      },
    ].filter(Boolean);
    const choices = PAPER_FIELDS.map((field) => ({
      ...field,
      wide: field.name === 'subject',
      options: optionsFor(here, picked, field.name).map((value) => ({ value, label: value })),
    }));
    return (
      <FilterBar
        title="Find papers"
        fields={[...steps, ...choices]}
        picked={{ ...picked, semester, branch }}
        onPick={(name, value) => (pages[name] ? navigate(pyqPath(part, ...pages[name](value))) : choose(clearedChoices(here, { ...picked, [name]: value }, name)))}
        onClear={() => choose({})}
      />
    );
  }

  function nothingHere() {
    const elsewhere = closestStep(inPart(otherPart), ...path);
    const there = elsewhere.length === path.length;
    return (
      <Message
        title={`No ${PART_NAMES[part]} papers here`}
        text={there ? `There are papers in ${PART_NAMES[otherPart]}` : 'The link may be old or typed wrong'}
      >
        {there && <Button to={pyqPath(otherPart, ...elsewhere)}>Open {PART_NAMES[otherPart]}</Button>}
        <Button look={there ? 'line' : 'solid'} to={pyqPath(part)}>See all semesters</Button>
      </Message>
    );
  }

  function body() {
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data) return path.length ? <Loading /> : <Loading cards={2} className="md:grid-cols-2" />;
    if (!path.length) {
      if (!papers.length) return <Message title={`No ${PART_NAMES[part]} papers yet`} text="They show up here as soon as the admin adds them" />;
      const streams = streamCards(papers).map((card) => ({ ...card, semesters: semesterCards(papers, card.slug) }));
      return (
        <>
          <LastOpened data={data} className="-mt-2 mb-4 w-fit" />
          <StreamCards streams={streams} linkTo={(slug, card) => pyqPath(part, slug, card.slug)} />
        </>
      );
    }
    if (!papersAt(papers, ...path).length) return nothingHere();
    if (!atPapers) {
      return <BranchCards cards={branchCards(papers, branchNames, stream, semester)} linkTo={(card) => pyqPath(part, ...path, card.slug)} />;
    }
    return (
      <>
        {filters()}
        <p role="status" className="sr-only">{papersText(found.length)}</p>
        {found.length ? <PaperList papers={found} /> : (
          <Message title="No papers for this" text="The link may be old. Clear the choices to see every paper">
            <Button onClick={() => choose({})}>Clear choices</Button>
          </Message>
        )}
      </>
    );
  }

  return (
    <Layout>
      {head()}
      <PageBody>{body()}</PageBody>
    </Layout>
  );
}
