import { useSearchParams } from 'react-router';
import { CoverTitle, Layout } from '../components/Layout.jsx';
import { NoteList } from '../components/NoteList.jsx';
import { PaperList } from '../components/PaperList.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { Button, LoadError, LoadingLines, Message, Sheet, SheetHead } from '../components/ui.jsx';
import { useApi, useTitle } from '../lib/hooks.js';
import { PART_NAMES } from '../lib/paper-options.js';

export function Search() {
  const [params] = useSearchParams();
  const words = (params.get('q') ?? '').trim();
  useTitle(words ? `Search: ${words}` : 'Search');
  const { data, error, loading, retry } = useApi(words ? `/search?q=${encodeURIComponent(words)}` : null);

  function state() {
    if (!words) return <Message title="What are you looking for?" text="Type a subject, a subject code or a name" />;
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data || loading) return <LoadingLines />;
    if (!data.notes.length && !data.papers.length) {
      return (
        <Message title={`Nothing found for “${words}”`} text="Check the spelling, use fewer words, or pick your subject from the list">
          <Button to="/notes">Pick a subject</Button>
        </Message>
      );
    }
    return null;
  }

  function results() {
    const waiting = state();
    if (waiting) return <Sheet>{waiting}</Sheet>;
    const sheets = [
      { title: 'Notes', found: data.notes, list: (notes) => <NoteList notes={notes} /> },
      ...Object.entries(PART_NAMES).map(([part, name]) => ({
        title: `PYQ, ${name}`,
        found: data.papers.filter((paper) => paper.part === part),
        list: (papers) => <PaperList papers={papers} branchNames={data.branchNames} />,
      })),
    ].filter(({ found }) => found.length);
    return (
      <div className="space-y-8">
        {sheets.map(({ title, found, list }) => (
          <Sheet key={title}>
            <SheetHead title={title}><p className="tabular-nums text-ink-2">{found.length} found</p></SheetHead>
            {list(found)}
          </Sheet>
        ))}
        {data.hasMore && <p className="text-ink-2">There are more matches. Add another word to narrow them down</p>}
      </div>
    );
  }

  return (
    <Layout
      cover={
        <>
          <CoverTitle>Search</CoverTitle>
          <SearchBox key={words} initial={words} narrow />
        </>
      }
    >
      {results()}
    </Layout>
  );
}
