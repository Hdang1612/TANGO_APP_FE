'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Home, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Confetti } from './Confetti';
import { QUIZ_THEMES, QuizTheme } from './themes';

const PASS_PERCENT = 80;
const COUNT_MS = 900;

/** Số chạy từ 0 lên đích */
function useCountUp(target: number) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const startedAt = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(1, (now - startedAt) / COUNT_MS);
      setValue(Math.round(target * progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    // Tab bị ẩn thì khung hình không chạy, vẫn phải ra đúng số
    const timer = setTimeout(() => setValue(target), COUNT_MS + 100);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [target]);

  return value;
}

export function QuizResult({
  theme,
  correct,
  total,
  wrong,
  skipped,
  backHref,
  onRetry,
  children,
}: {
  theme: QuizTheme;
  correct: number;
  total: number;
  wrong?: number;
  skipped?: number;
  backHref: string;
  onRetry: () => void;
  children?: React.ReactNode;
}) {
  const style = QUIZ_THEMES[theme];
  const percent = Math.round((correct / total) * 100);
  const shown = useCountUp(correct);
  const passed = percent >= PASS_PERCENT;

  const stats = [
    {
      label: 'Đúng',
      value: correct,
      tone: 'text-green-600 dark:text-green-400',
    },
    { label: 'Sai', value: wrong, tone: 'text-red-600 dark:text-red-400' },
    {
      label: 'Bỏ qua',
      value: skipped,
      tone: 'text-amber-600 dark:text-amber-400',
    },
  ].filter((item) => item.value !== undefined);

  return (
    <div className="mx-auto max-w-xl space-y-5 py-4">
      {correct === total && <Confetti />}
      <div className="rise relative flex flex-col items-center rounded-3xl border bg-card px-6 py-8 text-center shadow-xl">
        {passed && (
          <span className="stamp absolute right-4 top-4 flex size-20 items-center justify-center rounded-full border-4 border-red-500 text-xl font-bold text-red-500">
            合格
          </span>
        )}
        <h2 className={cn('mt-8 text-xl font-bold md:text-2xl', style.text)}>
          Hoàn thành!
        </h2>
        <p
          className="mt-4 text-5xl font-black md:text-6xl tabular-nums"
          aria-label={`${correct} trên ${total}`}
        >
          {shown}
          <span className="text-2xl text-muted-foreground md:text-3xl">
            {' '}
            / {total}
          </span>
        </p>
        <p className="mt-1 font-semibold text-muted-foreground">
          Chính xác {percent}%
        </p>
        <p className="mt-3">
          {percent === 100
            ? 'Xuất sắc! Đúng tất cả 🏆'
            : passed
              ? 'Đạt rồi! Tiếp tục giữ phong độ nhé 👍'
              : 'Cố lên, ôn lại rồi thử lần nữa nhé 💪'}
        </p>

        <div className="mt-6 flex w-full gap-3">
          {stats.map((item) => (
            <div key={item.label} className="flex-1 rounded-xl bg-muted p-3">
              <div className={cn('text-2xl font-bold', item.tone)}>
                {item.value}
              </div>
              <div className="text-xs text-muted-foreground">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            size="lg"
            className={cn('h-11 gap-2 px-5', style.solid)}
            onClick={onRetry}
          >
            <RotateCcw className="size-4" />
            Làm lại
          </Button>
          <Link href={backHref}>
            <Button size="lg" variant="outline" className="h-11 gap-2 px-5">
              <Home className="size-4" />
              Quay lại
            </Button>
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
}
