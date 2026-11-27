'use client';

import { useParams } from 'next/navigation';
import { VocabularyQuizView } from '@/components/quiz/VocabularyQuizView';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { useLesson } from '@/lib/useLesson';

export default function QuizPage() {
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
    <VocabularyQuizView
      words={lesson.vocabularies || []}
      title={lesson.title}
      subtitle="Trắc nghiệm nhiều lựa chọn"
      backHref={`/lessons/${id}`}
    />
  );
}
