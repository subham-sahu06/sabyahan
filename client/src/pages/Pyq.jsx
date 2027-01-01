import { useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { FilterBar } from '../components/FilterBar.jsx';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { PaperList } from '../components/PaperList.jsx';
import { ChoiceCards, SemesterSign, StreamCards, UniversitySign } from '../components/PyqCards.jsx';
import { MoreOfUniversity, UniversityList } from '../components/Universities.jsx';
import { Button, LoadError, Loading, Message, Switch } from '../components/ui.jsx';
import { query } from '../lib/api.js';
import { useApi, useTitle } from '../lib/hooks.js';
import {
  branchCards, clearedChoices, closestStep, filterPapers, FIRST_YEAR, OPEN_ELECTIVE, optionsFor, PAPER_FIELDS, papersAt, papersText, PART_NAMES, pathNames, pyqPath, semesterCards, streamCards,
} from '../lib/paper-options.js';
import { findUniversities, officialPapers, papersOf, universityAt } from '../lib/universities.js';
import { NotFound } from './NotFound.jsx';

const partOf = (key) => (key === 'mid' ? 'end' : 'mid');

export function Pyq() {
  const { part, university, stream, semester } = useParams();
  if (!Object.hasOwn(PART_NAMES, part)) return <NotFound />;
  if (!university) return <Universities part={part} />;
  // The page of a university has the semesters of every stream, so there is no page for a stream alone.
  if (stream && !semester) return <Navigate to={pyqPath(part, university)} replace />;
  return <Section />;
}

function PartSwitch({ part, linkTo }) {
  const parts = Object.entries(PART_NAMES).map(([key, name]) => ({ key, name, to: linkTo(key), open: key === part }));
  return <Switch label="Mid Semester or End Semester" items={parts} className="shrink-0" />;
}

/** The first page: which university? Everybody can look for it by the name of the college too. */
function Universities({ part }) {
  const { data, error, retry } = useApi('/papers');
  const [words, setWords] = useState('');
  useTitle(`${PART_NAMES[part]} question papers`);
  const { open, waiting } = findUniversities(data?.papers ?? [], part, words);

  function body() {
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data) return <Loading />;
    if (!open.length && !waiting.length) {
      return (
        <Message title={`Nothing found for “${words.trim()}”`} text="Try a shorter name. Many engineering colleges in Odisha are under BPUT">
          <Button onClick={() => setWords('')}>See all universities</Button>
        </Message>
      );
    }
    return <UniversityList part={part} open={open} waiting={waiting} />;
  }

  return (
    <Layout>
      <PageHead title="PYQ" text="Previous year question papers. Choose your university">
        <PartSwitch part={part} linkTo={(key) => pyqPath(key)} />
      </PageHead>
      <PageBody>
        <form role="search" onSubmit={(event) => event.preventDefault()} className="mb-6 max-w-xl lg:mb-8">
          <label htmlFor="find-university" className="sr-only">Find your university or college</label>
          <input id="find-university" type="search" autoComplete="off" maxLength={60} placeholder="Find your university or college" value={words} onChange={(event) => setWords(event.target.value)} className="control h-14 rounded-[14px] px-4 text-lg" />
        </form>
        <p role="status" className="sr-only">{words && `${open.length + waiting.length} found`}</p>
        {body()}
      </PageBody>
    </Layout>
  );
}

