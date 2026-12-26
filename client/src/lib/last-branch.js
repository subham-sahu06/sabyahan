const KEY = 'sabyahan.pyq.last-branch';

/** The branch opened last on this device. Storage can be blocked, and then there is simply no shortcut. */
export function readLastBranch() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return typeof saved?.stream === 'string' && typeof saved?.branch === 'string' ? saved : null;
  } catch {
    return null;
  }
}

export function saveLastBranch(stream, branch) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ stream, branch }));
  } catch {
    // Nothing to do. The page works without it.
  }
}
