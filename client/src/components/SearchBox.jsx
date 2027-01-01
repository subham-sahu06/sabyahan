import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Search } from 'lucide-react';

/** The big one is on Home and on the search page, the small one in the top bar of every other page. */
export function SearchBox({ initial = '', small = false }) {
  const [text, setText] = useState(initial);
  const navigate = useNavigate();
  const id = small ? 'top-search' : 'site-search';

  function submit(event) {
    event.preventDefault();
    const words = text.trim();
    if (words) navigate(`/search?q=${encodeURIComponent(words)}`);
  }

  return (
    <form role="search" onSubmit={submit} className="relative">
      <label htmlFor={id} className="sr-only">Search by subject, code or name</label>
      <input
        id={id}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={100}
        placeholder="Subject, code or name"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className={`control ${small ? 'pr-11' : 'h-14 rounded-[14px] pl-4 pr-28 text-lg'}`}
      />
      {small ? (
        <button type="submit" aria-label="Search" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-[10px] daylight text-ink-2 hover:text-ink">
          <Search size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      ) : (
        <button type="submit" className="absolute inset-y-1.5 right-1.5 flex items-center gap-2 rounded-lg daylight gloss bg-beam px-4 font-medium text-deep transition-colors duration-150 hover:bg-beam-2">
          <Search size={18} strokeWidth={1.5} aria-hidden="true" />
          Search
        </button>
      )}
    </form>
  );
}
