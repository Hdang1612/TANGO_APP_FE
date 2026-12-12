import { create } from 'zustand';
import { api } from '@/lib/api';
import { kanaForSearch } from '@/lib/searchText';
import { SearchResults } from '@/types';

interface SearchState {
  /** Không giữ dữ liệu trong store: mỗi lần gọi trả về kết quả riêng */
  fetchSearch: (
    query: string,
    limit: number,
    signal?: AbortSignal,
  ) => Promise<SearchResults>;
}

export const useSearchStore = create<SearchState>(() => ({
  fetchSearch: async (query, limit, signal) => {
    const { data } = await api.get<SearchResults>('/search', {
      params: { q: query, kana: kanaForSearch(query), limit },
      signal,
      // Hộp tìm kiếm tự hiện trạng thái đang tìm
      skipLoading: true,
    });
    return data;
  },
}));
