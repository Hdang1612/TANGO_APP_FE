'use client';

import { useParams } from 'next/navigation';
import { BookOpen, Presentation } from 'lucide-react';
import { KanjiCard } from '@/components/KanjiCard';
import { LessonDetailHeader } from '@/components/LessonDetailHeader';
import { NoResults, SearchBox, useSearchFilter } from '@/components/SearchBox';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { kanjiFields } from '@/lib/searchText';
import { useFocusItem } from '@/lib/useFocusItem';
import { useLesson } from '@/lib/useLesson';
import { useIsAdmin } from '@/store/useAuthStore';

export default function KanjiLessonDetailPage() {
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
        href="/kanji-lessons"
        action="Về danh sách Hán tự"
      />
    );
  }

  const kanjis = lesson.kanjis || [];
  const shown = kanjis.filter(
    (kanji) => !matcher || matcher(kanjiFields(kanji)),
  );

  return (
    <div className="space-y-5">
      <LessonDetailHeader
        title={lesson.title}
        description={lesson.description}
        count={`${kanjis.length} chữ Hán`}
        backHref="/kanji-lessons"
        editHref={isAdmin ? `/kanji-lessons/${id}/edit` : undefined}
        accent="from-purple-400 to-purple-600"
        actions={[
          {
            href: `/kanji-lessons/${id}/study`,
            label: 'Flashcard',
            icon: Presentation,
            className:
              'border-transparent bg-purple-600 text-white hover:bg-purple-700 hover:text-white dark:bg-purple-600 dark:hover:bg-purple-700',
          },
          {
            href: `/kanji-lessons/${id}/quiz`,
            label: 'Trắc nghiệm',
            icon: BookOpen,
          },
        ]}
      />

      {kanjis.length === 0 ? (
        <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground">
          Bài học này chưa có chữ Hán nào.
        </p>
      ) : (
        <>
          <div className="space-y-2">
            <SearchBox
              value={query}
              onChange={setQuery}
              placeholder="Tìm trong bài: chữ Hán, nghĩa, âm On, âm Kun..."
            />
            {matcher && shown.length > 0 && (
              <p role="status" className="px-1 text-xs text-muted-foreground">
                {shown.length}/{kanjis.length} chữ Hán
              </p>
            )}
          </div>
          {shown.length === 0 ? (
            <NoResults query={query} onClear={() => setQuery('')} />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {shown.map((kanji, index) => (
                <KanjiCard
                  key={kanji.id || index}
                  kanji={kanji}
                  words={lesson.vocabularies || []}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
