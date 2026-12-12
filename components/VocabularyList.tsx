import { SpeakButton } from '@/components/SpeakButton';
import { vocabularySpeechText } from '@/lib/speech';
import { splitJapanese } from '@/lib/splitJapanese';
import { Vocabulary } from '@/types';

export function VocabularyList({
  words,
  numbers,
}: {
  words: Vocabulary[];
  /** Số thứ tự trong bài, dùng khi danh sách đã được lọc bớt */
  numbers?: number[];
}) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {words.map((word, index) => {
        const { main, reading } = splitJapanese(word.japanese);
        return (
          <li
            key={word.id || index}
            data-focus-id={word.id}
            className="rise flex items-center gap-3 rounded-2xl border bg-card p-3"
            // Chỉ trễ dần vài thẻ đầu, danh sách dài không phải chờ
            style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
          >
            <span className="w-7 shrink-0 text-center text-xs font-semibold text-muted-foreground">
              {numbers?.[index] ?? index + 1}
            </span>
            <div className="min-w-0 flex-1 break-words">
              {reading && (
                <p className="text-xs text-muted-foreground">{reading}</p>
              )}
              <p className="text-xl font-bold">{main}</p>
              <p className="text-sm">{word.vietnamese}</p>
              {word.hanViet && (
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {word.hanViet}
                </p>
              )}
            </div>
            <SpeakButton
              text={vocabularySpeechText(word.japanese)}
              className="text-xl"
            />
          </li>
        );
      })}
    </ul>
  );
}
