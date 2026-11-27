'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { QuizHeader } from './QuizHeader';
import { QuizResult } from './QuizResult';
import { QUIZ_THEMES, QuizTheme } from './themes';

const NEXT_MS = 1200;

export interface ChoiceQuestion {
  id: string;
  label: string;
  prompt: React.ReactNode;
  options: { content: React.ReactNode; correct: boolean }[];
}

interface ChoiceQuizProps {
  build: () => ChoiceQuestion[];
  /** Đổi giá trị này thì tạo đề mới */
  quizKey: string;
  theme: QuizTheme;
  title: string;
  subtitle: string;
  backHref: string;
  onRetake?: () => void;
}

export function ChoiceQuiz(props: ChoiceQuizProps) {
  const [round, setRound] = useState(0);
  return (
    <Round
      key={`${round}:${props.quizKey}`}
      {...props}
      onRetry={props.onRetake ?? (() => setRound((value) => value + 1))}
    />
  );
}

function Round({
  build,
  theme,
  title,
  subtitle,
  backHref,
  onRetry,
}: ChoiceQuizProps & { onRetry: () => void }) {
  const style = QUIZ_THEMES[theme];
  const [questions] = useState(build);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const total = questions.length;

  useEffect(() => {
    if (selected === null) return;
    const timer = setTimeout(() => {
      if (index === total - 1) return setFinished(true);
      setSelected(null);
      setIndex(index + 1);
    }, NEXT_MS);
    return () => clearTimeout(timer);
  }, [selected, index, total]);

  if (finished) {
    return (
      <QuizResult
        theme={theme}
        correct={score}
        total={total}
        wrong={total - score}
        backHref={backHref}
        onRetry={onRetry}
      />
    );
  }

  const question = questions[index];
  const choose = (choice: number) => {
    if (selected !== null) return;
    setSelected(choice);
    if (question.options[choice].correct) setScore((value) => value + 1);
  };

  return (
    <div className="mx-auto -mb-2 max-w-2xl space-y-4 overflow-x-clip pb-2">
      <QuizHeader
        title={title}
        subtitle={subtitle}
        backHref={backHref}
        theme={theme}
        current={index + 1}
        total={total}
        score={score}
        answered={index + (selected === null ? 0 : 1)}
      />

      <div key={question.id} className="card-in-next space-y-4">
        <div
          className={cn(
            'flex min-h-48 flex-col items-center justify-center gap-2 rounded-3xl border p-6 text-center shadow-lg',
            style.prompt,
          )}
        >
          <p
            className={cn(
              'text-xs font-semibold uppercase tracking-wider',
              style.text,
            )}
          >
            {question.label}
          </p>
          {question.prompt}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {question.options.map((option, i) => {
            const answered = selected !== null;
            const right = answered && option.correct;
            const wrong = answered && selected === i && !option.correct;
            return (
              <button
                key={i}
                type="button"
                disabled={answered}
                onClick={() => choose(i)}
                className={cn(
                  'flex min-h-16 items-center gap-3 rounded-2xl border-2 bg-card px-4 py-3 text-left transition-all',
                  !answered &&
                    cn('cursor-pointer active:scale-[0.98]', style.option),
                  right &&
                    'pop border-green-500 bg-green-100 dark:bg-green-950/60',
                  wrong &&
                    'tq-shake border-red-500 bg-red-100 dark:bg-red-950/60',
                  answered && !right && !wrong && 'opacity-50',
                )}
              >
                <span className="min-w-0 flex-1 break-words">
                  {option.content}
                </span>
                {right && (
                  <CheckCircle2
                    aria-label="Đáp án đúng"
                    className="size-6 shrink-0 text-green-600 dark:text-green-400"
                  />
                )}
                {wrong && (
                  <XCircle
                    aria-label="Bạn chọn sai"
                    className="size-6 shrink-0 text-red-600 dark:text-red-400"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
