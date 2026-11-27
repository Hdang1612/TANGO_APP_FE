'use client';

import { useStore } from '@/store/useStore';
import { useParams, useRouter } from 'next/navigation';
import { LessonForm, LessonFormValues } from '@/components/LessonForm';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { useLesson } from '@/lib/useLesson';

export default function EditKanjiLessonPage() {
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
        href="/kanji-lessons"
        action="Quay lại danh sách"
      />
    );
  }

  const onSubmit = async (data: LessonFormValues) => {
    await updateLesson(id, {
      title: data.title,
      description: data.description || '',
      kanjis:
        data.kanjis?.map((k) => ({
          ...(k.id ? { id: k.id } : {}),
          character: k.character || '',
          meaning: k.meaning || '',
          hanViet: k.hanViet || '',
          onYomi: k.onYomi || '',
          kunYomi: k.kunYomi || '',
          mnemonic: k.mnemonic || '',
          mnemonicTip: k.mnemonicTip || '',
          examples: k.examples || [],
        })) || [],
    });
    router.push('/kanji-lessons');
  };

  return (
    <LessonForm
      mode="kanji"
      initialData={lesson}
      pageTitle="Chỉnh sửa bài học Hán tự"
      pageDescription="Cập nhật chủ đề và danh sách chữ Hán."
      onSubmit={onSubmit}
      backHref="/kanji-lessons"
    />
  );
}
