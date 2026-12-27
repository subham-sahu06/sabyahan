import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ChevronRight, Menu, Search, X } from 'lucide-react';
import { sections } from '../lib/sections.js';
import { SearchBox } from './SearchBox.jsx';
import { Button } from './ui.jsx';

/** "You are here", like the dot on a map. It ends the name of the site and marks the open page. */
export function Dot({ className = 'size-2' }) {
  return <span aria-hidden="true" className={`inline-block shrink-0 rounded-full bg-blue ${className}`} />;
}

function Logo() {
  return (
    <Link to="/" className="wide -mx-2 flex items-baseline gap-1 rounded-lg px-2 py-2 text-xl font-semibold">
      SabYahan
      <Dot />
    </Link>
  );
}

const iconButton = 'flex size-11 items-center justify-center rounded-[10px] text-ink';

function TopBar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const forAdmin = pathname.startsWith('/admin');
  // Home and the search page have a big search box of their own.
  const search = !forAdmin && !['/', '/search'].includes(pathname);
  const upload = !forAdmin && pathname !== '/notes/upload';
  return (
    <header className="border-b border-line bg-white lg:sticky lg:top-0 lg:z-20">
      <div className="wrap flex h-16 items-center lg:h-18">
        <Logo />
        <nav aria-label="Pages" className="ml-8 hidden h-full lg:flex xl:ml-12">
          {sections.map((section) => (
            <NavLink key={section.to} to={section.to} className="group relative flex items-center px-4 font-medium text-ink-2 transition-colors duration-150 hover:text-ink aria-[current=page]:text-ink">
              {section.name}
              <Dot className="absolute bottom-3 left-1/2 size-1.5 -translate-x-1/2 opacity-0 group-aria-[current=page]:opacity-100" />
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-3 lg:flex">
          {search && <div className="w-60 xl:w-72"><SearchBox small /></div>}
          {upload && <Button look="line" to="/notes/upload">Upload notes</Button>}
        </div>
        <div className="-mr-3 ml-auto flex lg:hidden">
          <Link to="/search" aria-label="Search" className={iconButton}>
            <Search size={20} strokeWidth={1.5} aria-hidden="true" />
          </Link>
          <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="phone-menu" onClick={() => setOpen(!open)} className={iconButton}>
            {open ? <X size={20} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={20} strokeWidth={1.5} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="phone-menu" aria-label="Pages" className="settle wrap border-t border-line pb-5 lg:hidden">
          {sections.map((section) => (
            <NavLink key={section.to} to={section.to} onClick={() => setOpen(false)} className="group flex h-13 items-center gap-2 border-b border-line">
              <span className="font-medium">{section.name}</span>
              <Dot className="size-1.5 opacity-0 group-aria-[current=page]:opacity-100" />
              {!section.ready && <span className="ml-auto text-sm text-ink-3">Coming soon</span>}
            </NavLink>
          ))}
          <Button look="soft" to="/notes/upload" onClick={() => setOpen(false)} className="mt-5 w-full">Upload notes</Button>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-8">
        <p className="text-ink-2">Notes kahan? PYQ kahan? Faculty kahan? <span className="font-medium text-ink">Sab yahan.</span></p>
        <nav aria-label="Pages, again" className="-mx-2 flex flex-wrap">
          {sections.filter((section) => section.ready).map((section) => (
            <Link key={section.to} to={section.to} className="flex h-11 items-center rounded-lg px-2 text-ink-2 hover:text-ink">{section.name}</Link>
          ))}
          <Link to="/notes/upload" className="flex h-11 items-center rounded-lg px-2 text-ink-2 hover:text-ink">Upload notes</Link>
        </nav>
      </div>
    </footer>
  );
}

export function Layout({ children }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only z-30 rounded-lg bg-white px-4 py-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <TopBar />
      <main id="content" tabIndex={-1} className="outline-none lg:scroll-mt-18">{children}</main>
      <Footer />
    </div>
  );
}

/** The band on top of a page: the way back, the name of the page with its `sign`, and a switch or button on the right. */
export function PageHead({ title, text, back = [], sign, children }) {
  return (
    <div className="bg-tint-1">
      <div className="wrap py-6 lg:py-10">
        {back.length > 0 && (
          <nav aria-label="Way back" className="-mx-2 -mt-2 mb-1 flex flex-wrap items-center lg:mb-2">
            {back.map(({ to, name }) => (
              <span key={to} className="flex items-center">
                <Link to={to} className="flex h-11 items-center rounded-lg px-2 text-ink-2 transition-colors duration-150 hover:text-ink">{name}</Link>
                <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" className="text-ink-2" />
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="flex min-w-0 items-start gap-4 lg:items-center lg:gap-6">
            {sign}
            <div className="min-w-0">
              <h1 className="wide break-words text-2xl font-semibold lg:text-3xl">{title}</h1>
              {text && <p className="mt-1 text-ink-2 lg:text-lg">{text}</p>}
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function PageBody({ className = '', ...props }) {
  return <div className={`wrap pb-16 pt-6 lg:pb-24 lg:pt-10 ${className}`} {...props} />;
}
