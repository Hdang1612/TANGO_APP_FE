'use client';

import { useStore } from '@/store/useStore';
import { useParams, useRouter } from 'next/navigation';
import { LessonForm, LessonFormValues } from '@/components/LessonForm';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { useLesson } from '@/lib/useLesson';

export default function EditLessonPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const updateLesson = useStore((state) => state.updateLesson);
  const { lesson, loading } = useLesson(id);

  if (loading) return <StudyLoading />;
  if (!lesson) {
    return (
      <StudyMessage
        title="Không tìm thấy bài học"
        href="/"
        action="Quay lại danh sách"
      />
    );
  }

  const onSubmit = async (data: LessonFormValues) => {
    await updateLesson(id, {
      title: data.title,
      description: data.description || '',
      vocabularies: (data.vocabularies || []).map((v) => ({
        ...(v.id ? { id: v.id } : {}),
        japanese: v.japanese || '',
        vietnamese: v.vietnamese || '',
        hanViet: v.hanViet || '',
      })),
    });
    router.push('/');
  };

  return (
    <LessonForm
      mode="vocabulary"
      initialData={lesson}
      pageTitle="Chỉnh sửa bài học từ vựng"
      pageDescription="Cập nhật chủ đề và danh sách từ vựng."
      onSubmit={onSubmit}
      backHref="/"
    />
  );
}
