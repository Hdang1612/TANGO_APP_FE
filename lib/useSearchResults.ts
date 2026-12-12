'use client';

import { useEffect, useState } from 'react';
import { useSearchStore } from '@/store/useSearchStore';
import { SearchResults } from '@/types';

const DEBOUNCE_MS = 250;

interface State {
  /** Từ khóa mà `error` và lần cập nhật gần nhất ứng với */
  query: string;
  data: SearchResults | null;
  error: boolean;
}

/**
 * Gọi /search sau khi người dùng ngừng gõ một chút, và hủy lần gọi cũ.
 * `data` có thể là kết quả của từ khóa trước trong lúc đang tìm tiếp.
 */
export function useSearchResults(input: string, limit: number) {
  const fetchSearch = useSearchStore((state) => state.fetchSearch);
  const query = input.trim();
  const [state, setState] = useState<State>({
    query: '',
    data: null,
    error: false,
  });

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetchSearch(query, limit, controller.signal)
        .then((data) => setState({ query, data, error: false }))
        .catch(() => {
          if (controller.signal.aborted) return;
          setState((previous) => ({ ...previous, query, error: true }));
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, limit, fetchSearch]);

  const settled = !!query && state.query === query;
  return {
    data: query ? state.data : null,
    loading: !!query && !settled,
    error: settled && state.error,
    retry: () => setState((previous) => ({ ...previous, query: '' })),
  };
}
