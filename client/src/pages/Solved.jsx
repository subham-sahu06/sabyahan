import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Answer } from '../components/Answer.jsx';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { LoadError, Loading } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';
import { pyqPath, slugOf } from '../lib/paper-options.js';
import { groupsOf, marksOf, papersWithIt } from '../lib/solved-text.js';
import { solvedPath, useSolved } from '../lib/solved.js';
import { NotFound } from './NotFound.jsx';

/** One small bar for each paper, filled for every paper that had this topic. */
function Meter({ papers, of }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 gap-1">
      {Array.from({ length: of }, (_, i) => <span key={i} className={`h-2 w-5 rounded-sm ${i < papers ? 'bg-beam' : 'bg-line-2'}`} />)}
    </span>
  );
}

/** Every topic, the one that came most often first. On a laptop the open one is marked and stays in view. */
function Topics({ sheet, open, linkTo }) {
  const pane = useRef(null);
  useEffect(() => {
    const row = pane.current.querySelector('[aria-current]');
    if (row) pane.current.scrollTo({ top: row.offsetTop - pane.current.clientHeight / 3 });
  }, [open]);
  return (
    <nav ref={pane} aria-label="Topics" className="card rounded-2xl p-3 lg:max-h-[calc(100dvh-7.5rem)] lg:overflow-y-auto">
      {groupsOf(sheet.topics).map(({ papers, topics }) => (
        <section key={papers} className="not-first:mt-3 not-first:border-t not-first:border-line not-first:pt-3">
          <h2 className="flex h-11 items-center justify-between gap-4 px-3 font-semibold">
            {papersWithIt(papers, sheet.papers.length)}
            <Meter papers={papers} of={sheet.papers.length} />
          </h2>
          <ol>
            {topics.map((topic) => (
              <li key={topic.slug}>
                <Link
                  to={linkTo(topic)}
                  aria-current={topic === open ? 'true' : undefined}
                  className="group flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 transition-colors duration-150 hover:bg-card/60 lg:aria-current:bg-beam lg:aria-current:text-deep"
                >
                  <span className="w-7 shrink-0 self-start pt-px font-semibold tabular-nums text-glow lg:group-aria-current:text-deep">{topic.rank}</span>
                  <span className="min-w-0 grow">
                    <span className="block font-medium">{topic.title}</span>
                    <span className="block text-sm text-ink-2 lg:group-aria-current:text-deep">{marksOf(topic)}</span>
                  </span>
                  <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 lg:hidden" />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </nav>
  );
}

/** In which papers the question came, and on a click the words that were printed there. */
function AskedIn({ asked }) {
  const papers = [...new Set(asked.map(({ paper }) => paper))];
  return (
    <details className="group mt-2">
      <summary className="-my-1 flex w-fit list-none items-center gap-1.5 rounded-md py-2 text-glow [&::-webkit-details-marker]:hidden">
        <span>
          Asked in{' '}
          {new Intl.ListFormat('en-GB').formatToParts(papers).map(({ type, value }, i) => (type === 'element' ? <span key={i} className="whitespace-nowrap">{value}</span> : value))}
        </span>
        <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 transition-transform duration-150 group-open:rotate-180" />
      </summary>
      <ul className="mt-2 max-w-[46rem] divide-y divide-line border-y border-line">
        {asked.map(({ paper, number, marks, words }) => (
          <li key={paper + number} className="py-3">
            <p className="text-sm text-ink-2">{paper}, question {number}, {marks} marks</p>
            <p className="mt-0.5">{words}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Questions({ questions }) {
  return questions.map(({ title, asked, blocks }) => (
    <section key={title} className="card rounded-2xl p-5 sm:p-8 lg:p-10">
      <h3 className="max-w-[46rem] text-xl font-semibold lg:text-2xl">{title}</h3>
      <AskedIn asked={asked} />
      <div className="mt-5"><Answer blocks={blocks} /></div>
    </section>
  ));
}

function NextTopic({ topic, to }) {
  return (
    <Link to={to} className="card flex items-center justify-between gap-6 rounded-2xl p-5 sm:px-8 lg:px-10">
      <span className="min-w-0">
        <span className="block text-sm text-ink-2">Next topic</span>
        <span className="block text-xl font-semibold">{topic.title}</span>
      </span>
      <ChevronRight size={24} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
    </Link>
  );
}

/**
 * The questions of old papers with their answers. A laptop has the list of topics on the left and the open topic next to it.
 * A phone has the list first, and every topic is a page of its own.
 */
export default function Solved() {
  const { university, subject, topic: slug } = useParams();
  const { sheet, error, missing } = useSolved(university, subject);
  const open = sheet && (slug ? sheet.topics.find((topic) => topic.slug === slug) : sheet.topics[0]);
  useTitle(sheet && [slug && open?.title, sheet.subject, 'most asked questions'].filter(Boolean).join(', '));

  if (missing || (sheet && !open)) return <NotFound />;
  if (!sheet) {
    return (
      <Layout>
        <PageHead title={'\u00a0'} />
        <PageBody>{error ? <LoadError error={error} retry={() => window.location.reload()} /> : <Loading cards={3} className="" />}</PageBody>
      </Layout>
    );
  }

  const here = solvedPath(university, subject);
  const linkTo = (topic) => solvedPath(university, subject, topic.slug);
  const next = sheet.topics[open.rank];
  const often = papersWithIt(open.papers, sheet.papers.length);
  const semester = { to: pyqPath('end', university, slugOf(sheet.stream), `sem-${sheet.semester}`), name: `${sheet.stream}, Semester ${sheet.semester}` };
  const note = !sheet.checked && <p data-quiet className="text-ink-2">These answers are not checked by a teacher yet</p>;
  return (
    <Layout>
      <div className={slug ? 'max-lg:hidden' : undefined}>
        <PageHead title={sheet.subject} back={[{ to: pyqPath('end'), name: 'PYQ' }, semester]} text="Questions of the End Semester papers with answers, most asked first">
          {note}
        </PageHead>
      </div>
      {slug && (
        <div className="lg:hidden">
          <PageHead title={open.title} back={[{ to: here, name: sheet.subject }]} text={`${often}, ${marksOf(open)}`}>{note}</PageHead>
        </div>
      )}
      <PageBody>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[24rem_minmax(0,1fr)]">
          <div className={`lg:sticky lg:top-24 ${slug ? 'max-lg:hidden' : ''}`}><Topics sheet={sheet} open={open} linkTo={linkTo} /></div>
          <article className={`space-y-4 lg:space-y-6 ${slug ? '' : 'max-lg:hidden'}`}>
            <div className="max-lg:hidden">
              <h2 className="text-3xl font-semibold">{open.title}</h2>
              <p className="mt-2 flex items-center gap-3 text-ink-2"><Meter papers={open.papers} of={sheet.papers.length} />{often}, {marksOf(open)}</p>
            </div>
            <Questions questions={open.questions} />
            {next && <NextTopic topic={next} to={linkTo(next)} />}
          </article>
        </div>
      </PageBody>
    </Layout>
  );
}
