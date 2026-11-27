import { cn } from '@/lib/utils';

export function EmptyState({
  glyph,
  glyphClassName,
  title,
  description,
  children,
}: {
  glyph: string;
  glyphClassName: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rise flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
      <div aria-hidden className="relative mb-5">
        <span
          className={cn(
            'flex size-24 items-center justify-center rounded-full text-5xl font-bold',
            glyphClassName,
          )}
        >
          {glyph}
        </span>
        <span className="absolute -right-5 -top-1 rotate-12 text-xl text-muted-foreground">
          あ
        </span>
        <span className="absolute -left-5 bottom-0 -rotate-12 text-xl text-muted-foreground">
          ア
        </span>
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {children && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}
