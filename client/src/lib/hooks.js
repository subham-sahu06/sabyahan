import { useCallback, useEffect, useState } from 'react';
import { api, load } from './api.js';
import { NAME, TAGLINE } from './sections.js';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${NAME}` : `${NAME} · ${TAGLINE}`;
  }, [title]);
}

/** Loads an address and reloads when it changes. Old data stays visible while the next answer loads. */
export function useLoaded(address) {
  const [state, setState] = useState({ data: null, error: null, address: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!address) return undefined;
    const controller = new AbortController();
    load(address, { signal: controller.signal })
      .then((data) => setState({ data, error: null, address }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, error, address });
      });
    return () => controller.abort();
  }, [address, attempt]);

  const retry = useCallback(() => {
    setState({ data: null, error: null, address: null });
    setAttempt((n) => n + 1);
  }, []);

  return { data: state.data, error: state.error, loading: Boolean(address) && state.address !== address, retry };
}

export const useApi = (path) => useLoaded(path && `/api${path}`);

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
