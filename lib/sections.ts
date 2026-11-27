import { BookMarked, Brush, Languages } from 'lucide-react';

export type SectionId = 'vocabulary' | 'grammar' | 'kanji';

/** Ba mục chính. Viết đủ tên lớp để Tailwind nhận ra */
export const SECTIONS = [
  {
    id: 'vocabulary',
    label: 'Từ vựng',
    href: '/',
    icon: Languages,
    text: 'text-blue-600 dark:text-blue-400',
    bar: 'bg-blue-600 dark:bg-blue-400',
    soft: 'bg-blue-50 dark:bg-blue-950/40',
  },
  {
    id: 'grammar',
    label: 'Ngữ pháp',
    href: '/?tab=grammar',
    icon: BookMarked,
    text: 'text-green-600 dark:text-green-400',
    bar: 'bg-green-600 dark:bg-green-400',
    soft: 'bg-green-50 dark:bg-green-950/40',
  },
  {
    id: 'kanji',
    label: 'Hán tự',
    href: '/kanji-lessons',
    icon: Brush,
    text: 'text-purple-600 dark:text-purple-400',
    bar: 'bg-purple-600 dark:bg-purple-400',
    soft: 'bg-purple-50 dark:bg-purple-950/40',
  },
] as const;
