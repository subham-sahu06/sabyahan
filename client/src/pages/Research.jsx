import { useParams } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { Stages } from '../components/Steps.jsx';
import { ListHead, outside, Switch } from '../components/ui.jsx';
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

function Steps() {
  return (
    <>
      <Stages stages={STAGES} />
      <section className="mt-12 card rounded-3xl p-5 sm:p-8 lg:mt-16">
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
          <a href={href} {...outside} className="flex min-w-0 flex-col card rounded-2xl p-5 transition-colors duration-150 hover:border-glow xl:p-6">
            <span className="flex items-start justify-between gap-3">
              <span className="text-lg font-semibold">{name}</span>
              <ArrowUpRight size={20} strokeWidth={1.5} aria-hidden="true" className="mt-0.5 shrink-0 text-glow" />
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
      <section className="card rounded-3xl p-5 sm:p-8">
        <ListHead title="Signs of a fake journal" note="One sign can be chance. If you see two or three, ask your teacher before you pay anything" />
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {WARNINGS.map((warning) => <li key={warning} className="text-pretty border-t border-line py-4">{warning}</li>)}
        </ul>
      </section>
    </div>
  );
}

/** Three lists of seven words. On a laptop they stand side by side and share their lines. */
function Words() {
  return (
    <div className="grid gap-4 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-0">
      {WORDS.map(({ name, words }) => (
        <section key={name} className="card rounded-3xl p-5 lg:row-span-8 lg:grid lg:grid-rows-subgrid lg:p-6">
          <ListHead title={name} />
          <Meanings items={words} className="lg:row-span-7 lg:grid-rows-subgrid" />
        </section>
      ))}
    </div>
  );
}
