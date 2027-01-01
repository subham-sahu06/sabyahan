import { Link } from 'react-router';
import { NAME } from '../lib/sections.js';

/** Three threads of the light that bend into an L. */
export function Threads({ className = '', ...props }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true" className={className} {...props}>
      <path pathLength="1" d="M8.5 7v9.5a8 8 0 0 0 8 8h8" />
      <path pathLength="1" d="M13.8 7v8.3a3.9 3.9 0 0 0 3.9 3.9h6.8" opacity="0.72" />
      <path pathLength="1" d="M19.1 7v5.6a1.3 1.3 0 0 0 1.3 1.3h4.1" opacity="0.46" />
    </svg>
  );
}

export function Mark({ className = 'size-9' }) {
  return (
    <span data-mark className={`flex shrink-0 items-center justify-center rounded-[28%] gloss bg-beam text-deep ${className}`}>
      <Threads className="size-full" />
    </span>
  );
}

export function Logo({ className = '' }) {
  return (
    <Link to="/" className={`wide flex min-h-11 items-center gap-2.5 rounded-xl text-[23px] font-semibold tracking-[-0.01em] ${className}`}>
      <Mark />
      {/* The letters of this font stand a little high, so they are moved to the middle of the sign. */}
      <span className="translate-y-px">{NAME}</span>
    </Link>
  );
}
