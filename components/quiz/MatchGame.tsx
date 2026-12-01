'use client';

import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { StudyMessage } from '@/components/StudyStates';
import { chunkEvenly } from '@/lib/chunkEvenly';
import { shuffle } from '@/lib/shuffle';
import { splitJapanese } from '@/lib/splitJapanese';
import { cn } from '@/lib/utils';
import { Vocabulary } from '@/types';
import { QuizHeader } from './QuizHeader';
import { QuizResult } from './QuizResult';
import { QUIZ_THEMES } from './themes';

const PAIRS_PER_ROUND = 6;
const WRONG_MS = 600;
const NEXT_ROUND_MS = 700;

type Side = 'japanese' | 'vietnamese';
type Pick = { side: Side; id: string };

interface MatchProps {
  words: Vocabulary[];
  title: string;
  backHref: string;
}

export function MatchGame(props: MatchProps) {
  const [game, setGame] = useState(0);

  if (props.words.length < 2) {
    return (
      <StudyMessage
        title="Cần ít nhất 2 từ để ghép cặp"
        href={props.backHref}
        action="Quay lại"
      />
    );
  }

  return (
    <Game key={game} {...props} onRetry={() => setGame((value) => value + 1)} />
  );
}

/** Mỗi lượt trộn riêng hai cột */
function dealRounds(words: Vocabulary[]) {
  return chunkEvenly(shuffle(words), PAIRS_PER_ROUND).map((round) => ({
    japanese: shuffle(round),
    vietnamese: shuffle(round),
  }));
}

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

function Game({
  words,
  title,
  backHref,
  onRetry,
}: MatchProps & { onRetry: () => void }) {
  const [rounds] = useState(() => dealRounds(words));
  const [roundIndex, setRoundIndex] = useState(0);
  const [picked, setPicked] = useState<Pick | null>(null);
  const [wrong, setWrong] = useState<Pick[]>([]);
  const [done, setDone] = useState<Record<Side, string[]>>({
    japanese: [],
    vietnamese: [],
  });
  const [missed, setMissed] = useState<string[]>([]);
  const [seconds, setSeconds] = useState(0);

  const total = words.length;
  const matched = done.japanese.length;
  const finished = matched === total;
  const round = rounds[roundIndex];
  const roundDone = round.japanese.every((word) =>
    done.japanese.includes(word.id),
  );

  useEffect(() => {
    if (finished) return;
    const startedAt = Date.now();
    const timer = setInterval(
      () => setSeconds(Math.round((Date.now() - startedAt) / 1000)),
      500,
    );
    return () => clearInterval(timer);
  }, [finished]);

  useEffect(() => {
    if (wrong.length === 0) return;
    const timer = setTimeout(() => setWrong([]), WRONG_MS);
    return () => clearTimeout(timer);
  }, [wrong]);

  useEffect(() => {
    if (!roundDone || roundIndex === rounds.length - 1) return;
    const timer = setTimeout(
      () => setRoundIndex((value) => value + 1),
      NEXT_ROUND_MS,
    );
    return () => clearTimeout(timer);
  }, [roundDone, roundIndex, rounds.length]);

  const choose = (side: Side, id: string) => {
    if (wrong.length) return;
    if (!picked || picked.side === side) {
      setPicked(picked?.id === id ? null : { side, id });
      return;
    }

    const japaneseId = side === 'japanese' ? id : picked.id;
    const vietnameseId = side === 'vietnamese' ? id : picked.id;
    const find = (wordId: string) => words.find((word) => word.id === wordId);
    // Hai từ trùng nghĩa thì ghép với ô nào cũng đúng
    if (find(japaneseId)?.vietnamese === find(vietnameseId)?.vietnamese) {
      setDone((value) => ({
        japanese: [...value.japanese, japaneseId],
        vietnamese: [...value.vietnamese, vietnameseId],
      }));
    } else {
      setWrong([picked, { side, id }]);
      setMissed((value) =>
        value.includes(japaneseId) ? value : [...value, japaneseId],
      );
    }
    setPicked(null);
  };

  if (finished) {
    return (
      <QuizResult
        theme="vocabulary"
        correct={total - missed.length}
        total={total}
        wrong={missed.length}
        backHref={backHref}
        onRetry={onRetry}
      >
        <p className="flex items-center justify-center gap-2 rounded-2xl border bg-card p-4 font-semibold">
          <Timer className="size-5" />
          Thời gian: {formatTime(seconds)}
        </p>
      </QuizResult>
    );
  }

  const tile = (side: Side, word: Vocabulary) => {
    const matchedTile = done[side].includes(word.id);
    const isPicked = picked?.side === side && picked.id === word.id;
    const isWrong = wrong.some(
      (item) => item.side === side && item.id === word.id,
    );
    const { main, reading } = splitJapanese(word.japanese);

    return (
      <button
        key={word.id}
        type="button"
        disabled={matchedTile}
        aria-pressed={isPicked}
        onClick={() => choose(side, word.id)}
        className={cn(
          'flex min-h-16 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 bg-card p-2 text-center break-words transition-all [overflow-wrap:anywhere]',
          !matchedTile && QUIZ_THEMES.vocabulary.option,
          isPicked && 'border-blue-600 ring-2 ring-blue-600/40',
          isWrong && 'tq-shake border-red-500 bg-red-50 dark:bg-red-950/40',
          matchedTile &&
            'cursor-default border-green-400 bg-green-50 opacity-40 dark:bg-green-950/40',
        )}
      >
        {side === 'japanese' ? (
          <>
            {reading && (
              <span className="text-xs text-muted-foreground">{reading}</span>
            )}
            <span className="text-lg font-bold">{main}</span>
          </>
        ) : (
          <span className="text-sm font-medium">{word.vietnamese}</span>
        )}
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <QuizHeader
        title={title}
        subtitle={`Ghép cặp · ${formatTime(seconds)}`}
        backHref={backHref}
        theme="vocabulary"
        current={matched}
        total={total}
        score={done.japanese.filter((id) => !missed.includes(id)).length}
        answered={matched}
      />
      <div key={roundIndex} className="card-in-next grid grid-cols-2 gap-3">
        <div className="space-y-3">
          {round.japanese.map((word) => tile('japanese', word))}
        </div>
        <div className="space-y-3">
          {round.vietnamese.map((word) => tile('vietnamese', word))}
        </div>
      </div>
    </div>
  );
}
