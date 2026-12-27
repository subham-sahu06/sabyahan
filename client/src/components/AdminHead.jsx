import { useLocation } from 'react-router';
import { api } from '../lib/api.js';
import { PageHead } from './Layout.jsx';
import { Button, Switch } from './ui.jsx';

/** The top of every admin page: which of the two sections is open, and log out. */
export function AdminHead({ title, username, onLoggedOut }) {
  const inPyq = useLocation().pathname.startsWith('/admin/pyq');

  async function logOut() {
    await api('/admin/logout', { method: 'POST' }).then(onLoggedOut, () => {});
  }

  return (
    <PageHead title={title} text={`Logged in as ${username}`}>
      <div className="flex flex-wrap items-center gap-3">
        <Switch
          label="Admin sections"
          items={[
            { key: 'notes', name: 'Notes', to: '/admin', open: !inPyq },
            { key: 'pyq', name: 'PYQ', to: '/admin/pyq', open: inPyq },
          ]}
        />
        <Button look="line" onClick={logOut}>Log out</Button>
      </div>
    </PageHead>
  );
}
