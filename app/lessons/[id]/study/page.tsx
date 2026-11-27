'use client';

import { useParams } from 'next/navigation';
import { FlashcardDeck } from '@/components/FlashcardDeck';
import { SpeakButton } from '@/components/SpeakButton';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { japaneseSize, splitJapanese } from '@/lib/splitJapanese';
import { vocabularySpeechText } from '@/lib/speech';
import { useLesson } from '@/lib/useLesson';
import { cn } from '@/lib/utils';
import { useIsAdmin } from '@/store/useAuthStore';
import { Vocabulary } from '@/types';

function Front({ word }: { word: Vocabulary }) {
  const { main, reading } = splitJapanese(word.japanese);
  return (
    <>
      {reading && (
        <span className="text-2xl text-muted-foreground md:text-3xl">
          {reading}
        </span>
      )}
      <span
        className={cn(
          'max-w-full font-bold leading-tight [overflow-wrap:anywhere]',
          japaneseSize(main),
        )}
      >
        {main}
      </span>
      <SpeakButton
        text={vocabularySpeechText(word.japanese)}
        className="text-3xl"
      />
      {word.hanViet && (
        <span className="text-xl font-medium tracking-wide text-muted-foreground">
          [{word.hanViet}]
        </span>
      )}
    </>
  );
}

export default function StudyFlashcardsPage() {
  const id = useParams().id as string;
  const isAdmin = useIsAdmin();
  const { lesson, loading } = useLesson(id);

  if (loading) return <StudyLoading />;
  if (!lesson) {
    return (
      <StudyMessage
        title="Không tìm thấy bài học"
        href="/"
        action="Về trang chủ"
      />
    );
  }

  const words = lesson.vocabularies || [];
  if (words.length === 0) {
    return (
      <StudyMessage
        title="Bài học này chưa có từ"
        href={isAdmin ? `/lessons/${id}/edit` : '/'}
        action={isAdmin ? 'Thêm từ' : 'Về trang chủ'}
      />
    );
  }

  return (
    <FlashcardDeck
      title={lesson.title}
      subtitle="Học bằng flashcard"
      backHref="/"
      lessonHref={`/lessons/${id}`}
      theme="vocabulary"
      cards={words.map((word) => ({
        id: word.id,
        front: <Front word={word} />,
        back: (
          <p className="text-3xl font-bold text-blue-900 md:text-5xl dark:text-blue-100">
            {word.vietnamese}
          </p>
        ),
      }))}
    />
  );
}
