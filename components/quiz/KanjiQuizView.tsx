'use client';

import { StudyMessage } from '@/components/StudyStates';
import { shuffle } from '@/lib/shuffle';
import { Kanji } from '@/types';
import { ChoiceQuestion, ChoiceQuiz } from './ChoiceQuiz';

function Option({ kanji }: { kanji: Kanji }) {
  return (
    <>
      <span className="block font-bold">{kanji.hanViet || kanji.meaning}</span>
      <span className="line-clamp-1 text-xs text-muted-foreground">
        {kanji.meaning}
      </span>
      {(kanji.onYomi || kanji.kunYomi) && (
        <span className="block text-xs text-purple-600 dark:text-purple-400">
          {[
            kanji.onYomi && `Âm On: ${kanji.onYomi}`,
            kanji.kunYomi && `Âm Kun: ${kanji.kunYomi}`,
          ]
            .filter(Boolean)
            .join(' · ')}
        </span>
      )}
    </>
  );
}

function buildQuestions(kanjis: Kanji[]): ChoiceQuestion[] {
  return shuffle(kanjis).map((kanji) => {
    const others = shuffle(kanjis.filter((item) => item.id !== kanji.id)).slice(
      0,
      3,
    );
    return {
      id: kanji.id,
      label: 'Chọn nghĩa và âm đọc của chữ Hán',
      prompt: (
        <p className="text-8xl font-bold leading-none">{kanji.character}</p>
      ),
      options: shuffle([kanji, ...others]).map((item) => ({
        content: <Option kanji={item} />,
        correct: item.id === kanji.id,
      })),
    };
  });
}

export function KanjiQuizView({
  kanjis,
  title = 'Bài kiểm tra Hán tự',
  subtitle = 'Trắc nghiệm Hán tự',
  backHref = '/kanji-lessons',
  onRetake,
}: {
  kanjis: Kanji[];
  title?: string;
  subtitle?: string;
  backHref?: string;
  onRetake?: () => void;
}) {
  if (kanjis.length < 2) {
    return (
      <StudyMessage
        title="Cần ít nhất 2 chữ Hán để làm trắc nghiệm"
        href={backHref}
        action="Quay lại"
      />
    );
  }

  return (
    <ChoiceQuiz
      build={() => buildQuestions(kanjis)}
      quizKey={kanjis.map((kanji) => kanji.id).join()}
      theme="kanji"
      title={title}
      subtitle={subtitle}
      backHref={backHref}
      onRetake={onRetake}
    />
  );
}
