import { useSearchParams } from 'react-router';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { NoteList } from '../components/NoteList.jsx';
import { PaperList } from '../components/PaperList.jsx';
import { PlaceGroups } from '../components/PlaceCards.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { Button, ListHead, LoadError, Loading, Message } from '../components/ui.jsx';
import { useApi, useTitle } from '../lib/hooks.js';
import { PART_NAMES } from '../lib/paper-options.js';
import { findPlaces } from '../lib/people.js';

export function Search() {
  const [params] = useSearchParams();
  const words = (params.get('q') ?? '').trim();
  useTitle(words ? `Search: ${words}` : 'Search');
  const { data, error, loading, retry } = useApi(words ? `/search?q=${encodeURIComponent(words)}` : null);

  function results() {
    if (!words) return <Message title="What are you looking for?" text="Type a subject, a subject code or a name" />;
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data || loading) return <Loading />;
    const places = findPlaces(words);
    if (!data.notes.length && !data.papers.length && !places.length) {
      return (
        <Message title={`Nothing found for “${words}”`} text="Check the spelling, use fewer words, or pick your semester from the list">
          <Button to="/pyq/mid">Go to PYQ</Button>
          <Button look="line" to="/notes">Go to Notes</Button>
        </Message>
      );
    }
    const lists = [
      ...Object.entries(PART_NAMES).map(([part, name]) => ({
        title: `PYQ, ${name}`,
        found: data.papers.filter((paper) => paper.part === part),
        show: (papers) => <PaperList papers={papers} branchNames={data.branchNames} />,
      })),
      { title: 'Notes', found: data.notes, show: (notes) => <NoteList notes={notes} /> },
    ].filter(({ found }) => found.length);
    return (
      <div className="space-y-12">
        {lists.map(({ title, found, show }) => (
          <section key={title}>
            <ListHead title={title}><p className="tabular-nums text-ink-2">{found.length} found</p></ListHead>
            {show(found)}
          </section>
        ))}
        {places.length > 0 && <PlaceGroups groups={places} />}
        {data.hasMore && <p className="text-ink-2">There are more matches. Add another word to narrow them down</p>}
      </div>
    );
  }

  return (
    <Layout>
      <PageHead title="Search">
        <div className="w-full lg:max-w-xl"><SearchBox key={words} initial={words} /></div>
      </PageHead>
      <PageBody>{results()}</PageBody>
    </Layout>
  );
}
