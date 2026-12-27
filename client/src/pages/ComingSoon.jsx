import { CoverTitle, Layout } from '../components/Layout.jsx';
import { BlankSheet, Button, Message } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';

export function ComingSoon({ name, text }) {
  useTitle(name);
  return (
    <Layout cover={<CoverTitle text={text}>{name}</CoverTitle>}>
      <BlankSheet>
        <Message title="This page is coming soon" text="Notes and PYQ are open already">
          <Button to="/notes">Go to Notes</Button>
          <Button look="line" to="/pyq/mid">Go to PYQ</Button>
        </Message>
      </BlankSheet>
    </Layout>
  );
}
