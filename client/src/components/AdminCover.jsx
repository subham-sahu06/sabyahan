import { NavLink } from 'react-router';
import { api } from '../lib/api.js';
import { CoverTitle } from './Layout.jsx';

const links = [
  { to: '/admin', name: 'Notes', end: true },
  { to: '/admin/pyq', name: 'PYQ' },
];

/** The green side of every admin page: which section, its own tools, and log out. */
export function AdminCover({ title, username, onLoggedOut, children }) {
  async function logOut() {
    await api('/admin/logout', { method: 'POST' }).then(onLoggedOut, () => {});
  }

  return (
    <>
      <CoverTitle text={`Logged in as ${username}`}>{title}</CoverTitle>
      <nav aria-label="Admin sections" className="mb-5 flex gap-6">
        {links.map(({ to, name, end }) => (
          <NavLink key={to} to={to} end={end} className="flex h-11 items-center border-b-2 border-transparent px-1 text-on-cover transition-colors duration-150 hover:text-white aria-[current=page]:border-white aria-[current=page]:font-medium aria-[current=page]:text-white">
            {name}
          </NavLink>
        ))}
      </nav>
      {children}
      <button type="button" onClick={logOut} className="-mx-2 mt-2 h-11 self-start rounded px-2 font-medium underline decoration-on-cover underline-offset-4">
        Log out
      </button>
    </>
  );
}
