import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Search } from 'lucide-react';

export function SearchBox({ initial = '' }) {
  const [text, setText] = useState(initial);
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    const words = text.trim();
    if (words) navigate(`/search?q=${encodeURIComponent(words)}`);
  }

  return (
    <form role="search" onSubmit={submit} className="label-paper">
      <div className="px-3 pb-4 pt-3 sm:px-4">
        <label htmlFor="site-search" className="block text-sm leading-5">
          Subject, code or name
        </label>
        <div className="flex items-end gap-3">
          <input
            id="site-search"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={100}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="filled text-[18px] [&::-webkit-search-cancel-button]:hidden"
          />
          <button type="submit" className="flex h-11 shrink-0 items-center gap-2 rounded-md bg-ink px-4 font-medium text-white transition-colors duration-150 hover:bg-[#2b3832]">
            <Search size={18} strokeWidth={1.5} aria-hidden="true" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
