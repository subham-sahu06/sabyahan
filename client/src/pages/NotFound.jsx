import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { Button, Message } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';

export function NotFound() {
  useTitle('Page not found');
  return (
    <Layout>
      <PageHead title="Page not found" text="The link may be old or typed wrong" />
      <PageBody>
        <Message title="Find it another way" text="Start again from Home or search by subject, code or name">
          <Button to="/">Go to Home</Button>
          <Button look="line" to="/search">Search</Button>
        </Message>
      </PageBody>
    </Layout>
  );
}
