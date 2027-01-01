import { useSyncExternalStore } from 'react';

const mouse = typeof window === 'undefined' || window.matchMedia('(hover: hover)').matches ? 'mouse' : 'finger';

/** How much light the pages have. Not everybody wants a show, so there are two calmer levels. */
export const LIGHTS = {
  bright: { name: 'Bright', text: 'Strong light that runs down the page' },
  mild: { name: 'Mild', text: `Soft light that bends towards your ${mouse}` },
  low: { name: 'Low', text: `Almost dark. Only your ${mouse} brings light` },
};

const KEY = 'light';
const listeners = new Set();

function saved() {
  try {
    const value = localStorage.getItem(KEY);
    return Object.hasOwn(LIGHTS, value ?? '') ? value : 'bright';
  } catch {
    return 'bright';
  }
}

let level = saved();

/** The colours of the cards follow the light, see index.css. */
const show = () => { document.documentElement.dataset.light = level; };
show();

function choose(next) {
  level = next;
  show();
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // A browser that keeps nothing still changes the light until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** [level, choose]. This browser remembers the choice. */
export function useLight() {
  return [useSyncExternalStore(subscribe, () => level), choose];
}
