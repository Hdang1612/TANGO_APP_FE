'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useGrammarStore } from '@/store/useGrammarStore';
import { GrammarForm, GrammarFormValues } from '@/components/GrammarForm';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';

export default function EditGrammarPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const { grammars, fetchGrammarGroups, updateGrammar } = useGrammarStore();
  const grammar = grammars.find((item) => item.id === id);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.resolve(fetchGrammarGroups())
      .catch(() => {}) // store đã báo lỗi
      .finally(() => setLoaded(true));
  }, [fetchGrammarGroups]);

  const handleSubmit = async (data: GrammarFormValues) => {
    if (!id) return;
    await updateGrammar(id, {
      name: data.name,
      usage: data.usage,
      structure: data.structure,
      groupId: data.groupId,
      examples: data.examples,
    });
    router.push('/?tab=grammar');
  };

  if (!grammar) {
    if (!loaded) return <StudyLoading />;
    return (
      <StudyMessage
        title="Không tìm thấy ngữ pháp"
        href="/?tab=grammar"
        action="Quay lại danh sách"
      />
    );
  }

  return (
    <GrammarForm
      initialData={grammar}
      pageTitle="Chỉnh sửa ngữ pháp"
      pageDescription="Cập nhật tên, cách dùng, cấu trúc hoặc các ví dụ của mẫu ngữ pháp."
      onSubmit={handleSubmit}
      backHref="/?tab=grammar"
    />
  );
}
