import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { LastOpened } from '../components/LastOpened.jsx';
import { Dot, Layout } from '../components/Layout.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { useApi, useTitle } from '../lib/hooks.js';
import { papersText } from '../lib/paper-options.js';
import { sections, TAGLINE } from '../lib/sections.js';

function Row({ to, name, note }) {
  return (
    <Link to={to} className="flex min-h-16 items-center gap-3 rounded-xl bg-white px-4 text-ink transition-colors duration-150 hover:bg-tint-1">
      <span className="flex-1 text-lg font-medium">{name}</span>
      {note && <span className="shrink-0 text-sm tabular-nums text-ink-2">{note}</span>}
      <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-2" />
    </Link>
  );
}

/** All five are of one kind. PYQ is the blue one, because students come for it first. */
function SectionCard({ section, papers, className = '' }) {
  const first = section.to === '/pyq';
  const noteOf = ({ part }) => {
    if (!section.ready) return 'Coming soon';
    return part && papers && papersText(papers.filter((paper) => paper.part === part).length);
  };
  return (
    <section className={`flex flex-col rounded-3xl p-3 ${first ? 'bg-blue text-white' : 'bg-tint-2'} ${className}`}>
      <div className="px-3 pb-8 pt-3">
        <h2 className="wide text-[32px] font-semibold leading-10 xl:text-[40px] xl:leading-12">{section.name}</h2>
        <p className={`mt-1 ${first ? 'text-tint-2' : 'text-ink-2'}`}>{section.text}</p>
      </div>
      <div className="mt-auto grid gap-2">
        {section.rows.map((row) => <Row key={row.name} to={row.to} name={row.name} note={noteOf(row)} />)}
      </div>
    </section>
  );
}

export function Home() {
  useTitle('');
  const { data } = useApi('/papers');

  return (
    <Layout>
      <div className="lg:flex lg:min-h-[calc(100dvh-72px)] lg:items-center">
        <div className="wrap grid gap-4 pb-16 pt-8 sm:grid-cols-2 sm:pt-12 lg:min-h-[min(calc(100dvh-72px),920px)] lg:auto-rows-fr lg:grid-cols-3 lg:gap-6 lg:py-12">
          <div className="mb-6 sm:col-span-2 lg:col-span-1 lg:mb-0 lg:flex lg:flex-col">
            <h1 className="wide text-[36px] font-semibold leading-[44px] tracking-[-0.02em] xl:text-[48px] xl:leading-[56px]">
              {TAGLINE}<Dot className="ml-[0.1em] size-[0.2em]" />
            </h1>
            <p className="mb-6 mt-4 max-w-md text-lg text-ink-2">Question papers and notes for your semester and branch, without any login</p>
            <div className="lg:mt-auto">
              <SearchBox />
              <LastOpened data={data} className="mt-3" />
            </div>
          </div>
          {sections.map((section) => <SectionCard key={section.to} section={section} papers={data?.papers} className="sm:max-lg:last:col-span-2" />)}
        </div>
      </div>
    </Layout>
  );
}
