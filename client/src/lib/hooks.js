import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { NAME, TAGLINE } from './sections.js';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${NAME}` : `${NAME} · ${TAGLINE}`;
  }, [title]);
}

/** Loads a path and reloads when it changes. Old data stays visible while the next answer loads. */
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, path: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    api(path, { signal: controller.signal })
      .then((data) => setState({ data, error: null, path }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, error, path });
      });
    return () => controller.abort();
  }, [path, attempt]);

  const retry = useCallback(() => {
    setState({ data: null, error: null, path: null });
    setAttempt((n) => n + 1);
  }, []);

  return { data: state.data, error: state.error, loading: Boolean(path) && state.path !== path, retry };
}

/** Same as useApi for lists that come in pages. `path` must already hold a "?". */
export function usePagedNotes(path) {
  const first = useApi(path);
  const [more, setMore] = useState({ path, notes: [], page: 1, hasMore: null, loading: false, error: null });
  const extra = more.path === path ? more : { path, notes: [], page: 1, hasMore: null, loading: false, error: null };

  async function loadMore() {
    setMore({ ...extra, loading: true, error: null });
    try {
      const data = await api(`${path}&page=${extra.page + 1}`);
      setMore((now) =>
        now.path === path
          ? { path, notes: [...extra.notes, ...data.notes], page: extra.page + 1, hasMore: data.hasMore, loading: false, error: null }
          : now,
      );
    } catch (error) {
      setMore((now) => (now.path === path ? { ...extra, loading: false, error } : now));
    }
  }

  return {
    ...first,
    notes: [...(first.data?.notes ?? []), ...extra.notes],
    hasMore: extra.hasMore ?? first.data?.hasMore ?? false,
    loadMore,
    loadingMore: extra.loading,
    moreError: extra.error,
  };
}
