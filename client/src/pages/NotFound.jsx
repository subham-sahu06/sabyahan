import { CoverTitle, Layout } from '../components/Layout.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { BlankSheet, Button, Message } from '../components/ui.jsx';
import { useTitle } from '../lib/hooks.js';

export function NotFound() {
  useTitle('Page not found');
  return (
    <Layout cover={<><CoverTitle>Yeh page kahan?</CoverTitle><SearchBox narrow /></>}>
      <BlankSheet>
        <Message title="This page does not exist" text="The link may be old or typed wrong">
          <Button to="/">Go to Home</Button>
        </Message>
      </BlankSheet>
    </Layout>
  );
}
