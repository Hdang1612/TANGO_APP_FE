'use client';

import { StudyMessage } from '@/components/StudyStates';
import { GrammarQuestion, buildGrammarQuestions } from '@/lib/grammarQuiz';
import { Grammar } from '@/types';
import { ChoiceQuestion, ChoiceQuiz } from './ChoiceQuiz';

function toChoiceQuestion(question: GrammarQuestion): ChoiceQuestion {
  const options = question.options.map((option) => ({
    content: <span className="text-base font-medium">{option.text}</span>,
    correct: option.correct,
  }));

  if (question.kind === 'blank') {
    return {
      id: question.id,
      label: 'Chọn mẫu ngữ pháp điền vào chỗ trống',
      prompt: (
        <>
          <p className="text-2xl leading-relaxed font-bold md:text-3xl">
            {question.sentence?.map((part, index) =>
              part.blank ? (
                <span
                  key={index}
                  className="mx-1 inline-block min-w-12 border-b-4 border-green-500 text-transparent select-none"
                  aria-label="chỗ trống"
                >
                  {part.text.replace(/./g, '＿')}
                </span>
              ) : (
                <span key={index}>{part.text}</span>
              ),
            )}
          </p>
          {question.hint && (
            <p className="text-sm text-muted-foreground">{question.hint}</p>
          )}
        </>
      ),
      options,
    };
  }

  return {
    id: question.id,
    label: 'Ý nghĩa này là của mẫu nào?',
    prompt: <p className="text-xl font-bold md:text-2xl">{question.usage}</p>,
    options,
  };
}

export function GrammarQuizView({
  grammars,
  count,
  backHref = '/?tab=grammar',
  onRetake,
}: {
  grammars: Grammar[];
  count?: number;
  backHref?: string;
  onRetake?: () => void;
}) {
  return (
    <ChoiceQuiz
      build={() =>
        buildGrammarQuestions(grammars, { count }).map(toChoiceQuestion)
      }
      quizKey={`${grammars.map((item) => item.id).join()}:${count ?? 'all'}`}
      theme="grammar"
      title="Trắc nghiệm Ngữ pháp"
      subtitle="Điền chỗ trống và chọn theo ý nghĩa"
      backHref={backHref}
      onRetake={onRetake}
    />
  );
}

export function GrammarQuizEmpty({ backHref }: { backHref: string }) {
  return (
    <StudyMessage
      title="Chưa đủ ngữ pháp để làm trắc nghiệm"
      href={backHref}
      action="Quay lại"
    />
  );
}
