import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { Check, Sun, SunDim, SunMedium } from 'lucide-react';
import { startLight } from '../lib/light-field.js';
import { LIGHTS, useLight } from '../lib/light.js';
import { Switch } from './ui.jsx';

// Every section bends the ribbon in its own way. All of them leave the left side to the words.
const SHAPES = { pyq: -0.5, notes: 0.45, research: -0.8, people: 0.75, career: 0.25, opportunities: -0.25, search: 0.6, admin: 0.35 };
const ICONS = { bright: Sun, mild: SunMedium, low: SunDim };

let field = null;

/** 0 switches the light off, 1 lets it in again. */
export const letLightIn = (amount) => field?.rise(amount);

const boxOf = (element) => {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  return [left, top, right, bottom, Number(element.dataset.quiet) || 90];
};

/** The light behind all pages. Parts with data-quiet hold words that stand right on it (a number there is its soft edge in px), data-calm is the page below its head. */
export function LightField() {
  const canvas = useRef(null);
  const ring = useRef(null);
  const [level] = useLight();
  const section = useLocation().pathname.split('/')[1];

  useEffect(() => {
    try {
      field = startLight(canvas.current, {
        level,
        still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        small: !window.matchMedia('(hover: hover)').matches,
        quiet: () => [...document.querySelectorAll('[data-quiet]')].map(boxOf),
        calmFrom: () => document.querySelector('[data-calm]')?.getBoundingClientRect().top ?? 1e5,
      });
    } catch {
      // Without the light the page is plain dark and everything on it still works.
      canvas.current.hidden = true;
    }

    let waiting = 0;
    let leave = 0;
    let last = null;

    /** The edge of every card near the pointer lights up. */
    function lightCards() {
      waiting = 0;
      const cards = [...document.querySelectorAll('.card')].map((card) => [card, card.getBoundingClientRect()]);
      for (const [card, { left, top, right, bottom }] of cards) {
        const near = last.x > left - 220 && last.x < right + 220 && last.y > top - 220 && last.y < bottom + 220;
        if (near || card.style.getPropertyValue('--x')) {
          card.style.setProperty('--x', near ? `${last.x - left}px` : '');
          card.style.setProperty('--y', near ? `${last.y - top}px` : '');
        }
      }
      ring.current.style.translate = `${last.x}px ${last.y}px`;
      ring.current.dataset.on = last.link ? 'link' : 'page';
    }

    function onMouse(event) {
      if (event.pointerType === 'touch') return;
      last = { x: event.clientX, y: event.clientY, link: event.target.closest?.('a, button, select, label') };
      field?.pointer(last.x, last.y);
      waiting ||= requestAnimationFrame(lightCards);
    }
    function onFinger(event) {
      const [finger] = event.touches;
      clearTimeout(leave);
      if (finger) field?.pointer(finger.clientX, finger.clientY);
      else leave = setTimeout(() => field?.pointer(0, 0, false), 900);
    }
    function onOut() {
      field?.pointer(0, 0, false);
      ring.current.dataset.on = '';
    }

    const quietly = { passive: true };
    window.addEventListener('pointermove', onMouse, quietly);
    document.documentElement.addEventListener('pointerleave', onOut);
    for (const name of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) window.addEventListener(name, onFinger, quietly);
    return () => {
      field?.stop();
      field = null;
      clearTimeout(leave);
      cancelAnimationFrame(waiting);
      window.removeEventListener('pointermove', onMouse);
      document.documentElement.removeEventListener('pointerleave', onOut);
      for (const name of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) window.removeEventListener(name, onFinger);
    };
  }, []);

  useEffect(() => field?.level(level), [level]);
  useEffect(() => field?.shape(SHAPES[section] ?? 0), [section]);

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full" />
      <div
        ref={ring}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-40 opacity-0 transition-[translate,opacity] duration-150 ease-out data-[on=link]:opacity-100 data-[on=page]:opacity-100 ${level === 'low' ? 'hidden' : ''} group`}
      >
        <span className="block size-8 -translate-1/2 rounded-full border border-beam/70 shadow-[0_0_0_1px_rgb(10_17_48/0.3),inset_0_0_0_1px_rgb(10_17_48/0.3)] transition-[scale,border-color] duration-200 group-data-[on=link]:scale-150 group-data-[on=link]:border-beam/40" />
      </div>
    </>
  );
}

/** The three levels side by side, in the footer and in the menu of a phone. */
export function LightSwitch({ className }) {
  const [level, choose] = useLight();
  return (
    <Switch
      label="How much light"
      className={className}
      items={Object.entries(LIGHTS).map(([key, { name }]) => ({ key, name, open: key === level, onClick: () => choose(key) }))}
    />
  );
}

/** The same three levels in the top bar of a laptop, with a line about each. */
export function LightMenu() {
  const [level, choose] = useLight();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const Icon = ICONS[level];

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    const onPress = (event) => !box.current.contains(event.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="light-menu"
        aria-label={`Light, now ${LIGHTS[level].name}`}
        onClick={() => setOpen(!open)}
        className="flex h-11 items-center gap-2 rounded-full border border-line-2 bg-night/60 px-4 font-medium text-ink transition-colors duration-150 hover:border-beam"
      >
        <Icon size={18} strokeWidth={1.75} aria-hidden="true" className="text-beam" />
        Light
      </button>
      {open && (
        <div id="light-menu" role="group" aria-label="How much light" className="settle card absolute! right-0 top-13 grid w-96 gap-1 rounded-2xl p-2">
          {Object.entries(LIGHTS).map(([key, { name, text }]) => {
            const Sign = ICONS[key];
            const on = key === level;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={on}
                onClick={() => choose(key)}
                className={`flex items-start gap-3 rounded-xl p-3 text-left transition-colors duration-150 ${on ? 'bg-lit-3' : 'hover:bg-lit-1'}`}
              >
                <Sign size={20} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-beam" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{name}</span>
                  <span className="block text-sm text-ink-2">{text}</span>
                </span>
                {on && <Check size={18} strokeWidth={2} aria-hidden="true" className="mt-0.5 shrink-0 text-beam" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
