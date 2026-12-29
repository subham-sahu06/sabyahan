import { Link } from 'react-router';
import { ChevronRight, Play } from 'lucide-react';
import { byDate, dateOf } from '../lib/opportunity-dates.js';
import { outside } from './ui.jsx';

/** The next date of an opportunity, large. In a card on a phone the note stands on the right, so the tile stays low. */
export function DateTile({ item, className = '' }) {
  const { label, date, note } = dateOf(item);
  return (
    <div className={`shrink-0 whitespace-nowrap rounded-xl bg-tint-2 px-4 py-3 ${className}`}>
      <div>
        <p className="text-sm">{label}</p>
        <p className="wide text-2xl font-semibold tabular-nums text-blue-dark">{date}</p>
      </div>
      <p className="text-sm">{note}</p>
    </div>
  );
}

function Short({ name, text }) {
  return (
    <div className="flex min-w-0 items-baseline sm:block">
      <p className="w-16 shrink-0 text-sm text-ink-2 sm:w-auto">{name}</p>
      <p className="text-pretty font-medium">{text}</p>
    </div>
  );
}

/** One wide card for each opportunity, the nearest date first. */
export function OpportunityList({ items }) {
  return (
    <ul className="space-y-4">
      {byDate(items).map((item) => (
        <li key={item.slug}>
          <Link
            to={`/opportunities/${item.slug}`}
            className="group grid items-center gap-4 rounded-2xl border border-line bg-white p-3 transition-colors duration-150 hover:border-blue lg:grid-cols-[10rem_5fr_3fr_3fr_auto] lg:gap-6"
          >
            <DateTile item={item} className="flex items-end justify-between lg:block" />
            <div className="min-w-0 px-2 lg:px-0">
              <h2 className="text-xl font-semibold">{item.name}</h2>
              <p className="mt-0.5 text-pretty text-ink-2">{item.text}</p>
            </div>
            <div className="grid gap-x-4 gap-y-1 px-2 pb-2 sm:grid-cols-2 lg:contents">
              <Short name="You get" text={item.gets} />
              <Short name="For" text={item.who} />
            </div>
            <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" className="mr-3 hidden text-ink-3 transition-colors duration-150 group-hover:text-blue-dark lg:block" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const LANGUAGES = { english: 'English', hindi: 'Hindi', hinglish: 'Hinglish' };

function VideoLink({ video: { id, title, channel, length } }) {
  return (
    <a
      href={`https://www.youtube.com/watch?v=${id}`}
      {...outside}
      className="group flex min-w-0 gap-4 rounded-2xl border border-line bg-white p-4 transition-colors duration-150 hover:border-blue"
    >
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-tint-2 text-blue-dark transition-colors duration-150 group-hover:bg-blue group-hover:text-white">
        <Play size={18} fill="currentColor" strokeWidth={0} className="ml-0.5" />
      </span>
      <span className="min-w-0">
        <span className="block text-pretty break-words font-medium">{title}</span>
        <span className="mt-0.5 block text-sm text-ink-2">{channel}, {length}</span>
      </span>
    </a>
  );
}

/** The free videos in three languages, side by side on a laptop. videos: { english, hindi, hinglish }, each [{ id, title, channel, length }] */
export function VideoColumns({ videos }) {
  return (
    <div className="grid gap-8 lg:grid-cols-3 lg:gap-6">
      {Object.entries(LANGUAGES).map(([key, name]) => (
        <section key={key} className="min-w-0">
          <h3 className="mb-3 text-lg font-semibold">{name}</h3>
          {videos[key].length > 0 ? (
            <ul className="space-y-3">
              {videos[key].map((video) => <li key={video.id}><VideoLink video={video} /></li>)}
            </ul>
          ) : <p className="text-ink-2">No good video in {name} yet</p>}
        </section>
      ))}
    </div>
  );
}
