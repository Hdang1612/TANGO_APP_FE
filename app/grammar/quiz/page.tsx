'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import {
  GrammarQuizEmpty,
  GrammarQuizView,
} from '@/components/quiz/GrammarQuizView';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { Button } from '@/components/ui/button';
import { buildGrammarQuestions } from '@/lib/grammarQuiz';
import { cn } from '@/lib/utils';
import { useGrammarStore } from '@/store/useGrammarStore';
import { Grammar, GrammarGroup } from '@/types';

const BACK = '/?tab=grammar';
const COUNTS = [10, 20, 0]; // 0: tất cả
const ALL = 'all';
const NONE = 'none';

const chip = (active: boolean) =>
  cn(
    'cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
    active
      ? 'border-green-600 bg-green-600 text-white'
      : 'bg-card hover:border-green-400',
  );

export default function GrammarQuizPage() {
  const fetchGrammars = useGrammarStore((state) => state.fetchGrammars);
  const fetchGrammarGroups = useGrammarStore(
    (state) => state.fetchGrammarGroups,
  );
  const groups = useGrammarStore((state) => state.grammarGroups);
  const [grammars, setGrammars] = useState<Grammar[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [scope, setScope] = useState(ALL);
  const [count, setCount] = useState(COUNTS[0]);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    let active = true;
    // Không truyền page/limit thì BE trả cả mảng
    Promise.all([fetchGrammars(), fetchGrammarGroups()])
      .then(([result]) => {
        const list = Array.isArray(result) ? result : result.data;
        if (active) setGrammars(list);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [fetchGrammars, fetchGrammarGroups]);

  const chosen = useMemo(
    () =>
      (grammars ?? []).filter((item) =>
        scope === ALL
          ? true
          : scope === NONE
            ? !item.groupId
            : item.groupId === scope,
      ),
    [grammars, scope],
  );
  const available = useMemo(
    () => buildGrammarQuestions(chosen).length,
    [chosen],
  );

  if (failed) {
    return (
      <StudyMessage
        title="Không tải được ngữ pháp"
        href={BACK}
        action="Quay lại"
      />
    );
  }
  if (!grammars) return <StudyLoading />;

  if (started) {
    return (
      <GrammarQuizView
        grammars={chosen}
        count={count || undefined}
        onRetake={() => setStarted(false)}
      />
    );
  }

  const ungrouped = (grammars ?? []).some((item) => !item.groupId);
  const scopes: { id: string; label: string }[] = [
    { id: ALL, label: 'Tất cả' },
    ...groups.map((group: GrammarGroup) => ({
      id: group.id,
      label: group.name,
    })),
    ...(ungrouped && groups.length > 0
      ? [{ id: NONE, label: 'Chưa phân nhóm' }]
      : []),
  ];

  if (grammars.length === 0) return <GrammarQuizEmpty backHref={BACK} />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-2">
        <Link href={BACK} aria-label="Quay lại">
          <Button variant="ghost" size="icon-lg">
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-xl font-bold md:text-3xl">
            Trắc nghiệm Ngữ pháp
          </h1>
          <p className="text-sm text-muted-foreground">
            Điền chỗ trống và chọn theo ý nghĩa
          </p>
        </div>
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Phạm vi</h2>
        <div className="flex flex-wrap gap-2">
          {scopes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={chip(scope === item.id)}
              onClick={() => setScope(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold">Số câu</h2>
        <div className="flex flex-wrap gap-2">
          {COUNTS.map((value) => (
            <button
              key={value}
              type="button"
              className={chip(count === value)}
              onClick={() => setCount(value)}
            >
              {value || 'Tất cả'}
            </button>
          ))}
        </div>
      </section>

      <div className="space-y-2">
        <Button
          className="h-12 w-full bg-green-600 text-base text-white hover:bg-green-700"
          disabled={available < 1}
          onClick={() => setStarted(true)}
        >
          Bắt đầu
        </Button>
        <p role="status" className="text-center text-sm text-muted-foreground">
          {available < 1
            ? 'Phạm vi này chưa đủ ngữ pháp để ra đề (cần ít nhất 2 mẫu).'
            : `Có thể ra tối đa ${available} câu.`}
        </p>
      </div>
    </div>
  );
}
