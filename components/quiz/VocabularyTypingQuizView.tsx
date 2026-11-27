'use client';

import { gradeVocabulary } from '@/lib/quizGrading';
import { Vocabulary } from '@/types';
import { StudyMessage } from '@/components/StudyStates';
import { TypingQuiz } from './TypingQuiz';

export function VocabularyTypingQuizView({
  words,
  title = 'Bài kiểm tra Từ vựng',
  subtitle = 'Gõ từ vựng tiếng Nhật',
  backHref = '/',
  onRetake,
}: {
  words: Vocabulary[];
  title?: string;
  subtitle?: string;
  backHref?: string;
  onRetake?: () => void;
}) {
  if (words.length === 0) {
    return (
      <StudyMessage title="Chưa có từ vựng" href={backHref} action="Quay lại" />
    );
  }

  return (
    <TypingQuiz
      theme="vocabulary"
      title={title}
      subtitle={subtitle}
      backHref={backHref}
      onRetake={onRetake}
      japanese
      label="Nghĩa tiếng Việt → nhập tiếng Nhật"
      placeholder="Nhập từ tiếng Nhật..."
      items={words.map((word) => ({
        id: word.id,
        prompt: (
          <>
            <p className="text-3xl font-bold md:text-4xl">{word.vietnamese}</p>
            {word.hanViet && (
              <p className="text-sm italic text-muted-foreground">
                ({word.hanViet})
              </p>
            )}
          </>
        ),
        answer: <p className="text-xl font-bold">{word.japanese}</p>,
        reviewTitle: word.vietnamese,
        reviewAnswer: word.japanese,
        check: (input) => gradeVocabulary(input, word.japanese),
      }))}
    />
  );
}
