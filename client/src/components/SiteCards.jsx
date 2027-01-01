import { ArrowUpRight } from 'lucide-react';
import { fullGrid, placeOf } from './SubjectGrid.jsx';
import { outside } from './ui.jsx';

/** Cards that open a page on another website, four in a row. With `fill` any number of them fills the whole width. sites: [{ name, text, href }] */
export function SiteCards({ sites, fill = false }) {
  return (
    <ul className={fill ? fullGrid : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6'}>
      {sites.map(({ name, text, href }, i) => (
        <li key={name} className={`grid ${fill ? placeOf(i, sites.length) : ''}`}>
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
