'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';

/** Lấy bài học theo id, tải từ server nếu store chưa có */
export function useLesson(id: string) {
  const { lessons, fetchLessons, fetchLessonById, isLoading } = useStore();
  const lesson = lessons.find((item) => item.id === id);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (lesson) return;
    const request = lessons.length === 0 ? fetchLessons() : fetchLessonById(id);
    request.catch(() => {}).finally(() => setAttempted(true));
  }, [id, lesson, lessons.length, fetchLessons, fetchLessonById]);

  const loading = !lesson && (!attempted || isLoading);
  return { lesson, loading };
}
