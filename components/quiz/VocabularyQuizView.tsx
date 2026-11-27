'use client';

import { StudyMessage } from '@/components/StudyStates';
import { shuffle } from '@/lib/shuffle';
import { cn } from '@/lib/utils';
import { Vocabulary } from '@/types';
import { ChoiceQuestion, ChoiceQuiz } from './ChoiceQuiz';

function buildQuestions(words: Vocabulary[]): ChoiceQuestion[] {
  return shuffle(words).map((word) => {
    // Mỗi câu hỏi ngẫu nhiên một chiều
    const fromJapanese = Math.random() > 0.5;
    const answerOf = (item: Vocabulary) =>
      fromJapanese ? item.vietnamese : item.japanese;
    const answer = answerOf(word);
    const others = shuffle(words.filter((item) => item.id !== word.id))
      .slice(0, 3)
      .map(answerOf);

    return {
      id: word.id,
      label: fromJapanese
        ? 'Chọn nghĩa tiếng Việt'
        : 'Chọn từ tiếng Nhật tương ứng',
      prompt: (
        <>
          <p
            className={cn(
              'font-bold',
              fromJapanese ? 'text-4xl md:text-5xl' : 'text-3xl md:text-4xl',
            )}
          >
            {fromJapanese ? word.japanese : word.vietnamese}
          </p>
          {fromJapanese && word.hanViet && (
            <p className="text-sm text-muted-foreground">
              (Hán Việt: {word.hanViet})
            </p>
          )}
        </>
      ),
      options: shuffle([answer, ...others]).map((text) => ({
        content: <span className="text-base font-medium">{text}</span>,
        correct: text === answer,
      })),
    };
  });
}

export function VocabularyQuizView({
  words,
  title = 'Bài kiểm tra Từ vựng',
  subtitle = 'Trắc nghiệm nhiều lựa chọn',
  backHref = '/',
  onRetake,
}: {
  words: Vocabulary[];
  title?: string;
  subtitle?: string;
  backHref?: string;
  onRetake?: () => void;
}) {
  if (words.length < 2) {
    return (
      <StudyMessage
        title="Cần ít nhất 2 từ để làm trắc nghiệm"
        href={backHref}
        action="Quay lại"
      />
    );
  }

  return (
    <ChoiceQuiz
      build={() => buildQuestions(words)}
      quizKey={words.map((word) => word.id).join()}
      theme="vocabulary"
      title={title}
      subtitle={subtitle}
      backHref={backHref}
      onRetake={onRetake}
    />
  );
}
