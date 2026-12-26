import { useSearchParams } from 'react-router';
import { CoverTitle, Layout } from '../components/Layout.jsx';
import { NoteList } from '../components/NoteList.jsx';
import { PaperList } from '../components/PaperList.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { Button, LoadError, LoadingLines, Message } from '../components/ui.jsx';
import { useApi, useTitle } from '../lib/hooks.js';
import { PART_NAMES } from '../lib/paper-options.js';

export function Search() {
  const [params] = useSearchParams();
  const words = (params.get('q') ?? '').trim();
  useTitle(words ? `Search: ${words}` : 'Search');
  const { data, error, loading, retry } = useApi(words ? `/search?q=${encodeURIComponent(words)}` : null);

  function results() {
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
    return (
      <>
        {data.notes.length > 0 && (
          <section>
            <h2 className="wide mb-6 text-[22px] font-medium leading-7">Notes</h2>
            <NoteList notes={data.notes} heading="h3" />
          </section>
        )}
        {Object.entries(PART_NAMES).map(([part, name]) => {
          const papers = data.papers.filter((paper) => paper.part === part);
          return papers.length > 0 && (
            <section key={part} className="mt-16 first:mt-0">
              <h2 className="wide mb-6 text-[22px] font-medium leading-7">PYQ, {name}</h2>
              <PaperList papers={papers} branchNames={data.branchNames} heading="h3" />
            </section>
          );
        })}
        {data.hasMore && <p className="mt-6 text-ink-2">There are more matches. Add another word to narrow them down</p>}
      </>
    );
  }

  return (
    <Layout
      wide
      cover={
        <>
          <CoverTitle>Search</CoverTitle>
          <SearchBox key={words} initial={words} />
        </>
      }
    >
      {results()}
    </Layout>
  );
}
