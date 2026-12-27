import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Menu, X } from 'lucide-react';
import { sections } from '../lib/sections.js';

/** The black taped back of a file, laced through two eyelets. A small file on a sheet has a small one. */
export function Spine({ small = false }) {
  return (
    <span aria-hidden="true" className={`absolute inset-y-0 left-0 bg-tape ${small ? 'w-4 @min-[250px]:w-5' : 'w-4 lg:w-10'}`}>
      <svg
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${small ? '' : 'hidden lg:block'}`}
        width={small ? 7 : 16}
        height={small ? 88 : 200}
        viewBox="0 0 16 200"
        fill="none"
      >
        <path d="M6.5 8v184M9.5 8v184" stroke="var(--color-raised)" strokeWidth="2" />
        <circle cx="8" cy="8" r="6" fill="var(--color-tape)" stroke="var(--color-eyelet)" strokeWidth="2.5" />
        <circle cx="8" cy="192" r="6" fill="var(--color-tape)" stroke="var(--color-eyelet)" strokeWidth="2.5" />
      </svg>
    </span>
  );
}

function TopBar() {
  const [open, setOpen] = useState(false);
  return (
    <header>
      <div className="flex h-16 items-center justify-between">
        <Link to="/" className="wide -mx-2 rounded px-2 py-2 text-[18px] font-semibold leading-6">
          SabYahan
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="phone-menu"
          onClick={() => setOpen(!open)}
          className="-mr-3 flex h-11 items-center gap-2 rounded px-3 font-medium lg:hidden"
        >
          {open ? <X size={18} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={18} strokeWidth={1.5} aria-hidden="true" />}
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <nav id="phone-menu" aria-label="Pages" className="settle mb-6 border-t border-on-cover/35 lg:hidden">
          {sections.map((section) => (
            <NavLink
              key={section.to}
              to={section.to}
              onClick={() => setOpen(false)}
              className="flex h-12 items-center justify-between border-b border-on-cover/35 text-on-cover aria-[current=page]:text-white"
            >
              <span className="font-medium text-white">{section.name}</span>
              {!section.ready && <span className="text-sm">Coming soon</span>}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}

function SideNav() {
  return (
    <nav aria-label="Pages" className="hidden h-16 items-center gap-8 border-b border-line px-8 lg:flex xl:px-12">
      {sections.map((section) => (
        <NavLink
          key={section.to}
          to={section.to}
          className="flex h-16 items-center border-b-2 border-transparent text-ink-2 transition-colors duration-150 hover:text-ink aria-[current=page]:border-ink aria-[current=page]:font-medium aria-[current=page]:text-ink"
        >
          {section.name}
        </NavLink>
      ))}
    </nav>
  );
}

/** An open lab file: the cloth cover on one side, the sheets on the other. On a phone the cover sits on top. `year` picks the cloth. */
export function Layout({ cover, children, year, home = false }) {
  return (
    <div data-year={year} className={`lg:grid lg:min-h-dvh ${home ? 'lg:grid-cols-[minmax(480px,1fr)_minmax(0,1fr)]' : 'lg:grid-cols-[clamp(352px,23vw,440px)_minmax(0,1fr)]'}`}>
      <a href="#content" className="sr-only z-10 rounded bg-white px-4 py-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <div className="on-cover cloth relative pl-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:pl-10">
        <Spine />
        <div className={`mx-auto flex max-w-2xl flex-col px-4 pb-6 sm:px-6 lg:min-h-full lg:pb-10 ${home ? 'lg:px-12' : 'lg:px-6 xl:px-8'}`}>
          <TopBar />
          {cover}
        </div>
      </div>
      <div className="min-w-0">
        {!home && <SideNav />}
        <main id="content" tabIndex={-1} className={`mx-auto max-w-2xl px-4 pb-16 pt-6 outline-none sm:px-6 lg:mx-0 ${home ? 'lg:max-w-none lg:p-0' : 'lg:max-w-[1840px] lg:px-8 lg:pt-10 xl:px-12'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

export function CoverTitle({ children, text }) {
  return (
    <div className="mb-5 mt-1 lg:mb-8 lg:mt-8">
      <h1 className="wide break-words text-[28px] font-medium leading-[1.25] lg:text-[clamp(28px,1.9vw,36px)]">{children}</h1>
      {text && <p className="mt-2 text-on-cover">{text}</p>}
    </div>
  );
}
