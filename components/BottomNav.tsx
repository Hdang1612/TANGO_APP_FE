'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { SectionId, SECTIONS } from '@/lib/sections';
import { cn } from '@/lib/utils';

// Chỉ hiện ở trang danh sách và trang bài học, không chen vào lúc đang học
const SHOWN_ON =
  /^\/$|^\/kanji-lessons$|^\/(lessons|kanji-lessons)\/(?!create$)[^/]+$/;

function Nav() {
  const pathname = usePathname();
  const tab = useSearchParams().get('tab');
  if (!SHOWN_ON.test(pathname)) return null;

  const active: SectionId = pathname.startsWith('/kanji-lessons')
    ? 'kanji'
    : tab === 'grammar'
      ? 'grammar'
      : 'vocabulary';

  return (
    <>
      {/* Chừa chỗ để thanh không che nội dung cuối trang */}
      <div aria-hidden className="h-20 md:hidden" />
      <nav
        aria-label="Mục học"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t bg-card/90 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        {SECTIONS.map(({ id, label, href, icon: Icon, text, soft }) => (
          <Link
            key={id}
            href={href}
            aria-current={id === active ? 'page' : undefined}
            className={cn(
              'flex flex-col items-center gap-0.5 py-2 text-xs font-semibold transition-colors',
              id === active ? text : 'text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'flex h-7 w-14 items-center justify-center rounded-full transition-all duration-300 active:scale-90',
                id === active && soft,
              )}
            >
              <Icon className="size-5" />
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

export function BottomNav() {
  return (
    <Suspense fallback={null}>
      <Nav />
    </Suspense>
  );
}
