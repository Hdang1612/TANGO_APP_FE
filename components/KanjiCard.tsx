import { SpeakButton } from '@/components/SpeakButton';
import { readingSpeechText } from '@/lib/speech';
import { cn } from '@/lib/utils';
import { Kanji, Vocabulary } from '@/types';

function Chip({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className: string;
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm',
        className,
      )}
    >
      <span className="text-xs font-bold whitespace-nowrap uppercase">
        {label}
      </span>
      {children}
    </div>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      {children}
    </h3>
  );
}

export function KanjiCard({
  kanji,
  words,
}: {
  kanji: Kanji;
  /** Từ vựng trong bài, để lọc ra từ có chữ này */
  words: Vocabulary[];
}) {
  const related = words.filter((word) =>
    word.japanese.includes(kanji.character),
  );

  return (
    <article
      data-focus-id={kanji.id}
      className="rise overflow-hidden rounded-3xl border bg-card shadow-sm"
    >
      <div className="flex justify-center border-b bg-purple-50 p-6 dark:bg-purple-950/30">
        <span className="text-[7rem] leading-none font-bold">
          {kanji.character}
        </span>
      </div>
      <div className="space-y-4 p-5">
        <div>
          {kanji.hanViet && (
            <p className="text-lg font-bold tracking-wide text-purple-700 dark:text-purple-300">
              {kanji.hanViet}
            </p>
          )}
          <p className="font-medium">{kanji.meaning}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {kanji.onYomi && (
            <Chip
              label="On"
              className="border-orange-300 text-orange-800 dark:border-orange-800 dark:text-orange-300"
            >
              <span className="font-bold">{kanji.onYomi}</span>
              <SpeakButton text={readingSpeechText(kanji.onYomi)} />
            </Chip>
          )}
          {kanji.kunYomi && (
            <Chip
              label="Kun"
              className="border-green-300 text-green-800 dark:border-green-800 dark:text-green-300"
            >
              <span className="font-bold">{kanji.kunYomi}</span>
              <SpeakButton text={readingSpeechText(kanji.kunYomi)} />
            </Chip>
          )}
        </div>

        {kanji.mnemonic && (
          <Chip
            label="Ghi nhớ"
            className="border-amber-200 text-amber-800 dark:border-amber-800 dark:text-amber-300"
          >
            <span>{kanji.mnemonic}</span>
          </Chip>
        )}
        {kanji.mnemonicTip && (
          <Chip
            label="Mẹo"
            className="border-sky-200 text-sky-800 dark:border-sky-800 dark:text-sky-300"
          >
            <span>{kanji.mnemonicTip}</span>
          </Chip>
        )}

        {!!kanji.examples?.length && (
          <div>
            <Heading>Từ vựng liên quan</Heading>
            <ul className="space-y-1.5">
              {kanji.examples.map((example, index) => (
                <li
                  key={index}
                  className="flex items-center gap-3 rounded-xl bg-muted p-2.5 text-sm"
                >
                  <span className="font-bold">{example.word}</span>
                  {example.reading && (
                    <span className="text-muted-foreground">
                      [{example.reading}]
                    </span>
                  )}
                  <span className="min-w-0 flex-1">{example.meaning}</span>
                  <SpeakButton
                    text={readingSpeechText(example.reading || example.word)}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}

        {related.length > 0 && (
          <div>
            <Heading>Từ trong bài có chữ này</Heading>
            <ul className="space-y-1.5">
              {related.map((word, index) => (
                <li
                  key={word.id || index}
                  className="flex flex-wrap gap-x-3 rounded-xl bg-muted p-2.5 text-sm"
                >
                  <span className="font-bold">{word.japanese}</span>
                  {word.hanViet && (
                    <span className="text-purple-700 dark:text-purple-300">
                      {word.hanViet}
                    </span>
                  )}
                  <span className="text-muted-foreground">
                    {word.vietnamese}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
