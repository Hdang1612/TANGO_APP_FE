'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Send,
  SkipForward,
  XCircle,
} from 'lucide-react';
import { JapaneseInput } from '@/components/JapaneseInput';
import { Button } from '@/components/ui/button';
import {
  countStatus,
  HistoryRecord,
  nextUnanswered,
  QuestionStatus,
  recordResult,
} from '@/lib/quizHistory';
import { shuffle } from '@/lib/shuffle';
import { cn } from '@/lib/utils';
import { QuizHeader } from './QuizHeader';
import { QuizResult } from './QuizResult';
import { QUIZ_THEMES, QuizTheme } from './themes';

const NEXT_AFTER_CORRECT_MS = 3500;
const NEXT_AFTER_SKIP_MS = 1800;

export interface TypingItem {
  id: string;
  prompt: React.ReactNode;
  answer: React.ReactNode;
  /** Dùng cho danh sách ôn lại */
  reviewTitle: string;
  reviewAnswer: string;
  check: (input: string) => boolean;
}

interface TypingQuizProps {
  items: TypingItem[];
  theme: QuizTheme;
  title: string;
  subtitle: string;
  backHref: string;
  label: string;
  placeholder: string;
  /** Bật ô gõ romaji ra hiragana */
  japanese?: boolean;
  onRetake?: () => void;
}

export function TypingQuiz(props: TypingQuizProps) {
  const [round, setRound] = useState(0);
  // Đổi key thì mọi trạng thái về đầu và đề được trộn lại
  const key = `${round}:${props.items.map((item) => item.id).join()}`;
  return (
    <Round
      key={key}
      {...props}
      onRetry={props.onRetake ?? (() => setRound((value) => value + 1))}
    />
  );
}

type Feedback = 'idle' | 'correct' | 'wrong' | 'skipped';

