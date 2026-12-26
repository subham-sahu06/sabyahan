import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Menu, X } from 'lucide-react';
import { sections } from '../lib/sections.js';

function Spine() {
  return (
    <div aria-hidden="true" className="absolute inset-y-0 left-0 w-4 bg-tape lg:w-10">
      <svg className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:block" width="16" height="200" viewBox="0 0 16 200" fill="none">
        <path d="M6.5 8v184M9.5 8v184" stroke="#e9edeb" strokeWidth="2" />
        <circle cx="8" cy="8" r="6" fill="#111916" stroke="#8d9a94" strokeWidth="2.5" />
        <circle cx="8" cy="192" r="6" fill="#111916" stroke="#8d9a94" strokeWidth="2.5" />
      </svg>
    </div>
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
        <nav id="phone-menu" aria-label="Pages" className="settle mb-6 border-t border-cover-2 lg:hidden">
          {sections.map((section) => (
            <NavLink
              key={section.to}
              to={section.to}
              onClick={() => setOpen(false)}
              className="flex h-12 items-center justify-between border-b border-cover-2 text-on-cover aria-[current=page]:text-white"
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
    <nav aria-label="Pages" className="hidden h-16 items-center gap-8 border-b border-line px-12 lg:flex">
      {sections.map((section) => (
        <NavLink
          key={section.to}
          to={section.to}
          className="flex h-16 items-center border-b-2 border-transparent text-[15px] text-ink-2 transition-colors duration-150 hover:text-ink aria-[current=page]:border-ink aria-[current=page]:font-medium aria-[current=page]:text-ink"
        >
          {section.name}
        </NavLink>
      ))}
    </nav>
  );
}

/**
 * An open lab file: the green cover on one side, the sheets on the other. On a phone the cover sits on top.
 * `wide` is for lists: the sheet grows to 1100px, plus the space on its sides.
 */
export function Layout({ cover, children, home = false, wide = false }) {
  return (
    <div className={`lg:grid lg:min-h-dvh ${home ? 'lg:grid-cols-[minmax(480px,1fr)_minmax(0,1fr)]' : 'lg:grid-cols-[440px_minmax(0,1fr)]'}`}>
      <a href="#content" className="sr-only z-10 rounded bg-white px-4 py-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <div className="on-cover relative bg-cover pl-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:pl-10">
        <Spine />
        <div className={`mx-auto flex max-w-2xl flex-col px-4 pb-6 sm:px-6 lg:min-h-full lg:pb-10 ${home ? 'lg:px-12' : 'lg:px-8'}`}>
          <TopBar />
          {cover}
        </div>
      </div>
      <div className="min-w-0">
        {!home && <SideNav />}
        <main id="content" tabIndex={-1} className={`mx-auto max-w-2xl px-4 pb-16 pt-6 outline-none sm:px-6 lg:mx-0 lg:px-12 ${wide ? 'lg:max-w-[1196px]' : 'lg:max-w-4xl'} ${home ? 'lg:flex lg:min-h-dvh lg:max-w-none! lg:flex-col lg:justify-center lg:py-12' : 'lg:pt-10'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

export function CoverTitle({ children, text }) {
  return (
    <div className="mb-5 mt-1 lg:mb-8 lg:mt-8">
      <h1 className="wide text-[28px] font-medium leading-9 lg:text-[36px] lg:leading-[44px]">{children}</h1>
      {text && <p className="mt-2 text-on-cover">{text}</p>}
    </div>
  );
}
