'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, Loader2, Search, WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  buildSections,
  Entry,
  ResultSections,
} from '@/components/SearchResults';
import {
  clearRecentSearches,
  readRecentSearches,
  saveRecentSearch,
} from '@/lib/recentSearches';
import { useSearchResults } from '@/lib/useSearchResults';

const SUGGESTION_LIMIT = 5;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Nút tìm kiếm ở đầu trang, mở bằng phím / hoặc Ctrl+K (⌘K trên Mac) */
export function GlobalSearch() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const shortcut =
        (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) ||
        (event.key === '/' &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey &&
          !isTyping(event.target));
      if (!shortcut) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label="Tìm kiếm"
        title="Tìm kiếm (/ hoặc Ctrl+K)"
        className="md:hidden"
        onClick={() => setOpen(true)}
      >
        <Search className="size-5" />
      </Button>
      <Button
        variant="outline"
        className="hidden h-9 w-56 justify-start gap-2 text-muted-foreground md:inline-flex"
        onClick={() => setOpen(true)}
      >
        <Search className="size-4" />
        Tìm kiếm...
        <kbd className="ml-auto rounded border bg-muted px-1.5 text-xs">/</kbd>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-[6%] max-h-[88dvh] -translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl"
        >
          <DialogTitle className="sr-only">Tìm kiếm</DialogTitle>
          <DialogDescription className="sr-only">
            Tìm từ vựng, Hán tự và ngữ pháp trong toàn bộ dữ liệu
          </DialogDescription>
          {/* Chỉ dựng khi mở, nên mỗi lần mở là một phiên tìm mới */}
          <Panel onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

function Panel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState(readRecentSearches);
  // -1: chưa chọn mục nào, Enter sẽ mở trang kết quả đầy đủ
  const [active, setActive] = useState(-1);
  const { data, loading, error, retry } = useSearchResults(
    query,
    SUGGESTION_LIMIT,
  );

  const sections = data ? buildSections(data) : [];
  const entries = sections.flatMap((section) => section.entries);
  const activeEntry = active >= 0 ? entries[active] : undefined;
  const trimmed = query.trim();
  const noResult = !!data && !loading && entries.length === 0 && !error;
  const offline =
    error && typeof navigator !== 'undefined' && !navigator.onLine;
  const fullHref = `/search?q=${encodeURIComponent(trimmed)}`;

  useEffect(() => {
    if (!activeEntry) return;
    document
      .getElementById(`global-search-${activeEntry.key}`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeEntry]);

  const remember = () => setRecent(saveRecentSearch(trimmed));
  const open = (entry: Entry) => {
    remember();
    onClose();
    router.push(entry.href);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // Enter để chọn chữ trong bộ gõ tiếng Nhật thì chưa tìm
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (entries.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      // Vòng quanh cả vị trí "chưa chọn" (-1) để mũi tên lên từ đầu về cuối
      const slots = entries.length + 1;
      setActive((value) => ((value + 1 + step + slots) % slots) - 1);
    } else if (event.key === 'Enter' && trimmed) {
      event.preventDefault();
      if (activeEntry) return open(activeEntry);
      remember();
      onClose();
      router.push(fullHref);
    }
  };

  return (
    <div className="flex min-h-0 flex-col">
      <div className="relative border-b">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          autoFocus
          role="combobox"
          aria-expanded={entries.length > 0}
          aria-controls="global-search-list"
          aria-activedescendant={
            activeEntry ? `global-search-${activeEntry.key}` : undefined
          }
          aria-label="Tìm kiếm"
          placeholder="Tìm từ, nghĩa, Hán Việt, ngữ pháp..."
          value={query}
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
          // text-base: dưới 16px thì iPhone tự phóng to trang khi chạm vào ô
          className="h-14 w-full bg-transparent pr-12 pl-11 text-base outline-none placeholder:text-muted-foreground"
        />
        {loading && (
          <Loader2 className="absolute top-1/2 right-4 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      <div
        id="global-search-list"
        className="max-h-[min(60dvh,28rem)] overflow-y-auto overscroll-contain p-2"
      >
        {!trimmed && (
          <div className="space-y-3 p-2 text-sm text-muted-foreground">
            {recent.length > 0 ? (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase">Tìm gần đây</p>
                  <button
                    type="button"
                    className="cursor-pointer text-xs underline"
                    onClick={() => {
                      clearRecentSearches();
                      setRecent([]);
                    }}
                  >
                    Xóa
                  </button>
                </div>
                <ul>
                  {recent.map((item) => (
                    <li key={item}>
                      <button
                        type="button"
                        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-left text-foreground hover:bg-muted"
                        onClick={() => setQuery(item)}
                      >
                        <Clock className="size-4 text-muted-foreground" />
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p>Gõ có dấu hoặc không dấu, chữ Nhật hoặc romaji (vd: sewa).</p>
            )}
          </div>
        )}

        {trimmed && sections.length > 0 && (
          <ResultSections
            sections={sections}
            idPrefix="global-search"
            activeKey={activeEntry?.key ?? null}
            onActivate={(key) =>
              setActive(entries.findIndex((entry) => entry.key === key))
            }
            onPick={open}
            stale={loading}
          />
        )}

        {trimmed && loading && sections.length === 0 && (
          <p
            role="status"
            className="p-4 text-center text-sm text-muted-foreground"
          >
            Đang tìm...
          </p>
        )}

        {noResult && (
          <p
            role="status"
            className="p-4 text-center text-sm text-muted-foreground"
          >
            Không tìm thấy &ldquo;{trimmed}&rdquo;
          </p>
        )}

        {error && (
          <div role="alert" className="space-y-2 p-4 text-center text-sm">
            <p className="flex items-center justify-center gap-2 text-muted-foreground">
              {offline && <WifiOff className="size-4" />}
              {offline
                ? 'Cần có mạng để tìm trong toàn bộ dữ liệu. Tìm trong từng bài vẫn dùng được khi ngoại tuyến.'
                : 'Chưa tìm được, máy chủ có thể đang khởi động.'}
            </p>
            <Button variant="outline" size="sm" onClick={retry}>
              Thử lại
            </Button>
          </div>
        )}
      </div>

      {trimmed && !error && (
        <Link
          href={fullHref}
          onClick={() => {
            remember();
            onClose();
          }}
          className="flex items-center justify-between border-t px-4 py-3 text-sm font-medium hover:bg-muted"
        >
          <span>Xem tất cả kết quả</span>
          <kbd className="hidden rounded border bg-muted px-1.5 text-xs sm:inline">
            Enter
          </kbd>
        </Link>
      )}
    </div>
  );
}
