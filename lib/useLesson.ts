'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';

/** Lấy bài học theo id, tải từ server nếu store chưa có */
export function useLesson(id: string) {
  const { lessons, fetchLessonById, isLoading } = useStore();
  const lesson = lessons.find((item) => item.id === id);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (lesson) return;
    // Chỉ tải đúng bài này, để bài đã lưu vẫn mở được khi mất mạng
    fetchLessonById(id).finally(() => setAttempted(true));
  }, [id, lesson, fetchLessonById]);

  const loading = !lesson && (!attempted || isLoading);
  return { lesson, loading };
}
