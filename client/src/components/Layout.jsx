import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ChevronRight, Menu, Search, X } from 'lucide-react';
import { sections, TAGLINE } from '../lib/sections.js';
import { LightMenu, LightSwitch } from './Light.jsx';
import { Logo } from './Logo.jsx';
import { SearchBox } from './SearchBox.jsx';
import { Button } from './ui.jsx';

const iconButton = 'flex size-11 items-center justify-center rounded-[10px] text-ink';

/** A short line of light under the name of the open page. */
function Here({ className = '' }) {
  return <span aria-hidden="true" className={`h-0.5 rounded-full bg-beam opacity-0 shadow-[0_0_12px_2px_rgb(110_160_255/0.8)] transition-opacity duration-150 group-aria-[current=page]:opacity-100 ${className}`} />;
}

function TopBar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const forAdmin = pathname.startsWith('/admin');
  // Home and the search page have a big search box of their own.
  const search = !forAdmin && !['/', '/search'].includes(pathname);
  const upload = !forAdmin && pathname !== '/notes/upload';
  return (
    <header data-quiet="8" className="relative z-20 border-b border-line/70 bg-night/55 backdrop-blur-lg backdrop-brightness-[0.3] backdrop-saturate-150 lg:sticky lg:top-0">
      <div className="wrap flex h-16 items-center lg:h-18">
        <Logo />
        <nav aria-label="Pages" className="ml-5 hidden h-full lg:flex xl:ml-10">
          {sections.map((section) => (
            <NavLink key={section.to} to={section.to} className="group relative flex items-center px-3 font-medium text-ink-2 transition-colors duration-150 hover:text-ink aria-[current=page]:text-ink xl:px-4">
              {section.name}
              <Here className="absolute inset-x-3 bottom-0 xl:inset-x-4" />
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-3 lg:flex">
          {search && (
            <>
              <div className="hidden w-60 2xl:block"><SearchBox small /></div>
              <Link to="/search" aria-label="Search" className={`${iconButton} -mr-1 text-ink-2 transition-colors duration-150 hover:text-ink 2xl:hidden`}>
                <Search size={20} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </>
          )}
          <LightMenu />
          {upload && <Button to="/notes/upload" className="rounded-full px-5">Upload notes</Button>}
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
            <NavLink key={section.to} to={section.to} onClick={() => setOpen(false)} className="group flex h-13 items-center gap-3 border-b border-line">
              <span className="font-medium">{section.name}</span>
              <Here className="w-5" />
              {!section.ready && <span className="ml-auto text-sm text-ink-3">Coming soon</span>}
            </NavLink>
          ))}
          <p className="mb-2 mt-5 font-medium">Light</p>
          <LightSwitch />
          <Button to="/notes/upload" onClick={() => setOpen(false)} className="mt-5 w-full">Upload notes</Button>
        </nav>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer data-quiet="8" className="relative mt-auto border-t border-line/70 bg-night/40">
      <div className="wrap grid gap-8 py-10 lg:grid-cols-[1fr_auto] lg:items-end lg:py-12">
        <div>
          <Logo className="w-fit" />
          <p className="mt-3 text-ink-2">{TAGLINE}</p>
          <nav aria-label="Pages, again" className="-mx-2 mt-3 flex flex-wrap">
            {sections.filter((section) => section.ready).map((section) => (
              <Link key={section.to} to={section.to} className="flex h-11 items-center rounded-lg px-2 text-ink-2 transition-colors duration-150 hover:text-ink">{section.name}</Link>
            ))}
            <Link to="/notes/upload" className="flex h-11 items-center rounded-lg px-2 text-ink-2 transition-colors duration-150 hover:text-ink">Upload notes</Link>
          </nav>
        </div>
        <div className="lg:w-80">
          <p className="mb-2 font-medium">Light of the page</p>
          <LightSwitch />
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only z-30 rounded-lg bg-beam px-4 py-3 text-deep focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <TopBar />
      <main id="content" tabIndex={-1} className="outline-none lg:scroll-mt-18">{children}</main>
      <Footer />
    </div>
  );
}

/** The top of a page, where the light is strongest: the way back, the name of the page with its `sign`, and a switch or button on the right. */
export function PageHead({ title, text, back = [], sign, children }) {
  return (
    <div>
      <div className="wrap py-7 lg:py-14">
        {back.length > 0 && (
          <nav aria-label="Way back" data-quiet className="-mx-2 -mt-2 mb-1 flex w-fit flex-wrap items-center lg:mb-2">
            {back.map(({ to, name }) => (
              <span key={to} className="flex items-center">
                <Link to={to} className="flex h-11 items-center rounded-lg px-2 text-ink-2 transition-colors duration-150 hover:text-ink">{name}</Link>
                <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" className="text-ink-2" />
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div data-quiet className="flex min-w-0 items-start gap-4 lg:items-center lg:gap-6">
            {sign}
            <div className="min-w-0">
              <h1 className="wide break-words text-[32px] font-semibold leading-[38px] tracking-[-0.015em] lg:text-[52px] lg:leading-[58px]">{title}</h1>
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
  return <div data-calm className={`wrap pb-16 pt-2 lg:pb-24 lg:pt-4 ${className}`} {...props} />;
}
