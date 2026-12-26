import { useSearchParams } from 'react-router';
import { ChoiceLabel } from '../components/ChoiceLabel.jsx';
import { CoverTitle, Layout } from '../components/Layout.jsx';
import { NoteList } from '../components/NoteList.jsx';
import { Button, LoadError, LoadingLines, Message } from '../components/ui.jsx';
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
    if (!list.data) return <LoadingLines />;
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
        <div className="mb-8 flex items-center justify-between gap-4">
          <p role="status" className="tabular-nums text-ink-2">{total === 1 ? '1 note' : `${total} notes`}</p>
          <Button look="line" to="/notes/upload">Upload your notes</Button>
        </div>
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
    <Layout
      wide
      cover={
        <>
          <CoverTitle>Notes</CoverTitle>
          <ChoiceLabel
            title="Find notes"
            fields={FIELDS.map((field, index) => ({
              ...field,
              options: optionsFor(combinations, picked, index).map((value) => ({ value, label: value })),
            }))}
            picked={picked}
            disabled={!options.data}
            onPick={(name, value) => choose(pick(combinations, picked, FIELDS.findIndex((field) => field.name === name), value))}
            onClear={() => choose({})}
          />
        </>
      }
    >
      {results()}
    </Layout>
  );
}
