import { useSearchParams } from 'react-router';
import { FilterBar } from '../components/FilterBar.jsx';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { NoteList } from '../components/NoteList.jsx';
import { Button, LoadError, Loading, Message } from '../components/ui.jsx';
import { query } from '../lib/api.js';
import { useApi, usePagedNotes, useTitle } from '../lib/hooks.js';
import { FIELDS, optionsFor, pick } from '../lib/note-options.js';

export function Notes() {
  useTitle('Notes');
  const [params, setParams] = useSearchParams();
  const picked = Object.fromEntries(FIELDS.map(({ name }) => [name, params.get(name) ?? '']));
  const anyPicked = FIELDS.some(({ name }) => picked[name]);

  const options = useApi('/notes/options');
  const combinations = options.data?.combinations ?? [];
  const list = usePagedNotes(`/notes${query(picked) || '?'}`);
  const total = list.data?.total ?? 0;

  const choose = (next) => setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)), { replace: true });

  function results() {
    if (list.error) return <LoadError error={list.error} retry={() => { list.retry(); options.retry(); }} />;
    if (!list.data) return <Loading />;
    if (!total && anyPicked && !list.loading) {
      return (
        <Message title="No notes for this yet" text="Try a different subject, or be the first to share notes for this one">
          <Button to="/notes/upload">Upload your notes</Button>
          <Button look="line" onClick={() => choose({})}>Clear choices</Button>
        </Message>
      );
    }
    if (!total && !list.loading) {
      return (
        <Message title="No notes here yet" text="Upload yours. After the admin checks them, they show up on this page">
          <Button to="/notes/upload">Upload your notes</Button>
        </Message>
      );
    }
    return (
      <div className={`transition-opacity duration-150 ${list.loading ? 'opacity-50' : ''}`}>
        <NoteList notes={list.notes} />
        {list.moreError && <p role="alert" className="mt-6 text-red">{list.moreError.message}</p>}
        {list.hasMore && (
          <Button look="line" className="mt-6 w-full" disabled={list.loadingMore} onClick={list.loadMore}>
            {list.loadingMore ? 'Loading' : 'Show more notes'}
          </Button>
        )}
      </div>
    );
  }

  return (
    <Layout>
      <PageHead title="Notes" text="Shared by students, checked by the admin">
        {/* A laptop has the same button in the top bar. */}
        <Button to="/notes/upload" className="lg:hidden">Upload your notes</Button>
      </PageHead>
      <PageBody>
        <FilterBar
          title="Find notes"
          fields={FIELDS.map((field, index) => ({
            ...field,
            options: optionsFor(combinations, picked, index).map((value) => ({ value, label: field.name === 'semester' ? `Semester ${value}` : value })),
          }))}
          picked={picked}
          disabled={!options.data}
          onPick={(name, value) => choose(pick(combinations, picked, FIELDS.findIndex((field) => field.name === name), value))}
          onClear={() => choose({})}
        />
        <p role="status" className="sr-only">{list.data && !list.loading && (total === 1 ? '1 note' : `${total} notes`)}</p>
        {results()}
      </PageBody>
    </Layout>
  );
}
