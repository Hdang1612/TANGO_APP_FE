'use client';

import { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PlusCircle, Sparkles } from 'lucide-react';
import { Pagination } from '@/components/ui/pagination';
import TestConfigDialog from '@/components/TestConfigDialog';
import { SectionTabs } from '@/components/SectionTabs';
import { LessonCard } from '@/components/LessonCard';
import { GridSkeleton } from '@/components/GridSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { useIsAdmin } from '@/store/useAuthStore';

export default function KanjiLessonsPage() {
  const isAdmin = useIsAdmin();
  const { lessons, pagination, fetchLessons, deleteLesson, isLoading } =
    useStore();
  const [lessonToDelete, setLessonToDelete] = useState<string | null>(null);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 9;
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetchLessons({ type: 'kanji', page: currentPage, limit })
      .catch(() => {}) // store đã báo lỗi
      .finally(() => setLoaded(true));
  }, [fetchLessons, currentPage]);

  const confirmDelete = async () => {
    if (lessonToDelete) {
      await deleteLesson(lessonToDelete);
      setLessonToDelete(null);
      const nextTotal = (pagination?.total || 1) - 1;
      const maxPage = Math.max(1, Math.ceil(nextTotal / limit));
      const targetPage = currentPage > maxPage ? maxPage : currentPage;
      if (targetPage !== currentPage) {
        setCurrentPage(targetPage);
      } else {
        fetchLessons({ type: 'kanji', page: targetPage, limit });
      }
    }
  };

  // Only show lessons that have kanjis
  const kanjiLessons = lessons.filter(
    (lesson) => lesson.kanjis && lesson.kanjis.length > 0,
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-in-out">
      <SectionTabs active="kanji" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hán tự</h1>
          <p className="text-muted-foreground mt-1 text-slate-500">
            Học chữ Hán, âm On, âm Kun, nghĩa Hán Việt và ví dụ từ vựng.
          </p>
        </div>
        <div className="flex gap-2.5 flex-wrap">
          <Button
            onClick={() => setTestDialogOpen(true)}
            variant="outline"
            className="gap-2 border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 dark:border-purple-900 dark:text-purple-400 cursor-pointer shadow-sm"
          >
            <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            Làm bài kiểm tra
          </Button>
          {isAdmin && (
            <Link href="/kanji-lessons/create">
              <Button className="bg-purple-600 hover:bg-purple-700 text-white gap-2 shadow-lg hover:shadow-purple-600/25 transition-all cursor-pointer">
                <PlusCircle className="w-5 h-5" />
                Tạo bài học mới
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading || !loaded ? (
        <GridSkeleton label="Đang tải bài học..." />
      ) : kanjiLessons.length === 0 ? (
        <EmptyState
          glyph="漢"
          glyphClassName="bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400"
          title="Chưa có bài học Hán tự nào"
          description={
            isAdmin
              ? 'Tạo bài đầu tiên để bắt đầu học.'
              : 'Bài học sẽ xuất hiện ở đây khi được thêm vào.'
          }
        >
          {isAdmin && (
            <Link href="/kanji-lessons/create">
              <Button
                size="lg"
                className="bg-purple-600 text-white hover:bg-purple-700"
              >
                <PlusCircle className="size-4" />
                Tạo bài học
              </Button>
            </Link>
          )}
        </EmptyState>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {kanjiLessons.map((lesson, index) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                kind="kanji"
                index={index}
                isAdmin={isAdmin}
                onDelete={setLessonToDelete}
              />
            ))}
          </div>

          {pagination && (
            <Pagination
              currentPage={currentPage}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              pageSize={limit}
              itemLabel="bài học"
              theme="purple"
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </>
      )}

      <Dialog
        open={!!lessonToDelete}
        onOpenChange={(open) => !open && setLessonToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bạn có chắc chắn muốn xóa?</DialogTitle>
            <DialogDescription>
              Hành động này không thể hoàn tác. Bài học và toàn bộ Hán tự sẽ bị
              xóa vĩnh viễn.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setLessonToDelete(null)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={confirmDelete}
            >
              Xóa bài học
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <TestConfigDialog
        open={testDialogOpen}
        onOpenChange={setTestDialogOpen}
        type="kanji"
      />
    </div>
  );
}
