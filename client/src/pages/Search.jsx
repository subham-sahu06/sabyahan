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

/** How many subjects from the list of a university stand here. The others are one tap away. */
const SUBJECTS = 3;

/** The lists of official papers. LISTED never changes, so there are always as many hooks. */
const useLists = (wanted) => LISTED.map((university) => ({ university, ...useLoaded(wanted ? university.official.file : null) }));

export function Search() {
  const [params] = useSearchParams();
  const words = (params.get('q') ?? '').trim();
  useTitle(words ? `Search: ${words}` : 'Search');
  const { data, error, loading, retry } = useApi(words ? `/search?q=${encodeURIComponent(words)}` : null);
  const lists = useLists(Boolean(words));

  function results() {
    if (!words) return <Message title="What are you looking for?" text="Type a subject, a subject code or a name" />;
    if (error) return <LoadError error={error} retry={retry} />;
    if (!data || loading) return <Loading />;
    const places = findPlaces(words);
    const official = lists.map(({ university, data: list }) => ({ university, found: findSubjects(list ?? [], words) })).filter(({ found }) => found.length);
    const subjects = data.notes.length + data.papers.length + official.length;
    const { open, waiting } = findUniversities([{ university: HOME_UNIVERSITY, part: 'end' }, ...data.papers], 'end', words);
    // "Management" is a subject first. Colleges with that word in their name come up only when nothing else does.
    const universities = open.filter(({ fitting }) => !subjects || !fitting.length);
    if (!subjects && !places.length && !universities.length && !waiting.length) {
      if (lists.some((list) => list.loading)) return <Loading />;
      return (
        <Message title={`Nothing found for “${words}”`} text="Check the spelling, use fewer words, or pick your semester from the list">
          <Button to="/pyq/mid">Go to PYQ</Button>
          <Button look="line" to="/notes">Go to Notes</Button>
        </Message>
      );
    }
    const ownLists = [
      ...Object.entries(PART_NAMES).map(([part, name]) => ({
        title: `PYQ, ${name}`,
        found: data.papers.filter((paper) => paper.part === part),
        show: (papers) => <PaperList papers={papers} branchNames={data.branchNames} />,
      })),
      { title: 'Notes', found: data.notes, show: (notes) => <NoteList notes={notes} /> },
    ].filter(({ found }) => found.length);
    return (
      <div className="space-y-12">
        {ownLists.map(({ title, found, show }) => (
          <section key={title}>
            <ListHead title={title}><p className="tabular-nums text-ink-2">{found.length} found</p></ListHead>
            {show(found)}
          </section>
        ))}
        {official.map(({ university: { slug, short, name, official: { paperAt } }, found }) => (
          <section key={slug}>
            <ListHead title={`PYQ of ${name.length < 20 ? name : short}`}>
              {found.length > SUBJECTS && <Button look="quiet" to={pyqPath('end', slug) + query({ subject: words })}>See all subjects</Button>}
            </ListHead>
            <OfficialSubjects subjects={found.slice(0, SUBJECTS)} paperAt={paperAt} />
          </section>
        ))}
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
