import { useParams } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { Button, ListHead, Switch } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';
import { CHECKS, FINDERS, PARTS, STAGES, WARNINGS, WORDS } from '../lib/research.js';
import { NotFound } from './NotFound.jsx';

const TABS = {
  steps: { to: '/research', name: 'Steps', title: 'Research paper', text: 'Start with a conference, then go for a journal', Page: Steps },
  journals: { to: '/research/journals', name: 'Journals', title: 'Find a journal', text: 'Find a journal that fits, then check that it is real', Page: Journals },
  words: { to: '/research/words', name: 'Words', title: 'Research words', text: 'The words you will meet, in simple English', Page: Words },
};

export function Research() {
  const { tab = 'steps' } = useParams();
  if (!Object.hasOwn(TABS, tab)) return <NotFound />;
  return <Section tab={tab} />;
}

function Section({ tab }) {
  const { title, text, Page } = TABS[tab];
  useTitle(title);
  return (
    <Layout>
      <PageHead title="Research paper" text={text}>
        <Switch label="Research pages" items={Object.entries(TABS).map(([key, { to, name }]) => ({ key, to, name, open: key === tab }))} className="shrink-0" />
      </PageHead>
      <PageBody><Page /></PageBody>
    </Layout>
  );
}

const outside = { target: '_blank', rel: 'noreferrer' };

// The blue gets deeper with every stage, as it does with every year on the PYQ page.
const tints = ['bg-tint-1', 'bg-tint-2', 'bg-tint-3', 'bg-tint-4'];

function Step({ number, step: { name, text, link }, tint }) {
  return (
    <li className={`flex min-w-0 gap-3 rounded-2xl p-5 md:flex-col md:gap-2 xl:p-6 ${tint}`}>
      <span className="wide w-10 shrink-0 text-2xl/[26px] font-semibold tabular-nums text-blue-dark md:text-3xl">{number}</span>
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <h3 className="text-lg font-semibold">{name}</h3>
        <p className="mt-1 text-pretty text-ink-2">{text}</p>
        {link && (
          <div className="mt-auto pt-4">
            {link.to ? <Button look="line" to={link.to}>{link.name}</Button> : (
              <Button look="line" href={link.href} {...outside}>
                {link.name}
                <ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" className="-mr-1" />
              </Button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

function Steps() {
  return (
    <>
      <div className="space-y-12 lg:space-y-6">
        {STAGES.map((stage, i) => {
          const before = STAGES.slice(0, i).flatMap(({ steps }) => steps).length;
          return (
            <section key={stage.name} className="grid gap-4 lg:grid-cols-4 lg:gap-6">
              <div className="lg:py-6">
                <h2 className="wide text-2xl font-semibold">{stage.name}</h2>
                <p className="mt-1 text-pretty text-ink-2">{stage.text}</p>
              </div>
              <ol className="grid gap-3 md:grid-cols-3 lg:col-span-3 lg:gap-6">
                {stage.steps.map((step, k) => <Step key={step.name} number={before + k + 1} step={step} tint={tints[i]} />)}
              </ol>
            </section>
          );
        })}
      </div>
      <section className="mt-16 lg:mt-20">
        <ListHead title="What goes in the paper" note="Most papers have these eight parts, in this order" />
        <Meanings items={PARTS} className="gap-x-6 sm:grid-cols-2 lg:grid-cols-4" />
      </section>
    </>
  );
}

function Meanings({ items, className = '' }) {
  return (
    <dl className={`grid ${className}`}>
      {items.map(({ name, text }) => (
        <div key={name} className="border-t border-line py-4">
          <dt className="text-lg font-semibold">{name}</dt>
          <dd className="mt-0.5 text-pretty text-ink-2">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function SiteCards({ sites }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {sites.map(({ name, text, href }) => (
        <li key={name} className="grid">
          <a href={href} {...outside} className="flex min-w-0 flex-col rounded-2xl border border-line bg-white p-5 transition-colors duration-150 hover:border-blue xl:p-6">
            <span className="flex items-start justify-between gap-3">
              <span className="text-lg font-semibold">{name}</span>
              <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0 text-blue-dark" />
            </span>
            <span className="mt-1 text-pretty text-ink-2">{text}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Journals() {
  return (
    <div className="space-y-12 lg:space-y-16">
      <section>
        <ListHead title="Find a journal" note="A finder of one publisher shows only the journals of that publisher, so try two or three" />
        <SiteCards sites={FINDERS} />
      </section>
      <section>
        <ListHead title="Check it before you send your paper" note="Search with the ISSN, the number of the journal. A name can be copied" />
        <SiteCards sites={CHECKS} />
      </section>
      <section className="rounded-3xl bg-mist p-5 sm:p-8">
        <ListHead title="Signs of a fake journal" note="One sign can be chance. If you see two or three, ask your teacher before you pay anything" />
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {WARNINGS.map((warning) => <li key={warning} className="text-pretty border-t border-line-2 py-4">{warning}</li>)}
        </ul>
      </section>
    </div>
  );
}

/** Three lists of seven words. On a laptop they stand side by side and share their lines. */
function Words() {
  return (
    <div className="grid gap-12 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-0">
      {WORDS.map(({ name, words }) => (
        <section key={name} className="lg:row-span-8 lg:grid lg:grid-rows-subgrid">
          <ListHead title={name} />
          <Meanings items={words} className="lg:row-span-7 lg:grid-rows-subgrid" />
        </section>
      ))}
    </div>
  );
}
