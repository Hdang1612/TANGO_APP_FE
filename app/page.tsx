'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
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
import GrammarTab from '@/components/GrammarTab';
import { Pagination } from '@/components/ui/pagination';
import TestConfigDialog from '@/components/TestConfigDialog';
import { SectionTabs } from '@/components/SectionTabs';
import { LessonCard } from '@/components/LessonCard';
import { GridSkeleton } from '@/components/GridSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { useIsAdmin } from '@/store/useAuthStore';

function HomeContent() {
  const isAdmin = useIsAdmin();
  const searchParams = useSearchParams();
  const activeTab =
    searchParams.get('tab') === 'grammar' ? 'grammar' : 'vocabulary';

  const { lessons, pagination, deleteLesson, fetchLessons, isLoading } =
    useStore();
  const [lessonToDelete, setLessonToDelete] = useState<string | null>(null);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 9;

  useEffect(() => {
    if (activeTab === 'vocabulary') {
      fetchLessons({ type: 'vocabulary', page: currentPage, limit })
        .catch(() => {}) // store đã báo lỗi
        .finally(() => setLoaded(true));
    }
  }, [activeTab, currentPage, fetchLessons]);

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
        fetchLessons({ type: 'vocabulary', page: targetPage, limit });
      }
    }
  };

  // Only show lessons that have vocabularies
  const vocabLessons = lessons.filter(
    (lesson) => lesson.vocabularies && lesson.vocabularies.length > 0,
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-in-out">
      <SectionTabs active={activeTab} />

      {/* Vocabulary Tab Content */}
      {activeTab === 'vocabulary' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Từ vựng</h1>
              <p className="text-muted-foreground mt-1 text-slate-500">
                Chọn một bài và bắt đầu học.
              </p>
            </div>
            <div className="flex gap-2.5 flex-wrap">
              <Button
                onClick={() => setTestDialogOpen(true)}
                variant="outline"
                className="gap-2 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 dark:border-blue-900 dark:text-blue-400 cursor-pointer shadow-sm"
              >
                <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Làm bài kiểm tra
              </Button>
              {isAdmin && (
                <Link href="/lessons/create">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 shadow-lg hover:shadow-blue-600/25 transition-all cursor-pointer">
                    <PlusCircle className="w-5 h-5" />
                    Tạo bài học mới
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {isLoading || !loaded ? (
            <GridSkeleton label="Đang tải bài học..." />
          ) : vocabLessons.length === 0 ? (
            <EmptyState
              glyph="語"
              glyphClassName="bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
              title="Chưa có bài học từ vựng nào"
              description={
                isAdmin
                  ? 'Tạo bài đầu tiên để bắt đầu học.'
                  : 'Bài học sẽ xuất hiện ở đây khi được thêm vào.'
              }
            >
              {isAdmin && (
                <Link href="/lessons/create">
                  <Button
                    size="lg"
                    className="bg-blue-600 text-white hover:bg-blue-700"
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
                {vocabLessons.map((lesson, index) => (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    kind="vocabulary"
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
                  theme="blue"
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              )}
            </>
          )}
        </div>
      )}

      {/* Grammar Tab Content */}
      {activeTab === 'grammar' && <GrammarTab />}

      <Dialog
        open={!!lessonToDelete}
        onOpenChange={(open) => !open && setLessonToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bạn có chắc chắn muốn xóa?</DialogTitle>
            <DialogDescription>
              Hành động này không thể hoàn tác. Bài học và toàn bộ từ vựng sẽ bị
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
        type="vocabulary"
      />
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
