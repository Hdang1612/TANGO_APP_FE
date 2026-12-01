'use client';

import { useParams } from 'next/navigation';
import { ListeningQuizView } from '@/components/quiz/ListeningQuizView';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { useLesson } from '@/lib/useLesson';

export default function ListeningPage() {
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
    <ListeningQuizView
      words={lesson.vocabularies || []}
      title={lesson.title}
      backHref={`/lessons/${id}`}
    />
  );
}
