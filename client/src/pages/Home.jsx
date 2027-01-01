import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { Layout } from '../components/Layout.jsx';
import { Threads } from '../components/Logo.jsx';
import { Opening } from '../components/Opening.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { useApi, useTitle } from '../lib/hooks.js';
import { papersText } from '../lib/paper-options.js';
import { sections } from '../lib/sections.js';

function Row({ to, name, note }) {
  return (
    <Link to={to} className="group flex min-h-14 items-center gap-3 rounded-xl bg-card/60 px-4 transition-colors duration-150 hover:bg-beam hover:text-deep">
      <span className="flex-1 text-lg font-medium">{name}</span>
      {note && <span className="shrink-0 text-sm tabular-nums text-ink-2 transition-colors duration-150 group-hover:text-deep">{note}</span>}
      <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-2 transition-colors duration-150 group-hover:text-deep" />
    </Link>
  );
}

/** All six look the same, so no section stands out from the others. */
function SectionCard({ section, papers }) {
  const noteOf = ({ part }) => {
    if (!section.ready) return 'Coming soon';
    return part && papers && papersText(papers.filter((paper) => paper.part === part).length);
  };
  return (
    <section className="card glass flex flex-col rounded-3xl p-3">
      <div className="px-3 pb-6 pt-3">
        <h2 className="wide text-[30px] font-semibold leading-9 tracking-[-0.01em] xl:text-[34px] xl:leading-10">{section.name}</h2>
        <p className="mt-1 text-ink-2">{section.text}</p>
      </div>
      <div className="mt-auto grid gap-2">
        {section.rows.map((row) => <Row key={row.name} to={row.to} name={row.name} note={noteOf(row)} />)}
      </div>
    </section>
  );
}

/** The light of the page ends here, in one wide pane of the same glass. It opens out of the sign of the site while the page is scrolled. */
function ShareNotes() {
  return (
    <section className="open-up card grid overflow-hidden rounded-[28px] lg:grid-cols-[1fr_auto] lg:items-end">
      <Threads className="open-up-sign pointer-events-none absolute left-1/2 top-1/2 size-24 -translate-1/2" />
      <div className="open-up-words p-7 sm:p-10 lg:p-14">
        <h2 className="wide text-[34px] font-semibold leading-[40px] tracking-[-0.015em] lg:text-[56px] lg:leading-[62px]">Share your notes</h2>
        <p className="mt-3 max-w-xl text-lg">The admin checks every PDF first. After that it goes live in Notes with your name on it.</p>
        <Link to="/notes/upload" className="mt-7 inline-flex h-13 items-center rounded-full gloss bg-beam px-7 text-lg font-medium text-deep transition-[background-color,scale] duration-150 hover:bg-beam-2 active:scale-[0.98]">Upload notes</Link>
      </div>
      <Threads strokeWidth="2" className="open-up-words -mb-6 -mr-4 hidden size-80 text-glow/25 lg:block" />
    </section>
  );
}

export function Home() {
  useTitle('');
  const { data } = useApi('/papers');

  return (
    <Layout>
      <Opening />
      <div className="wrap pb-16 pt-16 sm:pt-20 lg:pb-28 lg:pt-20">
        <div data-quiet className="w-fit max-w-full">
          <h1 className="wide text-[40px] font-semibold leading-[46px] tracking-[-0.025em] sm:text-[52px] sm:leading-[58px] xl:text-[72px] xl:leading-[78px]">
            <span className="sm:block">From your first semester</span> <span className="sm:block">to your first job</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-ink-2 xl:text-xl">Question papers and notes for your semester and branch, without any login</p>
          <div className="mt-8 max-w-xl"><SearchBox /></div>
        </div>
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-6">
          {sections.map((section) => <SectionCard key={section.to} section={section} papers={data?.papers} />)}
        </div>
        <div className="mt-16 lg:mt-28"><ShareNotes /></div>
      </div>
    </Layout>
  );
}
