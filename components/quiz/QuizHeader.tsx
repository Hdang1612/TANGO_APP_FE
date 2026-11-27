import Link from 'next/link';
import { ArrowLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { QUIZ_THEMES, QuizTheme } from './themes';

export function QuizHeader({
  title,
  subtitle,
  backHref,
  theme,
  current,
  total,
  score,
  answered,
}: {
  title: string;
  subtitle: string;
  backHref: string;
  theme: QuizTheme;
  current: number;
  total: number;
  score: number;
  answered: number;
}) {
  const style = QUIZ_THEMES[theme];
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Link href={backHref}>
            <Button variant="ghost" size="icon-lg" aria-label="Quay lại">
              <ArrowLeft className="size-5" />
            </Button>
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold md:text-2xl">{title}</h1>
            <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-sm font-bold tabular-nums">
          <span
            aria-label={`${score} câu đúng`}
            className="flex items-center gap-1 text-green-600 dark:text-green-400"
          >
            <Check className="size-4" />
            {/* key đổi thì số nảy lên */}
            <span key={score} className="pop inline-block">
              {score}
            </span>
          </span>
          <span className={cn('rounded-full px-3 py-1.5', style.pill)}>
            {current} / {total}
          </span>
        </div>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            style.bar,
          )}
          style={{ width: `${(answered / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
