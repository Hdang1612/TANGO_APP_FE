'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createMatcher, Matcher } from '@/lib/searchText';
import { cn } from '@/lib/utils';

/** Từ khóa đang gõ và hàm lọc tương ứng (null khi chưa gõ gì) */
export function useSearchFilter() {
  const [query, setQuery] = useState('');
  const matcher = useMemo<Matcher | null>(() => createMatcher(query), [query]);
  return { query, setQuery, matcher };
}

export function SearchBox({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="search"
        role="searchbox"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        enterKeyHint="search"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault();
            onChange('');
          }
        }}
        // text-base: dưới 16px thì iPhone tự phóng to trang khi chạm vào ô
        className="h-11 w-full appearance-none rounded-xl border bg-card pr-11 pl-10 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/50 [&::-webkit-search-cancel-button]:appearance-none md:text-sm"
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Xóa từ khóa"
          className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
          onClick={() => onChange('')}
        >
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}

export function NoResults({
  query,
  onClear,
}: {
  query: string;
  onClear: () => void;
}) {
  return (
    <div
      role="status"
      className="space-y-3 rounded-2xl border border-dashed bg-card p-8 text-center"
    >
      <p className="font-semibold">
        Không tìm thấy &ldquo;{query.trim()}&rdquo;
      </p>
      <p className="text-sm text-muted-foreground">
        Thử gõ không dấu, gõ romaji (vd: sewa) hoặc bớt từ khóa.
      </p>
      <Button variant="outline" onClick={onClear}>
        Xóa từ khóa
      </Button>
    </div>
  );
}
