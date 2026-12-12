'use client';

import { useParams } from 'next/navigation';
import { BookOpen, Ear, PenLine, Presentation, Shuffle } from 'lucide-react';
import { KanjiCard } from '@/components/KanjiCard';
import { LessonDetailHeader } from '@/components/LessonDetailHeader';
import { NoResults, SearchBox, useSearchFilter } from '@/components/SearchBox';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { VocabularyList } from '@/components/VocabularyList';
import { kanjiFields, vocabularyFields } from '@/lib/searchText';
import { useFocusItem } from '@/lib/useFocusItem';
import { useLesson } from '@/lib/useLesson';
import { useIsAdmin } from '@/store/useAuthStore';

export default function LessonOverviewPage() {
  const id = useParams().id as string;
  const isAdmin = useIsAdmin();
  const { lesson, loading } = useLesson(id);
  const { query, setQuery, matcher } = useSearchFilter();
  useFocusItem(!!lesson);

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
  const kanjis = lesson.kanjis || [];

  // Giữ số thứ tự gốc để lọc xong vẫn biết đó là từ thứ mấy của bài
  const shownWords = words
    .map((word, index) => ({ word, number: index + 1 }))
    .filter(({ word }) => !matcher || matcher(vocabularyFields(word)));
  const shownKanjis = kanjis.filter(
    (kanji) => !matcher || matcher(kanjiFields(kanji)),
  );
  const searching = !!matcher;
  const noResult =
    searching && shownWords.length === 0 && shownKanjis.length === 0;

  return (
    <div className="space-y-5">
      <LessonDetailHeader
        title={lesson.title}
        description={lesson.description}
        count={`${words.length} từ`}
        backHref="/"
        editHref={isAdmin ? `/lessons/${id}/edit` : undefined}
        accent="from-blue-400 to-blue-600"
        actions={[
          {
            href: `/lessons/${id}/study`,
            label: 'Flashcard',
            icon: Presentation,
            className:
              'border-transparent bg-blue-600 text-white hover:bg-blue-700 hover:text-white dark:bg-blue-600 dark:hover:bg-blue-700',
          },
          { href: `/lessons/${id}/quiz`, label: 'Trắc nghiệm', icon: BookOpen },
          { href: `/lessons/${id}/typing-quiz`, label: 'Gõ từ', icon: PenLine },
          { href: `/lessons/${id}/listening`, label: 'Nghe gõ', icon: Ear },
          { href: `/lessons/${id}/match`, label: 'Ghép cặp', icon: Shuffle },
        ]}
      />

      {words.length + kanjis.length > 0 && (
        <div className="space-y-2">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Tìm trong bài: từ, nghĩa, Hán Việt, cách đọc..."
          />
          {searching && !noResult && (
            <p role="status" className="px-1 text-xs text-muted-foreground">
              {shownWords.length}/{words.length} từ
              {kanjis.length > 0 &&
                ` · ${shownKanjis.length}/${kanjis.length} chữ Hán`}
            </p>
          )}
        </div>
      )}

      {noResult ? (
        <NoResults query={query} onClear={() => setQuery('')} />
      ) : (
        <>
          {words.length === 0 ? (
            <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground">
              Bài học này chưa có từ vựng.
            </p>
          ) : (
            shownWords.length > 0 && (
              <VocabularyList
                words={shownWords.map(({ word }) => word)}
                numbers={shownWords.map(({ number }) => number)}
              />
            )
          )}

          {shownKanjis.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold">
                Hán tự ({shownKanjis.length} chữ)
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {shownKanjis.map((kanji, index) => (
                  <KanjiCard
                    key={kanji.id || index}
                    kanji={kanji}
                    words={words}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
