import { useLayoutEffect, useRef, useState } from 'react';
import { letLightIn } from './Light.jsx';
import { Threads } from './Logo.jsx';
import { useLight } from '../lib/light.js';

const SIZE = 104;
const LENGTH = 1900;

/** Once in every visit, and only for a student who did not choose the dark or switch off movement. */
function wanted(level) {
  try {
    return level !== 'low' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !sessionStorage.getItem('opened');
  } catch {
    return false;
  }
}

/** The start of Home: a screen full of light goes into the sign of the site, and from there it flows over the page. */
export function Opening() {
  const [level] = useLight();
  const [open, setOpen] = useState(() => wanted(level));
  const sheet = useRef(null);
  const sign = useRef(null);

  useLayoutEffect(() => {
    if (!open) return undefined;
    sessionStorage.setItem('opened', 'yes');
    const { innerWidth: width, innerHeight: height } = window;
    const mark = document.querySelector('header [data-mark]').getBoundingClientRect();
    const box = (top, right, bottom, left, round) => `inset(${top}px ${right}px ${bottom}px ${left}px round ${round}px)`;
    const beside = (width - SIZE) / 2;
    const above = (height - SIZE) / 2;
    const middle = box(above, beside, above, beside, SIZE * 0.28);
    const close = 'cubic-bezier(0.76, 0, 0.2, 1)';
    const how = { duration: LENGTH, fill: 'both' };
    const moves = [
      sheet.current.animate([
        { clipPath: box(0, 0, 0, 0, 0), offset: 0 },
        { clipPath: box(0, 0, 0, 0, 0), offset: 0.3, easing: close },
        { clipPath: middle, offset: 0.66 },
        { clipPath: middle, offset: 0.7, easing: close },
        { clipPath: box(mark.top, width - mark.right, height - mark.bottom, mark.left, mark.width * 0.28), offset: 1 },
      ], how),
      sign.current.animate([
        { transform: 'none', offset: 0 },
        { transform: 'none', offset: 0.7, easing: close },
        { transform: `translate(${mark.left + mark.width / 2 - width / 2}px, ${mark.top + mark.height / 2 - height / 2}px) scale(${mark.width / SIZE})`, offset: 1 },
      ], how),
    ];
    // While the sign is on its way, its place in the top bar stays empty.
    document.documentElement.dataset.opening = '';
    letLightIn(0);
    const flow = setTimeout(() => letLightIn(1), LENGTH * 0.6);
    const finish = () => moves.forEach((move) => move.finish());
    const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    events.forEach((name) => window.addEventListener(name, finish, { passive: true }));
    moves[0].onfinish = () => {
      letLightIn(1);
      setOpen(false);
    };
    return () => {
      delete document.documentElement.dataset.opening;
      clearTimeout(flow);
      moves.forEach((move) => move.cancel());
      events.forEach((name) => window.removeEventListener(name, finish));
      letLightIn(1);
    };
  }, [open]);

  if (!open) return null;
  return (
    <div ref={sheet} aria-hidden="true" className="fixed inset-0 z-50 flex items-center justify-center bg-beam text-deep">
      <span ref={sign} style={{ width: SIZE, height: SIZE }}>
        <Threads className="draw size-full" />
      </span>
    </div>
  );
}
