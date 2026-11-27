'use client';

import { useParams } from 'next/navigation';
import { VocabularyTypingQuizView } from '@/components/quiz/VocabularyTypingQuizView';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { useLesson } from '@/lib/useLesson';

export default function TypingQuizPage() {
  const id = useParams().id as string;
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

  return (
    <VocabularyTypingQuizView
      words={lesson.vocabularies || []}
      title={lesson.title}
      subtitle="Gõ từ"
      backHref={`/lessons/${id}`}
    />
  );
}
