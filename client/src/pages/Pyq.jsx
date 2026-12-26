import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ChoiceLabel } from '../components/ChoiceLabel.jsx';
import { CoverTitle, Layout } from '../components/Layout.jsx';
import { PaperList } from '../components/PaperList.jsx';
import { BranchCards, StreamCards } from '../components/PyqCards.jsx';
import { Button, LoadError, LoadingLines, Message } from '../components/ui.jsx';
import { query } from '../lib/api.js';
import { useApi, useTitle } from '../lib/hooks.js';
import { readLastBranch, saveLastBranch } from '../lib/last-branch.js';
import {
  branchCards, branchPapers, clearedChoices, closestStep, filterPapers, FIRST_YEAR, optionsFor, PAPER_FIELDS, PART_NAMES, pyqPath, semesterText, streamCards,
} from '../lib/paper-options.js';
import { NotFound } from './NotFound.jsx';

/** Divider tabs of a practical file: the open one is one piece with the sheet, the other sits behind it. */
function Tabs({ part, linkTo, counts }) {
  return (
    <nav aria-label="Mid Semester or End Semester" className="relative z-[1] flex items-end gap-1 px-4 sm:px-6">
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

function LastBranch({ to, children }) {
  return (
    <Link to={to} className="label-paper block">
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

function Section() {
  const { part, stream, branch } = useParams();
  const [params, setParams] = useSearchParams();
  const { data, error, retry } = useApi('/papers');
  const [last] = useState(readLastBranch);

  const all = data?.papers ?? [];
  const branchNames = data?.branchNames ?? {};
  const inPart = (key) => all.filter((paper) => paper.part === key);
  const papers = inPart(part);
  const otherPart = part === 'mid' ? 'end' : 'mid';

  // Names come from every saved paper, so a page can say where it is even when this section has nothing there.
  const streamName = stream && streamCards(all).find((card) => card.slug === stream)?.name;
  const branchName = branch && branchCards(all, branchNames, stream).find((card) => card.slug === branch)?.name;
  const place = [PART_NAMES[part], streamName, branchName].filter(Boolean).join(', ');
  useTitle(place);

  const firstYear = branch === FIRST_YEAR;
  const fields = firstYear ? PAPER_FIELDS.filter(({ name }) => name !== 'semester') : PAPER_FIELDS;
  const here = branch ? branchPapers(papers, stream, branch) : [];
  const picked = Object.fromEntries(fields.map(({ name }) => [name, params.get(name) ?? '']));
  const choose = (next) => setParams(query(next), { replace: true, preventScrollReset: true });

  useEffect(() => {
    if (here.length) saveLastBranch(stream, branch);
  }, [here.length, stream, branch]);

  function tabLink(key) {
    if (!data) return pyqPath(key, stream, branch);
    const [toStream, toBranch] = closestStep(inPart(key), stream, branch);
    // The same branch also keeps the choices that exist there.
    const choices = toBranch ? query(clearedChoices(branchPapers(inPart(key), toStream, toBranch), picked)) : '';
    return pyqPath(key, toStream, toBranch) + choices;
  }

  function shortcut() {
    if (!data || !last) return null;
    const lastPart = [part, otherPart].find((key) => branchPapers(inPart(key), last.stream, last.branch).length);
    if (!lastPart) return null;
    const cards = [streamCards(all).find((card) => card.slug === last.stream), branchCards(all, branchNames, last.stream).find((card) => card.slug === last.branch)];
    return (
      <LastBranch to={pyqPath(lastPart, last.stream, last.branch)}>
        {[lastPart !== part && PART_NAMES[lastPart], ...cards.map((card) => card.name)].filter(Boolean).join(', ')}
      </LastBranch>
    );
  }

  function cover() {
    if (!stream) {
      return (
        <>
          <CoverTitle>PYQ</CoverTitle>
          {shortcut()}
        </>
      );
    }
    if (!branch) {
      return (
        <>
          <BackLink to={pyqPath(part)}>All streams</BackLink>
          <CoverTitle>{streamName ?? 'PYQ'}</CoverTitle>
        </>
      );
    }
    return (
      <>
        <BackLink to={pyqPath(part, stream)}>{streamName ? `All ${streamName} branches` : 'All branches'}</BackLink>
        <CoverTitle>{branchName ?? 'PYQ'}</CoverTitle>
        {(!data || here.length > 0) && (
          <ChoiceLabel
            title="Find papers"
            fields={fields.map((field) => ({
              ...field,
              options: optionsFor(here, picked, field.name).map((value) => ({ value, label: field.name === 'semester' ? semesterText(value) : value })),
            }))}
            picked={picked}
            disabled={!data}
            onPick={(name, value) => choose(clearedChoices(here, { ...picked, [name]: value }, name))}
            onClear={() => choose({})}
          />
        )}
      </>
    );
  }

  function nothingHere() {
    const [otherStream, otherBranch] = closestStep(inPart(otherPart), stream, branch);
    const elsewhere = branch ? otherBranch : otherStream;
    return (
      <Message
        title={`No ${PART_NAMES[part]} papers here`}
        text={elsewhere ? `There are papers in ${PART_NAMES[otherPart]}` : 'The link may be old or typed wrong'}
      >
        {elsewhere && <Button to={pyqPath(otherPart, otherStream, otherBranch)}>Open {PART_NAMES[otherPart]}</Button>}
        <Button look={elsewhere ? 'line' : 'solid'} to={pyqPath(part)}>See all streams</Button>
      </Message>
    );
  }

  function sheet() {
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data) return <LoadingLines />;
    if (!papers.length && !stream) {
      return <Message title={`No ${PART_NAMES[part]} papers yet`} text="They show up here as soon as the admin adds them" />;
    }

    const where = (text, note) => (
      <div className="mb-6">
        <h2 className="break-words text-[20px] font-medium leading-7">{place}</h2>
        <p role="status" className="tabular-nums text-ink-2">{text}</p>
        {note && <p className="mt-2 text-ink-2">{note}</p>}
      </div>
    );

    if (!stream) {
      return (
        <>
          {where('Choose your stream')}
          <StreamCards cards={streamCards(papers)} linkTo={(card) => pyqPath(part, card.slug)} />
        </>
      );
    }
    if (!branch) {
      const cards = branchCards(papers, branchNames, stream);
      if (!cards.length) return nothingHere();
      return (
        <>
          {where(cards.every((card) => card.slug === FIRST_YEAR) ? 'Papers of semester 3 and above are not here yet' : 'Choose your branch')}
          <BranchCards cards={cards} linkTo={(card) => pyqPath(part, stream, card.slug)} />
        </>
      );
    }
    if (!here.length) return nothingHere();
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
        {where(
          found.length === 1 ? '1 paper' : `${found.length} papers`,
          firstYear && 'Papers of semester 1 and 2 are together here',
        )}
        <PaperList papers={found} branchNames={branchNames} heading="h3" />
      </>
    );
  }

  return (
    <Layout wide cover={cover()}>
      <div className="-mx-4 sm:mx-0">
        <Tabs part={part} counts={data && { mid: inPart('mid').length, end: inPart('end').length }} linkTo={tabLink} />
        <div className="border-y border-ink bg-white px-4 pb-10 pt-6 sm:rounded-lg sm:border-x sm:px-6">{sheet()}</div>
      </div>
    </Layout>
  );
}