/** Inside a university: semester, then branch, then the papers. B.Tech semester 1 and 2, and a stream without branches like BBA, go straight to the papers. */
function Section() {
  const { part, university: slug, stream, semester, branch } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { data, error, retry } = useApi('/papers');

  const university = universityAt(slug, data?.papers ?? []);
  const shortName = university?.short ?? university?.name;
  const all = university ? papersOf(university, data?.papers ?? []) : [];
  const branchNames = data?.branchNames ?? {};
  const inPart = (key) => all.filter((paper) => paper.part === key);
  const papers = inPart(part);
  const otherPart = partOf(part);
  const pathTo = (key, ...steps) => pyqPath(key, slug, ...steps);

  const firstYear = semester === FIRST_YEAR;
  const noBranches = firstYear || (papersAt(all, stream, semester).length > 0 && !branchCards(all, branchNames, stream, semester).length);
  const path = [stream, semester, noBranches ? '' : branch].filter(Boolean);
  const atPapers = Boolean(semester) && (noBranches || Boolean(branch));
  // Names come from every saved paper, so a page can say where it is even when this section has nothing there.
  const names = pathNames(all, branchNames, ...path);
  const known = Boolean(university) && names.length === path.length;
  useTitle([PART_NAMES[part], shortName, ...names].filter(Boolean).join(', '));

  const here = atPapers ? papersAt(papers, ...path) : [];
  const picked = Object.fromEntries(PAPER_FIELDS.map(({ name }) => [name, params.get(name) ?? '']));
  const found = filterPapers(here, picked);
  const choose = (next) => setParams(query(next), { replace: true, preventScrollReset: true });

  function partLink(key) {
    if (!data) return pathTo(key, ...path);
    const there = closestStep(inPart(key), ...path);
    // The same page in the other section also keeps the choices that exist there.
    const same = atPapers && there.length === path.length;
    return pathTo(key, ...there) + (same ? query(clearedChoices(papersAt(inPart(key), ...there), picked)) : '');
  }

  function head() {
    const [streamName, semesterName, branchName] = known ? names : [];
    const back = [
      { to: pyqPath(part), name: 'PYQ' },
      path.length > 0 && { to: pathTo(part), name: shortName },
      path.length > 2 && { to: pathTo(part, stream, semester), name: `${streamName}, ${semesterName}` },
    ].filter((link) => link && (known || link.name === 'PYQ'));
    const partPapers = `${PART_NAMES[part]} question papers`;
    function semesterLine() {
      if (firstYear) return 'same for all branches';
      if (noBranches) return partPapers;
      const electives = branchCards(papers, branchNames, stream, semester).some(({ code }) => code === OPEN_ELECTIVE);
      return `choose your branch${electives ? ' or Open Elective' : ''}`;
    }
    const text = {
      0: `${partPapers}${papers.length ? '. Choose your semester' : ''}`,
      2: `${streamName}, ${semesterLine()}`,
      3: partPapers,
    }[path.length];
    const card = semesterCards(all, stream).find((one) => one.slug === semester);
    const sign = path.length ? card && <SemesterSign card={card} /> : university?.short && <UniversitySign short={university.short} />;
    // Until the names are here the line stays empty.
    const title = path.length && !data && !error ? '\u00a0' : (branchName ?? semesterName ?? (known ? university.name : 'PYQ'));
    return (
      <PageHead title={title} text={known && text} back={back} sign={known && sign}>
        <PartSwitch part={part} linkTo={partLink} />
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
        onPick={(name, value) => (pages[name] ? navigate(pathTo(part, ...pages[name](value))) : choose(clearedChoices(here, { ...picked, [name]: value }, name)))}
        onClear={() => choose({})}
      />
    );
  }

  function nothingHere() {
    const elsewhere = closestStep(inPart(otherPart), ...path);
    const there = university && elsewhere.length === path.length && (inPart(otherPart).length > 0 || Boolean(officialPapers(university, otherPart)));
    return (
      <Message
        title={`No ${PART_NAMES[part]} papers here`}
        text={there ? `There are papers in ${PART_NAMES[otherPart]}` : 'The link may be old or typed wrong'}
      >
        {there && <Button to={pathTo(otherPart, ...elsewhere)}>Open {PART_NAMES[otherPart]}</Button>}
        <Button look={there ? 'line' : 'solid'} to={pyqPath(part)}>See all universities</Button>
      </Message>
    );
  }

  function start() {
    const streams = streamCards(papers).map((card) => ({ ...card, semesters: semesterCards(papers, card.slug) }));
    return (
      <div className="space-y-12 lg:space-y-16">
        {streams.length > 0 && <StreamCards streams={streams} linkTo={(name, card) => pathTo(part, name, card.slug)} />}
        <MoreOfUniversity university={university} part={part} />
      </div>
    );
  }

  function body() {
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data) return path.length ? <Loading /> : <Loading cards={2} className="md:grid-cols-2" />;
    if (university && !path.length && (papers.length || officialPapers(university, part))) return start();
    if (!path.length || !papersAt(papers, ...path).length) return nothingHere();
    if (!atPapers) {
      return <ChoiceCards cards={branchCards(papers, branchNames, stream, semester)} linkTo={(card) => pathTo(part, ...path, card.slug)} />;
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
