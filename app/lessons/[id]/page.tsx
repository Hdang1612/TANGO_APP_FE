'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Presentation,
  BookOpen,
  Layers,
  PenLine,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Lesson } from '@/types';
import { SpeakButton } from '@/components/SpeakButton';
import { readingSpeechText, vocabularySpeechText } from '@/lib/speech';

export default function LessonOverviewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { lessons, fetchLessonById, isLoading } = useStore();
  const lesson = lessons.find((l) => l.id === id);
  const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);

  useEffect(() => {
    if (!lesson && !hasAttemptedFetch) {
      fetchLessonById(id).finally(() => setHasAttemptedFetch(true));
    }
  }, [id, lesson, hasAttemptedFetch, fetchLessonById]);

  useEffect(() => {
    if (hasAttemptedFetch && !lesson && !isLoading) {
      router.push('/');
    }
  }, [hasAttemptedFetch, lesson, isLoading, router]);

  if (isLoading || !lesson) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <p>Đang tải bài học...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-in-out">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <Link href="/" className="shrink-0">
            <Button variant="ghost" size="icon" className="h-10 w-10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight truncate">
              {lesson.title}
            </h1>
            <p className="text-muted-foreground mt-1 text-slate-500 truncate">
              {lesson.description}
            </p>
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Link
            href={`/lessons/${lesson.id}/study`}
            className="flex-1 sm:flex-none"
          >
            <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white dark:bg-blue-600 dark:hover:bg-blue-700 gap-2">
              <Presentation className="w-4 h-4" />
              Flashcard
            </Button>
          </Link>
          <Link
            href={`/lessons/${lesson.id}/quiz`}
            className="flex-1 sm:flex-none"
          >
            <Button variant="outline" className="w-full gap-2">
              <BookOpen className="w-4 h-4" />
              Trắc nghiệm
            </Button>
          </Link>
          <Link
            href={`/lessons/${lesson.id}/typing-quiz`}
            className="flex-1 sm:flex-none"
          >
            <Button
              variant="outline"
              className="w-full gap-2 border-purple-300 text-purple-700 hover:bg-purple-50 hover:border-purple-400 dark:border-purple-800 dark:text-purple-400 dark:hover:bg-purple-950/50"
            >
              <PenLine className="w-4 h-4" />
              Gõ từ
            </Button>
          </Link>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
          <Layers className="w-5 h-5 text-blue-500" />
          Danh sách từ vựng ({lesson.vocabularies?.length || 0} từ)
        </div>

        {lesson.vocabularies?.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            Bài học này chưa có từ vựng.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center">#</TableHead>
                <TableHead>Tiếng Nhật</TableHead>
                <TableHead>Hán Việt</TableHead>
                <TableHead>Nghĩa</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lesson.vocabularies?.map((vocab, index) => (
                <TableRow key={vocab.id || index}>
                  <TableCell className="text-center font-medium text-slate-500">
                    {index + 1}
                  </TableCell>
                  <TableCell className="font-semibold text-lg">
                    {vocab.japanese}
                    <SpeakButton
                      text={vocabularySpeechText(vocab.japanese)}
                      className="ml-2 align-middle"
                    />
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-400">
                    {vocab.hanViet || '-'}
                  </TableCell>
                  <TableCell>{vocab.vietnamese}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {lesson.kanjis && lesson.kanjis.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
            <Layers className="w-5 h-5 text-purple-500" />
            Danh sách Hán tự ({lesson.kanjis.length} chữ)
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center">#</TableHead>
                <TableHead>Chữ Hán</TableHead>
                <TableHead>Hán Việt</TableHead>
                <TableHead>Nghĩa</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lesson.kanjis.map((kanji, index) => (
                <TableRow key={kanji.id || index}>
                  <TableCell className="text-center font-medium text-slate-500 align-top pt-6">
                    {index + 1}
                  </TableCell>
                  <TableCell className="align-top pt-6">
                    <div className="font-bold text-5xl text-slate-800 dark:text-slate-100 mb-2">
                      {kanji.character}
                    </div>
                  </TableCell>
                  <TableCell className="align-top pt-6 text-slate-600 dark:text-slate-400 font-medium">
                    {kanji.hanViet || '-'}
                  </TableCell>
                  <TableCell className="align-top pt-6">
                    <div className="text-lg font-medium mb-3">
                      {kanji.meaning}
                    </div>

                    {/* Explicit Examples */}
                    {kanji.examples && kanji.examples.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <div className="text-sm font-semibold text-slate-500 mb-1">
                          Ví dụ:
                        </div>
                        {kanji.examples.map((ex, exIdx) => (
                          <div
                            key={`ex-${exIdx}`}
                            className="flex gap-3 text-sm bg-blue-50 dark:bg-slate-800/80 p-2 rounded-md"
                          >
                            <span className="font-medium min-w-24 text-blue-900 dark:text-blue-100">
                              {ex.word}
                            </span>
                            {ex.reading && (
                              <span className="text-slate-500 dark:text-slate-400">
                                [{ex.reading}]
                              </span>
                            )}
                            <span className="text-slate-700 dark:text-slate-300">
                              {ex.meaning}
                            </span>
                            <SpeakButton
                              text={readingSpeechText(ex.reading || ex.word)}
                              className="ml-auto"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Related Vocabularies */}
                    {lesson.vocabularies?.filter((v) =>
                      v.japanese.includes(kanji.character),
                    ).length > 0 && (
                      <div className="mt-4 space-y-2">
                        <div className="text-sm font-semibold text-slate-500 mb-1">
                          Từ liên quan trong bài:
                        </div>
                        {lesson.vocabularies
                          .filter((v) => v.japanese.includes(kanji.character))
                          .map((vocab, vIndex) => (
                            <div
                              key={`rel-${vIndex}`}
                              className="flex gap-3 text-sm bg-slate-50 dark:bg-slate-800/50 p-2 rounded-md"
                            >
                              <span className="font-medium min-w-24 text-slate-800 dark:text-slate-200">
                                {vocab.japanese}
                              </span>
                              <span className="text-slate-500 dark:text-slate-400">
                                {vocab.vietnamese}
                              </span>
                            </div>
                          ))}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
