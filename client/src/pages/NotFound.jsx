import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { Button, Message } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';

export function NotFound() {
  useTitle('Page not found');
  return (
    <Layout>
      <PageHead title="Yeh page kahan?" text="Notes yahan, PYQ yahan, bas yeh page nahi" />
      <PageBody>
        <Message title="This page does not exist" text="The link may be old or typed wrong">
          <Button to="/">Go to Home</Button>
        </Message>
      </PageBody>
    </Layout>
  );
}
