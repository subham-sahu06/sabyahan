import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { LastOpened } from '../components/LastOpened.jsx';
import { Dot, Layout } from '../components/Layout.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { useApi, useTitle } from '../lib/hooks.js';
import { PART_NAMES, papersText } from '../lib/paper-options.js';
import { sections } from '../lib/sections.js';

function Door({ to, name, note }) {
  return (
    <Link to={to} className="flex min-h-16 items-center gap-3 rounded-xl bg-white px-4 text-ink transition-colors duration-150 hover:bg-tint-1">
      <span className="flex-1 text-lg font-medium">{name}</span>
      {note && <span className="text-sm tabular-nums text-ink-2">{note}</span>}
      <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-2" />
    </Link>
  );
}

function BigTile({ title, text, className, textColor, children }) {
  return (
    <section className={`flex flex-col rounded-3xl p-3 lg:min-h-96 ${className}`}>
      <div className="px-3 pb-8 pt-3">
        <h2 className="wide text-3xl font-semibold lg:text-[44px] lg:leading-[52px]">{title}</h2>
        <p className={`mt-1 ${textColor}`}>{text}</p>
      </div>
      <div className="mt-auto grid gap-2">{children}</div>
    </section>
  );
}

export function Home() {
  useTitle('');
  const { data } = useApi('/papers');

  return (
    <Layout>
      <div className="wrap grid gap-x-6 gap-y-10 pb-16 pt-8 sm:pt-12 lg:min-h-[calc(100dvh-72px)] lg:grid-cols-12 lg:content-center lg:py-12">
        <div className="lg:col-span-5 lg:flex lg:flex-col lg:pr-8">
          <h1 className="wide text-[36px] font-semibold leading-[44px] tracking-[-0.02em] text-blue-soft lg:text-[clamp(40px,3.9vw,58px)] lg:leading-[1.2]">
            <span className="block">Notes kahan?</span>
            <span className="block">PYQ kahan?</span>
            <span className="block">Faculty kahan?</span>
            <span className="block text-ink">Sab yahan<Dot className="ml-[0.1em] size-[0.2em]" /></span>
          </h1>
          <p className="mb-6 mt-4 max-w-md text-lg text-ink-2 lg:mt-6">Question papers and notes for your semester and branch, without any login</p>
          <div className="lg:mt-auto">
            <SearchBox />
            <LastOpened data={data} className="mt-3" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-6 lg:col-span-7 lg:gap-6">
          <BigTile title="PYQ" text="Previous year question papers" textColor="text-tint-2" className="bg-blue text-white sm:col-span-3">
            {Object.entries(PART_NAMES).map(([part, name]) => (
              <Door key={part} to={`/pyq/${part}`} name={name} note={data && papersText(data.papers.filter((paper) => paper.part === part).length)} />
            ))}
          </BigTile>
          <BigTile title="Notes" text="Shared by students, checked by the admin" textColor="text-ink-2" className="bg-tint-2 sm:col-span-3">
            <Door to="/notes" name="Read notes" />
            <Door to="/notes/upload" name="Upload your notes" />
          </BigTile>
          {sections.filter((section) => !section.ready).map((section) => (
            <Link key={section.to} to={section.to} className="flex flex-col rounded-3xl border border-line p-5 transition-colors duration-150 hover:border-edge sm:col-span-2 lg:min-h-40 lg:p-6">
              <span className="text-xl font-semibold">{section.name}</span>
              <span className="mt-1 text-balance text-ink-2">{section.text}</span>
              <span className="mt-auto pt-3 text-sm text-ink-3">Coming soon</span>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
