import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { Button, Message } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';
import { sections } from '../lib/sections.js';

export function ComingSoon({ name, text }) {
  useTitle(name);
  return (
    <Layout>
      <PageHead title={name} text={text} />
      <PageBody>
        <Message title="This page is coming soon" text="These pages are open already">
          {sections.filter(({ ready }) => ready).map(({ to, name: page }) => <Button key={to} look="line" to={to}>{page}</Button>)}
        </Message>
      </PageBody>
    </Layout>
  );
}
