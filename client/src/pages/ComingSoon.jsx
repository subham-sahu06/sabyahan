import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { Button, Message } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';

export function ComingSoon({ name, text }) {
  useTitle(name);
  return (
    <Layout>
      <PageHead title={name} text={text} />
      <PageBody>
        <Message title="This page is coming soon" text="PYQ and Notes are open already">
          <Button to="/pyq/mid">Go to PYQ</Button>
          <Button look="line" to="/notes">Go to Notes</Button>
        </Message>
      </PageBody>
    </Layout>
  );
}
