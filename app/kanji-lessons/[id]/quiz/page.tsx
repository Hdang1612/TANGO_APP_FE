'use client';

import { useParams } from 'next/navigation';
import { KanjiQuizView } from '@/components/quiz/KanjiQuizView';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { useLesson } from '@/lib/useLesson';

export default function KanjiQuizPage() {
  const id = useParams().id as string;
  const { lesson, loading } = useLesson(id);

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

  return (
    <KanjiQuizView
      kanjis={lesson.kanjis || []}
      title={lesson.title}
      subtitle="Trắc nghiệm Hán tự"
      backHref={`/kanji-lessons/${id}`}
    />
  );
}
