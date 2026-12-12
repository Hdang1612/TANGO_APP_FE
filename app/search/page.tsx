'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { buildSections, ResultSections } from '@/components/SearchResults';
import { SearchBox } from '@/components/SearchBox';
import { StudyLoading } from '@/components/StudyStates';
import { Button } from '@/components/ui/button';
import { saveRecentSearch } from '@/lib/recentSearches';
import { useSearchResults } from '@/lib/useSearchResults';

const PAGE_LIMIT = 50;

function SearchContent() {
  const router = useRouter();
  const [query, setQuery] = useState(useSearchParams().get('q') ?? '');
  const { data, loading, error, retry } = useSearchResults(query, PAGE_LIMIT);
  const [active, setActive] = useState<string | null>(null);

  const change = (value: string) => {
    setQuery(value);
    // Giữ từ khóa trên địa chỉ để tải lại hoặc chia sẻ được
    const url = value.trim()
      ? `/search?q=${encodeURIComponent(value)}`
      : '/search';
    window.history.replaceState(null, '', url);
  };

  const sections = data ? buildSections(data) : [];
  const total = sections.reduce((sum, section) => sum + section.total, 0);
  const trimmed = query.trim();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold md:text-3xl">Tìm kiếm</h1>
      <SearchBox
        value={query}
        onChange={change}
        placeholder="Tìm từ, nghĩa, Hán Việt, ngữ pháp..."
      />

      {!trimmed && (
        <p className="text-sm text-muted-foreground">
          Gõ có dấu hoặc không dấu, chữ Nhật hoặc romaji (vd: sewa).
        </p>
      )}

      {trimmed && (loading || data) && !error && (
        <p role="status" className="px-1 text-xs text-muted-foreground">
          {loading ? 'Đang tìm...' : `${total} kết quả`}
        </p>
      )}

      {sections.length > 0 && (
        <ResultSections
          sections={sections}
          idPrefix="search-page"
          activeKey={active}
          onActivate={setActive}
          onPick={(entry) => {
            saveRecentSearch(trimmed);
            router.push(entry.href);
          }}
          stale={loading}
        />
      )}

      {trimmed && !loading && !error && data && sections.length === 0 && (
        <p
          role="status"
          className="rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground"
        >
          Không tìm thấy &ldquo;{trimmed}&rdquo;
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="space-y-2 rounded-2xl border bg-card p-6 text-center"
        >
          <p className="text-sm text-muted-foreground">
            Chưa tìm được. Hãy kiểm tra mạng, máy chủ cũng có thể đang khởi
            động.
          </p>
          <Button variant="outline" onClick={retry}>
            Thử lại
          </Button>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<StudyLoading />}>
      <SearchContent />
    </Suspense>
  );
}
