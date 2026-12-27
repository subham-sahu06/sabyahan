const KEY = 'sabyahan.pyq.last-place';

/** The papers opened last on this device, like ['mid', 'btech', 'sem-3', 'cse']. Storage can be blocked, and then there is simply no shortcut. */
export function readLastPlace() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) && saved.every((step) => typeof step === 'string') ? saved : null;
  } catch {
    return null;
  }
}

export function saveLastPlace(place) {
  try {
    localStorage.setItem(KEY, JSON.stringify(place));
  } catch {
    // Nothing to do. The page works without it.
  }
}
