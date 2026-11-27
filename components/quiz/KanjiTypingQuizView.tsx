'use client';

import { gradeKanji } from '@/lib/quizGrading';
import { Kanji } from '@/types';
import { StudyMessage } from '@/components/StudyStates';
import { TypingQuiz } from './TypingQuiz';

export function KanjiTypingQuizView({
  kanjis,
  title = 'Bài kiểm tra Hán tự',
  subtitle = 'Gõ âm Hán Việt hoặc nghĩa',
  backHref = '/kanji-lessons',
  onRetake,
}: {
  kanjis: Kanji[];
  title?: string;
  subtitle?: string;
  backHref?: string;
  onRetake?: () => void;
}) {
  if (kanjis.length === 0) {
    return (
      <StudyMessage title="Chưa có chữ Hán" href={backHref} action="Quay lại" />
    );
  }

  return (
    <TypingQuiz
      theme="kanji"
      title={title}
      subtitle={subtitle}
      backHref={backHref}
      onRetake={onRetake}
      label="Nhập âm Hán Việt hoặc nghĩa của chữ"
      placeholder="Âm Hán Việt hoặc nghĩa..."
      items={kanjis.map((kanji) => ({
        id: kanji.id,
        prompt: (
          <p className="text-8xl font-black leading-none">{kanji.character}</p>
        ),
        answer: (
          <>
            <p className="text-lg font-bold">
              {[kanji.hanViet, kanji.meaning].filter(Boolean).join(' — ')}
            </p>
            <p className="text-xs text-muted-foreground">
              {[
                kanji.onYomi && `On: ${kanji.onYomi}`,
                kanji.kunYomi && `Kun: ${kanji.kunYomi}`,
              ]
                .filter(Boolean)
                .join(' | ')}
            </p>
          </>
        ),
        reviewTitle: kanji.character,
        reviewAnswer: [kanji.hanViet, kanji.meaning]
          .filter(Boolean)
          .join(' — '),
        check: (input) => gradeKanji(input, kanji),
      }))}
    />
  );
}
