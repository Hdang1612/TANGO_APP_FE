'use client';

import { useParams } from 'next/navigation';
import { FlashcardDeck } from '@/components/FlashcardDeck';
import { SpeakButton } from '@/components/SpeakButton';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { readingSpeechText } from '@/lib/speech';
import { useLesson } from '@/lib/useLesson';
import { cn } from '@/lib/utils';
import { useIsAdmin } from '@/store/useAuthStore';
import { Kanji } from '@/types';

function Reading({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-xl border bg-card px-4 py-2.5',
        className,
      )}
    >
      <span className="text-xs font-bold uppercase tracking-widest">
        {label}
      </span>
      <span className="text-xl font-bold">{value}</span>
      <SpeakButton text={readingSpeechText(value)} className="text-lg" />
    </div>
  );
}

function Note({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className: string;
}) {
  return (
    <div
      className={cn(
        'w-full max-w-sm rounded-xl border bg-card px-4 py-2.5',
        className,
      )}
    >
      <span className="block text-xs font-bold uppercase tracking-widest">
        {label}
      </span>
      <span className="text-sm">{value}</span>
    </div>
  );
}

function Back({ kanji }: { kanji: Kanji }) {
  return (
    <>
      <p className="text-2xl font-bold text-purple-900 md:text-4xl dark:text-purple-100">
        {kanji.meaning}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        {kanji.onYomi && (
          <Reading
            label="Âm On"
            value={kanji.onYomi}
            className="border-orange-300 text-orange-800 dark:border-orange-800 dark:text-orange-300"
          />
        )}
        {kanji.kunYomi && (
          <Reading
            label="Âm Kun"
            value={kanji.kunYomi}
            className="border-green-300 text-green-800 dark:border-green-800 dark:text-green-300"
          />
        )}
      </div>
      {kanji.mnemonic && (
        <Note
          label="Cách ghi nhớ"
          value={kanji.mnemonic}
          className="border-amber-200 text-amber-800 dark:border-amber-800 dark:text-amber-300"
        />
      )}
      {kanji.mnemonicTip && (
        <Note
          label="Mẹo ghi nhớ"
          value={kanji.mnemonicTip}
          className="border-sky-200 text-sky-800 dark:border-sky-800 dark:text-sky-300"
        />
      )}
    </>
  );
}

export default function KanjiFlashcardsPage() {
  const id = useParams().id as string;
  const isAdmin = useIsAdmin();
  const { lesson, loading } = useLesson(id);

  if (loading) return <StudyLoading />;
  if (!lesson) {
    return (
      <StudyMessage
        title="Không tìm thấy bài học"
        href="/kanji-lessons"
        action="Quay lại"
      />
    );
  }

  const kanjis = lesson.kanjis || [];
  if (kanjis.length === 0) {
    return (
      <StudyMessage
        title="Bài học chưa có chữ Hán"
        href={isAdmin ? `/kanji-lessons/${id}/edit` : '/kanji-lessons'}
        action={isAdmin ? 'Thêm chữ Hán' : 'Quay lại'}
      />
    );
  }

  return (
    <FlashcardDeck
      title={lesson.title}
      subtitle="Flashcard Hán tự"
      backHref={`/kanji-lessons/${id}`}
      lessonHref={`/kanji-lessons/${id}`}
      theme="kanji"
      cards={kanjis.map((kanji) => ({
        id: kanji.id,
        front: (
          <>
            <span className="text-[9rem] font-bold leading-none md:text-[11rem]">
              {kanji.character}
            </span>
            {kanji.hanViet && (
              <span className="text-2xl font-semibold tracking-wide text-purple-600 dark:text-purple-400">
                {kanji.hanViet}
              </span>
            )}
          </>
        ),
        back: <Back kanji={kanji} />,
      }))}
    />
  );
}