function Round({
  items,
  theme,
  title,
  subtitle,
  backHref,
  label,
  placeholder,
  japanese,
  onRetry,
}: TypingQuizProps & { onRetry: () => void }) {
  const style = QUIZ_THEMES[theme];
  const [questions] = useState(() => shuffle(items));
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<Feedback>('idle');
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [showAnswer, setShowAnswer] = useState(false);
  const [finished, setFinished] = useState(false);
  const [paused, setPaused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const remaining = useRef(NEXT_AFTER_CORRECT_MS);

  const total = questions.length;
  const question = questions[index];
  const score = countStatus(history, 'correct');
  const statusOf = (i: number) =>
    history.find((record) => record.index === i)?.status;

  const goTo = useCallback((target: number) => {
    setIndex(target);
    setInput('');
    setFeedback('idle');
    setShowAnswer(false);
    setPaused(false);
  }, []);

  const advance = useCallback(() => {
    const next = nextUnanswered(history, index, total);
    if (next === null) setFinished(true);
    else goTo(next);
  }, [history, index, total, goTo]);

  const save = (status: QuestionStatus) =>
    setHistory((previous) =>
      recordResult(previous, { index, status, userAnswer: input.trim() }),
    );

  const submit = () => {
    if (feedback === 'correct' || feedback === 'skipped' || !input.trim()) {
      return;
    }
    const correct = question.check(input);
    save(correct ? 'correct' : 'wrong');
    setFeedback(correct ? 'correct' : 'wrong');
    if (correct) remaining.current = NEXT_AFTER_CORRECT_MS;
  };

  const skip = () => {
    if (feedback === 'correct' || feedback === 'skipped') return;
    save('skipped');
    setFeedback('skipped');
  };

  // Tự chuyển câu. Rời câu hoặc rời trang thì hẹn giờ tự hủy
  useEffect(() => {
    if (finished) return;
    if (feedback === 'skipped') {
      const timer = setTimeout(advance, NEXT_AFTER_SKIP_MS);
      return () => clearTimeout(timer);
    }
    if (feedback !== 'correct' || paused) return;
    const startedAt = Date.now();
    const timer = setTimeout(advance, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(
        500,
        remaining.current - (Date.now() - startedAt),
      );
    };
  }, [feedback, paused, finished, advance]);

  // Trả lời đúng rồi: bấm phím bất kỳ hoặc chạm vào chỗ trống để qua câu
  useEffect(() => {
    if (feedback !== 'correct' || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (!e.repeat && !e.isComposing && e.key !== 'Tab') advance();
    };
    const onPointer = (e: PointerEvent) => {
      // Nút, link tự xử lý; hộp kết quả để người dùng đọc
      if (!(e.target as Element).closest('button, a, [data-keep]')) advance();
    };
    const timer = setTimeout(() => {
      window.addEventListener('keydown', onKey);
      window.addEventListener('pointerdown', onPointer);
    }, 80);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointer);
    };
  }, [feedback, finished, advance]);

  useEffect(() => {
    if (finished) return;
    inputRef.current?.focus({ preventScroll: true });
    // Chỉ cuộn trong danh sách câu, không cuộn cả trang
    const list = navRef.current;
    const button = list?.children[index] as HTMLElement | undefined;
    if (!list || !button) return;
    const top = button.offsetTop - list.offsetTop;
    if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - 32) {
      list.scrollTo({ top: top - 4, behavior: 'smooth' });
    }
  }, [index, finished]);

  if (finished) {
    const review = history
      .filter((record) => record.status !== 'correct')
      .sort((a, b) => a.index - b.index);

    return (
      <QuizResult
        theme={theme}
        correct={score}
        total={total}
        wrong={countStatus(history, 'wrong')}
        skipped={countStatus(history, 'skipped')}
        backHref={backHref}
        onRetry={onRetry}
      >
        {review.length > 0 && (
          <div className="overflow-hidden rounded-2xl border bg-card">
            <h3 className="border-b px-5 py-3 text-sm font-semibold">
              Cần ôn lại: {review.length} câu
            </h3>
            <ul className="divide-y">
              {review.map((record) => (
                <li
                  key={record.index}
                  className="flex items-center gap-3 px-5 py-3"
                >
                  {record.status === 'wrong' ? (
                    <XCircle
                      aria-label="Sai"
                      className="size-4 shrink-0 text-red-500"
                    />
                  ) : (
                    <SkipForward
                      aria-label="Bỏ qua"
                      className="size-4 shrink-0 text-amber-500"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {questions[record.index].reviewTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Đáp án:{' '}
                      <span className="font-semibold text-foreground">
                        {questions[record.index].reviewAnswer}
                      </span>
                      {record.userAnswer && (
                        <span className="ml-2 text-red-500">
                          bạn nhập: {record.userAnswer}
                        </span>
                      )}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      goTo(record.index);
                      setFinished(false);
                    }}
                  >
                    Làm lại
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </QuizResult>
    );
  }

  const inputProps = {
    placeholder,
    readOnly: feedback === 'correct' || feedback === 'skipped',
    'aria-invalid': feedback === 'wrong',
    enterKeyHint: 'send' as const,
    onKeyDown: (e: React.KeyboardEvent) => {
      // Enter để chọn chữ trong bộ gõ tiếng Nhật thì chưa nộp
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter' && feedback !== 'correct') submit();
    },
    className: cn(
      'w-full min-w-0 rounded-xl border-2 bg-card px-4 py-3 text-lg font-medium outline-none transition-colors',
      feedback === 'correct'
        ? 'border-green-500 bg-green-50 dark:bg-green-950/30'
        : feedback === 'wrong'
          ? 'border-red-500 bg-red-50 dark:bg-red-950/30'
          : style.focus,
    ),
  };
  const changeInput = (value: string) => {
    setInput(value);
    if (feedback === 'wrong') setFeedback('idle');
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
        answered={history.length}
      />

      <div
        key={question.id}
        className="card-in-next overflow-hidden rounded-3xl border bg-card shadow-lg"
      >
        <div
          className={cn(
            'flex min-h-48 flex-col items-center justify-center gap-2 border-b p-6 text-center',
            style.prompt,
          )}
        >
          <p
            className={cn(
              'text-xs font-semibold uppercase tracking-wider',
              style.text,
            )}
          >
            {label}
          </p>
          {question.prompt}
        </div>

        <div className="space-y-4 p-5 md:p-6">
          <div className={cn('flex gap-2', feedback === 'wrong' && 'tq-shake')}>
            {japanese ? (
              <JapaneseInput
                {...inputProps}
                inputRef={inputRef}
                value={input}
                onValueChange={changeInput}
              />
            ) : (
              <input
                {...inputProps}
                ref={inputRef}
                value={input}
                onChange={(e) => changeInput(e.target.value)}
              />
            )}
            {feedback === 'correct' ? (
              <Button
                className="h-auto self-stretch rounded-xl bg-green-600 px-4 text-white hover:bg-green-700"
                onClick={advance}
              >
                Tiếp
              </Button>
            ) : (
              <Button
                aria-label="Trả lời"
                className={cn('h-13 w-13 shrink-0 rounded-xl', style.solid)}
                onClick={submit}
                // Giữ bàn phím điện thoại không bị đóng
                onMouseDown={(e) => e.preventDefault()}
              >
                <Send className="size-5" />
              </Button>
            )}
          </div>

          <div aria-live="polite">
            {feedback === 'correct' && (
              <div
                data-keep
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setPaused(true);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') setPaused(false);
                }}
                className="pop overflow-hidden rounded-xl border border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-950/40"
              >
                <div className="flex items-start gap-3 p-4">
                  <CheckCircle2 className="size-6 shrink-0 text-green-600 dark:text-green-400" />
                  <div className="min-w-0">
                    <p className="font-bold text-green-800 dark:text-green-300">
                      Chính xác!
                    </p>
                    {question.answer}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {paused
                        ? 'Đã tạm dừng'
                        : 'Bấm phím bất kỳ hoặc chạm chỗ trống để qua câu'}
                    </p>
                  </div>
                </div>
                <div
                  className="countdown h-1 bg-green-500"
                  style={{
                    animationDuration: `${NEXT_AFTER_CORRECT_MS}ms`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                />
              </div>
            )}
            {feedback === 'wrong' && (
              <p className="flex items-center gap-2 text-sm font-medium text-red-600 dark:text-red-400">
                <XCircle className="size-5" />
                Chưa đúng, thử lại nhé.
              </p>
            )}
            {(showAnswer || feedback === 'skipped') &&
              feedback !== 'correct' && (
                <div className="rise mt-3 rounded-xl border bg-muted p-4">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Đáp án
                  </p>
                  {question.answer}
                </div>
              )}
          </div>

          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              className="gap-1.5 text-muted-foreground"
              onClick={() => setShowAnswer((value) => !value)}
            >
              {showAnswer ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
              {showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}
            </Button>
            <Button
              variant="ghost"
              className="gap-1.5 text-muted-foreground"
              onClick={skip}
              disabled={feedback === 'correct' || feedback === 'skipped'}
            >
              Bỏ qua
              <SkipForward className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border bg-card p-3">
        <p className="px-1 text-xs font-semibold text-muted-foreground">
          Danh sách câu hỏi ({total})
        </p>
        <div
          ref={navRef}
          className="grid max-h-24 grid-cols-8 gap-1.5 overflow-y-auto p-0.5 sm:grid-cols-10"
        >
          {questions.map((item, i) => {
            const status = statusOf(i);
            return (
              <button
                key={item.id}
                type="button"
                aria-current={i === index ? 'step' : undefined}
                aria-label={`Câu ${i + 1}`}
                disabled={status === 'correct'}
                onClick={() => {
                  if (i !== index) goTo(i);
                }}
                className={cn(
                  'h-8 cursor-pointer rounded-lg border text-xs font-bold transition-colors disabled:cursor-default',
                  status === 'correct' &&
                    'border-green-300 bg-green-100 text-green-700 dark:border-green-800 dark:bg-green-950/60 dark:text-green-300',
                  status === 'wrong' &&
                    'border-red-300 bg-red-100 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300',
                  status === 'skipped' &&
                    'border-amber-300 bg-amber-100 text-amber-700 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
                  !status && 'bg-muted',
                  i === index && !status && style.current,
                  i === index && 'ring-2 ring-ring',
                )}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Nhấn Enter để trả lời · Chấp nhận đáp án gần đúng
      </p>
    </div>
  );
}
