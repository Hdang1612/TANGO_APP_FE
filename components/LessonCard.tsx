'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Edit2, Layers, Presentation, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Lesson } from '@/types';

const STYLES = {
  vocabulary: {
    base: '/lessons',
    stripe: 'from-blue-400 to-blue-600',
    glyph: 'text-blue-600/10 dark:text-blue-400/15',
    pill: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary:
      'border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-900',
  },
  kanji: {
    base: '/kanji-lessons',
    stripe: 'from-purple-400 to-purple-600',
    glyph: 'text-purple-600/10 dark:text-purple-400/15',
    pill: 'bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300',
    primary: 'bg-purple-600 text-white hover:bg-purple-700',
    secondary:
      'border-purple-200 hover:bg-purple-50 hover:text-purple-700 dark:border-purple-900',
  },
};

export function LessonCard({
  lesson,
  kind,
  index,
  isAdmin,
  onDelete,
}: {
  lesson: Lesson;
  kind: keyof typeof STYLES;
  index: number;
  isAdmin: boolean;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  const style = STYLES[kind];
  const href = `${style.base}/${lesson.id}`;
  const kanjis = lesson.kanjis || [];
  const count =
    kind === 'kanji' ? kanjis.length : lesson.vocabularies?.length || 0;
  // Chữ Nhật đầu tiên của bài làm hình nền mờ
  const glyph =
    kind === 'kanji'
      ? kanjis[0]?.character
      : lesson.vocabularies?.[0]?.japanese.trim().charAt(0);

  return (
    // Lớp bọc chạy hiệu ứng vào, để không đè lên hiệu ứng nhấc thẻ
    <div className="rise" style={{ animationDelay: `${index * 60}ms` }}>
      <Card
        onClick={() => router.push(href)}
        className="group relative h-full gap-0 overflow-hidden rounded-2xl py-0 cursor-pointer hover:shadow-xl"
      >
        <div className={cn('h-1.5 bg-linear-to-r', style.stripe)} />
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute right-2 top-8 select-none text-8xl font-bold leading-none transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6',
            style.glyph,
          )}
        >
          {glyph}
        </span>

        <div className="relative flex-1 space-y-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-lg font-semibold">
              <Link href={href} onClick={(e) => e.stopPropagation()}>
                {lesson.title}
              </Link>
            </h3>
            {isAdmin && (
              <div
                className="card-actions flex shrink-0 gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                <Link href={`${href}/edit`}>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Chỉnh sửa bài học"
                    title="Chỉnh sửa bài học"
                    className="text-muted-foreground"
                  >
                    <Edit2 className="size-4" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Xóa bài học"
                  title="Xóa bài học"
                  className="text-muted-foreground hover:text-red-600"
                  onClick={() => onDelete(lesson.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            )}
          </div>

          <p className="line-clamp-2 h-10 text-sm text-muted-foreground">
            {lesson.description}
          </p>

          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
                style.pill,
              )}
            >
              <Layers className="size-3.5" />
              {count} {kind === 'kanji' ? 'chữ Hán' : 'từ'}
            </span>
            {kind === 'kanji' && (
              <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                {kanjis
                  .slice(0, 3)
                  .map((item) => item.character)
                  .join(' ')}
                {kanjis.length > 3 && ' …'}
              </span>
            )}
          </div>
        </div>

        <div
          className="relative flex gap-2 border-t p-3"
          onClick={(e) => e.stopPropagation()}
        >
          <Link href={`${href}/study`} className="flex-1">
            <Button size="lg" className={cn('w-full gap-2', style.primary)}>
              <Presentation className="size-4" />
              Flashcard
            </Button>
          </Link>
          <Link href={`${href}/quiz`} className="flex-1">
            <Button
              size="lg"
              variant="outline"
              className={cn('w-full gap-2', style.secondary)}
            >
              <BookOpen className="size-4" />
              Trắc nghiệm
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
