import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Layout } from '../components/Layout.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { Button } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';
import { sections } from '../lib/sections.js';

export function Home() {
  useTitle('');
  return (
    <Layout
      home
      cover={
        <div className="flex flex-1 flex-col gap-6 pt-1 lg:justify-center lg:gap-12 lg:pb-16">
          <h1 className="wide text-[32px] font-medium leading-[38px] tracking-[-0.01em] text-on-cover lg:text-[clamp(44px,4.4vw,64px)] lg:leading-[1.1] lg:tracking-[-0.02em]">
            <span className="block">Notes kahan?</span>
            <span className="block">PYQ kahan?</span>
            <span className="block">Faculty kahan?</span>
            <span className="block text-white">Sab yahan.</span>
          </h1>
          <SearchBox />
        </div>
      }
    >
      <nav aria-label="Pages">
        <ul className="lg:border-t lg:border-ink">
          {sections.map((section) => (
            <li key={section.to} className="border-b border-line">
              <Link to={section.to} className="group flex min-h-[72px] items-center gap-4 py-3 lg:min-h-28">
                <span className="min-w-0 flex-1">
                  <span className="wide block text-[22px] font-medium leading-7 lg:text-[28px] lg:leading-9">{section.name}</span>
                  <span className="block text-[15px] leading-5 text-ink-2 lg:text-base lg:leading-6">{section.text}</span>
                </span>
                {section.ready ? (
                  <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
                ) : (
                  <span className="shrink-0 text-sm text-ink-3">Coming soon</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-ink-2">Have good notes? Share them with your juniors</p>
        <Button look="line" to="/notes/upload">Upload your notes</Button>
      </div>
    </Layout>
  );
}
