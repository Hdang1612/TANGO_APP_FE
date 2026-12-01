'use client';

import { useEffect, useState } from 'react';
import { SentenceItem, SentenceQuiz } from '@/components/quiz/SentenceQuiz';
import { StudyLoading, StudyMessage } from '@/components/StudyStates';
import { splitSentence } from '@/lib/splitSentence';
import { useGrammarStore } from '@/store/useGrammarStore';
import { Grammar } from '@/types';

const BACK = '/?tab=grammar';
// Ít mảnh hơn thì không có gì để sắp xếp
const MIN_CHUNKS = 3;

function toItems(grammars: Grammar[]): SentenceItem[] {
  return grammars.flatMap((grammar) =>
    (grammar.examples ?? []).flatMap((example, index) => {
      const sentence = example.japanese?.trim() ?? '';
      const chunks = splitSentence(sentence);
      if (chunks.length < MIN_CHUNKS) return [];
      return {
        id: `${grammar.id}-${index}`,
        pattern: grammar.name,
        sentence,
        meaning: example.vietnamese,
        chunks,
      };
    }),
  );
}

export default function GrammarPracticePage() {
  const fetchGrammars = useGrammarStore((state) => state.fetchGrammars);
  const [items, setItems] = useState<SentenceItem[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    // Không truyền page/limit thì BE trả cả mảng
    fetchGrammars()
      .then((result) => {
        const list = Array.isArray(result) ? result : result.data;
        if (active) setItems(toItems(list));
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [fetchGrammars]);

  if (failed) {
    return (
      <StudyMessage
        title="Không tải được ngữ pháp"
        href={BACK}
        action="Quay lại"
      />
    );
  }
  if (!items) return <StudyLoading />;
  if (items.length === 0) {
    return (
      <StudyMessage
        title="Chưa có câu ví dụ đủ dài để sắp xếp"
        href={BACK}
        action="Quay lại"
      />
    );
  }

  return <SentenceQuiz items={items} title="Ngữ pháp" backHref={BACK} />;
}
