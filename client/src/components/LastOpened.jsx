import { useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { readLastPlace } from '../lib/last-place.js';
import { branchCards, PART_NAMES, papersAt, pathNames, pyqPath } from '../lib/paper-options.js';
import { Dot } from './Layout.jsx';

/** The way back to the papers this student opened last. Nothing shows when there are none. */
export function LastOpened({ data, className = '' }) {
  const [last] = useState(readLastPlace);
  const [part, ...path] = last ?? [];
  if (!data || !Object.hasOwn(PART_NAMES, part ?? '')) return null;
  const papers = data.papers.filter((paper) => paper.part === part);
  if (!papersAt(papers, ...path).length) return null;
  const names = [PART_NAMES[part], ...pathNames(papers, data.branchNames, ...path)];
  // ECE is short enough for one line, Electronics & Communication Engineering is not.
  const code = branchCards(papers, data.branchNames, ...path).find((card) => card.slug === path[2])?.code;
  if (code) names[names.length - 1] = code;
  return (
    <Link to={pyqPath(part, ...path)} className={`flex min-h-11 items-center gap-3 rounded-[10px] ${className}`}>
      <Dot />
      <span className="min-w-0 text-balance">
        <span className="text-ink-2">Last opened </span>
        <span className="font-medium">{names.join(', ')}</span>
      </span>
      <ChevronRight size={18} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-ink-2" />
    </Link>
  );
}
