import { useSearchParams } from 'react-router';
import { Layout, PageBody, PageHead } from '../components/Layout.jsx';
import { NoteList } from '../components/NoteList.jsx';
import { OfficialSubjects } from '../components/OfficialPapers.jsx';
import { PaperList } from '../components/PaperList.jsx';
import { PlaceGroups } from '../components/PlaceCards.jsx';
import { SearchBox } from '../components/SearchBox.jsx';
import { UniversityList } from '../components/Universities.jsx';
import { Button, ListHead, LoadError, Loading, Message } from '../components/ui.jsx';
import { query } from '../lib/api.js';
import { useApi, useLoaded, useTitle } from '../lib/hooks.js';
import { findSubjects, LISTED } from '../lib/official-papers.js';
import { PART_NAMES, pyqPath } from '../lib/paper-options.js';
import { findPlaces } from '../lib/people.js';
import { findUniversities, HOME_UNIVERSITY } from '../lib/universities.js';

/** How many subjects from the list of BPUT stand here. The others are one tap away. */
const SUBJECTS = 6;

export function Search() {
  const [params] = useSearchParams();
  const words = (params.get('q') ?? '').trim();
  useTitle(words ? `Search: ${words}` : 'Search');
  const { data, error, loading, retry } = useApi(words ? `/search?q=${encodeURIComponent(words)}` : null);
  const list = useLoaded(words ? LISTED.official.file : null);

  function results() {
    if (!words) return <Message title="What are you looking for?" text="Type a subject, a subject code or a name" />;
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data || loading) return <Loading />;
    const places = findPlaces(words);
    const official = findSubjects(list.data ?? [], words);
    const subjects = data.notes.length + data.papers.length + official.length;
    const { open, waiting } = findUniversities([{ university: HOME_UNIVERSITY, part: 'end' }, ...data.papers], 'end', words);
    // "Management" is a subject first. Colleges with that word in their name come up only when nothing else does.
    const universities = open.filter(({ fitting }) => !subjects || !fitting.length);
    if (!subjects && !places.length && !universities.length && !waiting.length) {
      if (list.loading) return <Loading />;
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
        {official.length > 0 && (
          <section>
            <ListHead title={`PYQ of ${LISTED.short}`}>
              {official.length > SUBJECTS && <Button look="quiet" to={pyqPath('end', LISTED.slug) + query({ subject: words })}>See all subjects</Button>}
            </ListHead>
            <OfficialSubjects subjects={official.slice(0, SUBJECTS)} />
          </section>
        )}
        {universities.length + waiting.length > 0 && (
          <section>
            <ListHead title="Universities" />
            <UniversityList part="end" open={universities} waiting={waiting} />
          </section>
        )}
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
