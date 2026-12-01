'use client';

import { SpeakButton } from '@/components/SpeakButton';
import { StudyMessage } from '@/components/StudyStates';
import { gradeVocabulary } from '@/lib/quizGrading';
import { vocabularySpeechText } from '@/lib/speech';
import { Vocabulary } from '@/types';
import { TypingQuiz } from './TypingQuiz';

export function ListeningQuizView({
  words,
  title,
  backHref,
}: {
  words: Vocabulary[];
  title: string;
  backHref: string;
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
      subtitle="Nghe rồi gõ"
      backHref={backHref}
      japanese
      label="Bấm loa, nghe rồi gõ lại bằng tiếng Nhật"
      placeholder="Gõ từ nghe được..."
      items={words.map((word) => ({
        id: word.id,
        prompt: (
          <SpeakButton
            text={vocabularySpeechText(word.japanese)}
            label="Nghe từ"
            className="size-24 border-2 bg-card text-5xl shadow-md"
          />
        ),
        answer: (
          <>
            <p className="text-xl font-bold">{word.japanese}</p>
            <p className="text-sm">{word.vietnamese}</p>
          </>
        ),
        reviewTitle: word.vietnamese,
        reviewAnswer: word.japanese,
        check: (input) => gradeVocabulary(input, word.japanese),
      }))}
    />
  );
}
