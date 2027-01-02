import { PART_NAMES, pyqPath } from '../lib/paper-options.js';
import { officialPapers } from '../lib/universities.js';
import { OfficialPapers } from './OfficialPapers.jsx';
import { ChoiceCards } from './PyqCards.jsx';
import { ListHead } from './ui.jsx';

/** The universities that have papers of this part. A college that was searched for stands in the card of its university. */
function UniversityCards({ part, universities }) {
  const cards = universities.map(({ slug, short, name, fitting, ownPapers, official }) => ({
    slug,
    code: short,
    name,
    lines: fitting.slice(0, 3),
    note: ownPapers ? 'Papers by semester' : (official.note ?? 'Official papers'),
  }));
  return <ChoiceCards cards={cards} linkTo={(card) => pyqPath(part, card.slug)} />;
}

function Names({ title, text, children }) {
  return (
    <section className="card rounded-3xl p-5 sm:p-8">
      <ListHead title={title} note={text} />
      <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">{children}</ul>
    </section>
  );
}

const row = 'flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 border-t border-line py-3';

/** Universities whose papers are not here yet. They are only names, so nobody opens an empty page. */
function WaitingUniversities({ part, universities }) {
  return (
    <Names title="More universities" text={`Their ${PART_NAMES[part]} papers are not here yet`}>
      {universities.map(({ slug, name, town }) => (
        <li key={slug} className={row}>
          <span className="font-medium">{name}</span>
          <span className="text-sm text-ink-2">{town}</span>
        </li>
      ))}
    </Names>
  );
}

/** What findUniversities found: first those with papers, then the others. */
export function UniversityList({ part, open, waiting }) {
  return (
    <div className="space-y-12 lg:space-y-16">
      {open.length > 0 && <UniversityCards part={part} universities={open} />}
      {waiting.length > 0 && <WaitingUniversities part={part} universities={waiting} />}
    </div>
  );
}

/** What a university has besides the papers on this site: official papers on other websites, and the colleges under it. */
export function MoreOfUniversity({ university, part }) {
  const { short, colleges, collegesText } = university;
  const official = officialPapers(university, part);
  return (
    <>
      {official && <OfficialPapers official={official} />}
      {colleges && (
        <Names title={`Colleges under ${short}`} text={collegesText}>
          {colleges.map((college) => <li key={college} className={row}>{college}</li>)}
        </Names>
      )}
    </>
  );
}
