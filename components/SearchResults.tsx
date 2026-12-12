'use client';

import Link from 'next/link';
import { highlightRanges } from '@/lib/searchText';
import { splitJapanese } from '@/lib/splitJapanese';
import { cn } from '@/lib/utils';
import { SearchResults } from '@/types';

/** Tô sáng phần khớp từ khóa, kể cả khi gõ không dấu hay gõ romaji */
export function Highlight({ text, query }: { text: string; query: string }) {
  const { text: normalized, ranges } = highlightRanges(text, query);
  if (ranges.length === 0) return <>{normalized}</>;

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach(([start, end], index) => {
    if (start > cursor) parts.push(normalized.slice(cursor, start));
    parts.push(
      <mark
        key={index}
        className="rounded-sm bg-amber-200 px-0.5 text-inherit dark:bg-amber-400/30"
      >
        {normalized.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  parts.push(normalized.slice(cursor));
  return <>{parts}</>;
}

export interface Entry {
  key: string;
  href: string;
  node: React.ReactNode;
}

export interface Section {
  id: 'vocabulary' | 'kanji' | 'grammar';
  title: string;
  total: number;
  heading: string;
  entries: Entry[];
}

const mark = (text: string, query: string) => (
  <Highlight text={text} query={query} />
);

/** Mở đúng mục trong bài chứa nó (?focus được trang đích dùng để cuộn tới) */
export function buildSections(results: SearchResults): Section[] {
  const { query } = results;

  const vocabulary: Section = {
    id: 'vocabulary',
    title: 'Từ vựng',
    heading: 'text-blue-600 dark:text-blue-400',
    total: results.vocabularies.total,
    entries: results.vocabularies.items.map((word) => {
      const { main, reading } = splitJapanese(word.japanese);
      return {
        key: `v-${word.id}`,
        href: `/lessons/${word.lessonId}?focus=${word.id}`,
        node: (
          <div className="flex min-w-0 items-center gap-3">
            <div className="w-24 shrink-0 break-words">
              {reading && (
                <p className="text-xs text-muted-foreground">
                  {mark(reading, query)}
                </p>
              )}
              <p className="text-lg leading-tight font-bold">
                {mark(main, query)}
              </p>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm">{mark(word.vietnamese, query)}</p>
              <p className="truncate text-xs text-muted-foreground">
                {word.hanViet && (
                  <span className="mr-2 font-semibold text-blue-600 dark:text-blue-400">
                    {mark(word.hanViet, query)}
                  </span>
                )}
                {word.lessonTitle}
              </p>
            </div>
          </div>
        ),
      };
    }),
  };

  const kanji: Section = {
    id: 'kanji',
    title: 'Hán tự',
    heading: 'text-purple-600 dark:text-purple-400',
    total: results.kanjis.total,
    entries: results.kanjis.items.map((item) => ({
      key: `k-${item.id}`,
      href: `/kanji-lessons/${item.lessonId}?focus=${item.id}`,
      node: (
        <div className="flex min-w-0 items-center gap-3">
          <span className="w-12 shrink-0 text-center text-3xl leading-none font-bold">
            {mark(item.character, query)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm">
              {item.hanViet && (
                <span className="mr-2 font-bold text-purple-700 dark:text-purple-300">
                  {mark(item.hanViet, query)}
                </span>
              )}
              {mark(item.meaning, query)}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {[item.onYomi, item.kunYomi].filter(Boolean).join(' · ')}
              {' · '}
              {item.lessonTitle}
            </p>
          </div>
        </div>
      ),
    })),
  };

  const grammar: Section = {
    id: 'grammar',
    title: 'Ngữ pháp',
    heading: 'text-green-600 dark:text-green-400',
    total: results.grammars.total,
    entries: results.grammars.items.map((item) => ({
      key: `g-${item.id}`,
      href: `/?tab=grammar&focus=${item.id}`,
      node: (
        <div className="min-w-0 space-y-0.5">
          <p className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-sm font-bold text-green-800 dark:bg-green-950/60 dark:text-green-300">
              {mark(item.name, query)}
            </span>
            {item.groupName && (
              <span className="text-xs text-muted-foreground">
                {item.groupName}
              </span>
            )}
          </p>
          <p className="line-clamp-1 text-sm text-muted-foreground">
            {mark(item.usage, query)}
          </p>
          {item.matchedExample && (
            <p className="line-clamp-1 text-sm">
              {mark(item.matchedExample.japanese, query)}
              {item.matchedExample.vietnamese && (
                <span className="ml-2 text-muted-foreground">
                  {mark(item.matchedExample.vietnamese, query)}
                </span>
              )}
            </p>
          )}
        </div>
      ),
    })),
  };

  return [vocabulary, kanji, grammar].filter(
    (section) => section.entries.length > 0,
  );
}

export function ResultSections({
  sections,
  idPrefix,
  activeKey,
  onActivate,
  onPick,
  stale,
}: {
  sections: Section[];
  idPrefix: string;
  activeKey: string | null;
  onActivate: (key: string) => void;
  onPick: (entry: Entry) => void;
  /** Đang chờ kết quả mới: làm mờ kết quả cũ */
  stale?: boolean;
}) {
  return (
    <div
      role="listbox"
      aria-label="Kết quả tìm kiếm"
      className={cn(
        'space-y-4 transition-opacity',
        stale && 'pointer-events-none opacity-50',
      )}
    >
      {sections.map((section) => (
        <div key={section.id} role="group" aria-label={section.title}>
          <p
            className={cn(
              'px-3 pb-1 text-xs font-semibold tracking-wide uppercase',
              section.heading,
            )}
          >
            {section.title} ({section.total})
          </p>
          {section.entries.map((entry) => (
            <Link
              key={entry.key}
              id={`${idPrefix}-${entry.key}`}
              href={entry.href}
              role="option"
              aria-selected={entry.key === activeKey}
              onClick={() => onPick(entry)}
              onMouseMove={() => onActivate(entry.key)}
              className={cn(
                'block rounded-xl px-3 py-2 transition-colors',
                entry.key === activeKey && 'bg-muted',
              )}
            >
              {entry.node}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}
