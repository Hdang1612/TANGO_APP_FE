'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  RotateCw,
  Shuffle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const THEMES = {
  vocabulary: {
    solid: 'bg-blue-600 text-white hover:bg-blue-700',
    bar: 'bg-blue-500',
    pill: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    front: 'bg-card',
    back: 'bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-900',
  },
  kanji: {
    solid: 'bg-purple-600 text-white hover:bg-purple-700',
    bar: 'bg-purple-500',
    pill: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    front: 'bg-card',
    back: 'bg-purple-50 border-purple-200 dark:bg-purple-950 dark:border-purple-900',
  },
};

// Kéo ngang quá mức này thì chuyển thẻ
const SWIPE_DISTANCE = 80;
const FACE =
  'absolute inset-0 flex flex-col overflow-y-auto rounded-3xl border p-6 [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';

export interface Flashcard {
  id: string;
  front: React.ReactNode;
  back: React.ReactNode;
}

function shuffle(length: number): number[] {
  const order = Array.from({ length }, (_, index) => index);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function FlashcardDeck({
  title,
  subtitle,
  backHref,
  lessonHref,
  theme,
  cards,
}: {
  title: string;
  subtitle: string;
  backHref: string;
  lessonHref: string;
  theme: keyof typeof THEMES;
  cards: Flashcard[];
}) {
  const style = THEMES[theme];
  const [position, setPosition] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [done, setDone] = useState(false);
  const [order, setOrder] = useState<number[] | null>(null);
  const [dragX, setDragX] = useState(0);
  // Chỉ bật hiệu ứng kéo về khi vuốt chưa đủ để chuyển thẻ
  const [springBack, setSpringBack] = useState(false);
  const drag = useRef<{ x: number; y: number; active: boolean } | null>(null);
  const swiped = useRef(false);

  const index = Math.min(position, cards.length - 1);
  const card = cards[order?.[index] ?? index] ?? cards[index];
  const last = index === cards.length - 1;

  const next = useCallback(() => {
    setFlipped(false);
    if (last) return setDone(true);
    setDirection('next');
    setPosition(index + 1);
  }, [index, last]);

  const prev = useCallback(() => {
    if (index === 0) return;
    setFlipped(false);
    setDirection('prev');
    setPosition(index - 1);
  }, [index]);

  const restart = (shuffled: boolean) => {
    setOrder(shuffled ? shuffle(cards.length) : null);
    setPosition(0);
    setFlipped(false);
    setDirection('next');
    setDone(false);
  };

  useEffect(() => {
    if (done) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === ' ' || e.key === 'Enter') {
        // Đang đứng trên nút hay link thì để phím bấm nút đó
        if ((e.target as Element).closest('button, a')) return;
        e.preventDefault();
        setFlipped((value) => !value);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [done, next, prev]);

  const handlePointerDown = (e: React.PointerEvent) => {
    swiped.current = false;
    if ((e.target as Element).closest('button')) return;
    drag.current = { x: e.clientX, y: e.clientY, active: false };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const start = drag.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (!start.active) {
      // Chỉ coi là vuốt khi đi ngang rõ ràng, để còn cuộn dọc được
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - start.y)) {
        return;
      }
      start.active = true;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDragX(dx);
  };

  const handlePointerEnd = (e: React.PointerEvent) => {
    const start = drag.current;
    drag.current = null;
    if (!start?.active) return;
    const dx = e.type === 'pointercancel' ? 0 : e.clientX - start.x;
    const toNext = dx <= -SWIPE_DISTANCE;
    const toPrev = dx >= SWIPE_DISTANCE && index > 0;
    // Chuyển thẻ thì đặt khung về giữa ngay, để không chồng lên hiệu ứng
    // trượt vào của thẻ mới
    setSpringBack(!toNext && !toPrev);
    setDragX(0);
    if (toNext) next();
    else if (toPrev) prev();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Link href={backHref}>
            <Button variant="ghost" size="icon-lg" aria-label="Quay lại">
              <ArrowLeft className="size-5" />
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold md:text-2xl">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant={order ? 'default' : 'outline'}
            size="icon-lg"
            aria-label="Trộn thẻ"
            aria-pressed={!!order}
            title={order ? 'Đang trộn. Bấm để về thứ tự gốc' : 'Trộn thẻ'}
            onClick={() => restart(!order)}
          >
            <Shuffle className="size-4" />
          </Button>
          <span
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-semibold tabular-nums',
              style.pill,
            )}
          >
            {index + 1} / {cards.length}
          </span>
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            style.bar,
          )}
          style={{
            width: `${((done ? cards.length : index + 1) / cards.length) * 100}%`,
          }}
        />
      </div>

      {done ? (
        <div className="rise flex flex-col items-center rounded-3xl border bg-card px-6 py-12 text-center">
          <span
            aria-hidden
            className="stamp flex size-28 items-center justify-center rounded-full border-4 border-red-500 text-6xl font-bold text-red-500"
          >
            完
          </span>
          <h2 className="mt-6 text-xl font-bold md:text-2xl">Hoàn thành!</h2>
          <p className="mt-1 text-muted-foreground">
            Bạn đã xem hết {cards.length} thẻ.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              size="lg"
              className={cn('gap-2', style.solid)}
              onClick={() => restart(!!order)}
            >
              <RotateCcw className="size-4" />
              Học lại
            </Button>
            <Button size="lg" variant="outline" onClick={() => restart(true)}>
              <Shuffle className="size-4" />
              Trộn và học lại
            </Button>
            <Link href={lessonHref}>
              <Button size="lg" variant="ghost">
                Về bài học
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Cắt phần thẻ lòi ra hai bên, nếu không Safari kéo giãn cả trang */}
          <div className="-mx-4 overflow-x-clip px-4">
            <div
              className="h-[min(460px,60dvh)] min-h-80 touch-pan-y select-none [perspective:1200px]"
              style={{
                translate: `${dragX}px 0`,
                rotate: `${dragX / 40}deg`,
                transition:
                  springBack && !dragX
                    ? 'translate 0.25s, rotate 0.25s'
                    : 'none',
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
            >
              <div key={card.id} className={`card-in-${direction} h-full`}>
                <div
                  className={cn(
                    'relative h-full cursor-pointer rounded-3xl shadow-xl transition-transform duration-500 [transform-style:preserve-3d]',
                    flipped && '[transform:rotateY(180deg)]',
                  )}
                  onClick={() => {
                    // Thả tay sau khi vuốt không tính là bấm lật
                    if (!swiped.current) setFlipped((value) => !value);
                  }}
                >
                  <div className={cn(FACE, style.front)} inert={flipped}>
                    <div className="m-auto flex w-full flex-col items-center gap-3 text-center">
                      {card.front}
                    </div>
                    <p className="flex items-center justify-center gap-2 pt-3 text-sm text-muted-foreground">
                      <RotateCw className="size-4" />
                      Bấm để lật
                    </p>
                  </div>
                  <div
                    className={cn(
                      FACE,
                      style.back,
                      '[transform:rotateY(180deg)]',
                    )}
                    inert={!flipped}
                  >
                    <div className="m-auto flex w-full flex-col items-center gap-4 text-center">
                      {card.back}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              size="lg"
              className="h-11 flex-1 gap-2"
              onClick={prev}
              disabled={index === 0}
            >
              <ChevronLeft className="size-5" />
              Trước
            </Button>
            <Button
              size="lg"
              className={cn('h-11 flex-1 gap-2', style.solid)}
              onClick={next}
            >
              {last ? 'Hoàn thành' : 'Tiếp'}
              {last ? (
                <Check className="size-5" />
              ) : (
                <ChevronRight className="size-5" />
              )}
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground [@media(hover:none)]:hidden">
            Phím ← → để chuyển thẻ, phím cách để lật
          </p>
          <p className="hidden text-center text-sm text-muted-foreground [@media(hover:none)]:block">
            Vuốt sang trái, phải để chuyển thẻ
          </p>
        </>
      )}
    </div>
  );
}
