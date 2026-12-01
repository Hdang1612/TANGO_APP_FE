'use client';

import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { SpeakButton } from '@/components/SpeakButton';
import { Button } from '@/components/ui/button';
import {
  countStatus,
  HistoryRecord,
  QuestionStatus,
  recordResult,
} from '@/lib/quizHistory';
import { shuffle } from '@/lib/shuffle';
import { cn } from '@/lib/utils';
import { QuizHeader } from './QuizHeader';
import { QuizResult } from './QuizResult';

export interface SentenceItem {
  id: string;
  pattern: string;
  sentence: string;
  meaning?: string;
  chunks: string[];
}

const MAX_QUESTIONS = 20;

interface SentenceQuizProps {
  items: SentenceItem[];
  title: string;
  backHref: string;
}

export function SentenceQuiz(props: SentenceQuizProps) {
  const [round, setRound] = useState(0);
  return (
    <Round
      key={round}
      {...props}
      onRetry={() => setRound((value) => value + 1)}
    />
  );
}

/** Trộn các mảnh, tránh ra đúng thứ tự ban đầu */
function deal(items: SentenceItem[]) {
  return shuffle(items)
    .slice(0, MAX_QUESTIONS)
    .map((item) => {
      const tiles = item.chunks.map((text, key) => ({ key, text }));
      let pool = shuffle(tiles);
      if (pool.map((tile) => tile.text).join('') === item.chunks.join('')) {
        pool = [...pool.slice(1), pool[0]];
      }
      return { ...item, pool };
    });
}

type Feedback = 'idle' | 'correct' | 'wrong' | 'revealed';

function Round({
  items,
  title,
  backHref,
  onRetry,
}: SentenceQuizProps & { onRetry: () => void }) {
  const [questions] = useState(() => deal(items));
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback>('idle');
  const [history, setHistory] = useState<HistoryRecord[]>([]);

  const total = questions.length;
  const question = questions[index];

  if (!question) {
    const review = history.filter((record) => record.status !== 'correct');
    return (
      <QuizResult
        theme="grammar"
        correct={countStatus(history, 'correct')}
        total={total}
        wrong={countStatus(history, 'wrong')}
        skipped={countStatus(history, 'skipped')}
        backHref={backHref}
        onRetry={onRetry}
      >
        {review.length > 0 && (
          <ul className="divide-y rounded-2xl border bg-card">
            {review.map((record) => (
              <li key={record.index} className="px-5 py-3">
                <p className="font-medium">
                  {questions[record.index].sentence}
                </p>
                <p className="text-xs text-muted-foreground">
                  {questions[record.index].pattern}
                </p>
              </li>
            ))}
          </ul>
        )}
      </QuizResult>
    );
  }

  const textOf = (key: number) => question.chunks[key];
  const locked = feedback === 'correct' || feedback === 'revealed';
  const save = (status: QuestionStatus) =>
    setHistory((previous) =>
      recordResult(previous, { index, status, userAnswer: '' }),
    );

  const toggle = (key: number) => {
    if (locked) return;
    setFeedback('idle');
    setChosen((value) =>
      value.includes(key)
        ? value.filter((item) => item !== key)
        : [...value, key],
    );
  };

  const check = () => {
    const correct = chosen.map(textOf).join('') === question.chunks.join('');
    save(correct ? 'correct' : 'wrong');
    setFeedback(correct ? 'correct' : 'wrong');
  };

  const reveal = () => {
    save('skipped');
    setFeedback('revealed');
  };

  const next = () => {
    setIndex((value) => value + 1);
    setChosen([]);
    setFeedback('idle');
  };

  const chip =
    'cursor-pointer rounded-xl border-2 bg-card px-3 py-2 text-lg font-medium shadow-sm transition-all disabled:cursor-default';

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <QuizHeader
        title={title}
        subtitle="Sắp xếp câu"
        backHref={backHref}
        theme="grammar"
        current={index + 1}
        total={total}
        score={countStatus(history, 'correct')}
        answered={history.length}
      />

      <div
        key={question.id}
        className="card-in-next space-y-4 rounded-3xl border bg-card p-4 shadow-lg md:p-6"
      >
        <div className="text-center">
          <p className="text-xs font-semibold text-green-600 dark:text-green-400">
            {question.pattern}
          </p>
          <p className="mt-1 text-lg font-bold">
            {question.meaning || 'Ghép thành câu hoàn chỉnh'}
          </p>
        </div>

        <div
          aria-label="Câu bạn đang ghép"
          className={cn(
            'flex min-h-28 flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed p-3',
            feedback === 'correct' &&
              'border-green-500 bg-green-50 dark:bg-green-950/30',
            feedback === 'wrong' &&
              'tq-shake border-red-500 bg-red-50 dark:bg-red-950/30',
          )}
        >
          {chosen.map((key) => (
            <button
              key={key}
              type="button"
              disabled={locked}
              onClick={() => toggle(key)}
              className={cn(chip, 'pop')}
            >
              {textOf(key)}
            </button>
          ))}
        </div>

        <div className="flex min-h-14 flex-wrap justify-center gap-2">
          {question.pool.map((tile) => {
            const used = chosen.includes(tile.key);
            return (
              <button
                key={tile.key}
                type="button"
                disabled={used || locked}
                onClick={() => toggle(tile.key)}
                className={cn(chip, used && 'opacity-25')}
              >
                {tile.text}
              </button>
            );
          })}
        </div>

        <div aria-live="polite">
          {locked && (
            <div className="pop flex items-start gap-3 rounded-xl border bg-muted p-4">
              {feedback === 'correct' && (
                <CheckCircle2 className="size-6 shrink-0 text-green-600" />
              )}
              <p className="min-w-0 flex-1 text-lg font-bold">
                {question.sentence}
              </p>
              <SpeakButton text={question.sentence} className="text-xl" />
            </div>
          )}
          {feedback === 'wrong' && (
            <p className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400">
              <XCircle className="size-5" />
              Chưa đúng, chạm vào mảnh để gỡ ra rồi thử lại.
            </p>
          )}
        </div>

        {locked ? (
          <Button
            size="lg"
            className="h-11 w-full bg-green-600 text-white hover:bg-green-700"
            onClick={next}
          >
            {index === total - 1 ? 'Xem kết quả' : 'Tiếp'}
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button
              size="lg"
              variant="ghost"
              className="h-11 text-muted-foreground"
              onClick={reveal}
            >
              Xem đáp án
            </Button>
            <Button
              size="lg"
              className="h-11 flex-1 bg-green-600 text-white hover:bg-green-700"
              disabled={chosen.length !== question.chunks.length}
              onClick={check}
            >
              Kiểm tra
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
