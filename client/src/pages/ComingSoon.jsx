import { CoverTitle, Layout } from '../components/Layout.jsx';
import { Button, Message } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';

export function ComingSoon({ name, text }) {
  useTitle(name);
  return (
    <Layout cover={<CoverTitle text={text}>{name}</CoverTitle>}>
      <Message title="This page is coming soon" text="Notes are open already">
        <Button to="/notes">Go to Notes</Button>
      </Message>
    </Layout>
  );
}
