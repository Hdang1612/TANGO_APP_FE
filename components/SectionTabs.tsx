'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SectionId, SECTIONS } from '@/lib/sections';
import { cn } from '@/lib/utils';

// Nhớ tab trước để gạch chân vẫn trượt khi sang trang khác
let lastIndex: number | null = null;

/** Thanh tab trên máy tính. Điện thoại dùng BottomNav */
export function SectionTabs({ active }: { active: SectionId }) {
  const index = SECTIONS.findIndex((section) => section.id === active);
  const [shown, setShown] = useState(() => lastIndex ?? index);

  useEffect(() => {
    lastIndex = index;
    const frame = requestAnimationFrame(() => setShown(index));
    return () => cancelAnimationFrame(frame);
  }, [index]);

  return (
    <nav aria-label="Mục học" className="hidden border-b md:block">
      <div className="relative -mb-px grid max-w-md grid-cols-3">
        {SECTIONS.map(({ id, label, href, icon: Icon, text, soft }) => (
          <Link
            key={id}
            href={href}
            aria-current={id === active ? 'page' : undefined}
            className={cn(
              'flex items-center justify-center gap-2 rounded-t-lg py-3 text-sm font-semibold transition-colors',
              id === active
                ? [text, soft]
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        ))}
        <span
          aria-hidden
          className={cn(
            'absolute bottom-0 left-0 h-0.5 w-1/3 rounded-full transition-[translate,background-color] duration-300 ease-out',
            SECTIONS[index].bar,
          )}
          style={{ translate: `${shown * 100}% 0` }}
        />
      </div>
    </nav>
  );
}
