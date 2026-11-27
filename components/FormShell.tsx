import Link from 'next/link';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function FormHeader({
  title,
  description,
  backHref,
}: {
  title: string;
  description: string;
  backHref: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <Link href={backHref} className="shrink-0">
        <Button variant="ghost" size="icon-lg" aria-label="Quay lại">
          <ArrowLeft className="size-5" />
        </Button>
      </Link>
      <div>
        <h1 className="text-xl font-bold tracking-tight md:text-3xl">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

/** Thanh lưu luôn nằm ở đáy màn hình khi form dài */
export function SaveBar({
  cancelHref,
  saving,
  label,
  className,
}: {
  cancelHref: string;
  saving: boolean;
  label: string;
  className: string;
}) {
  // Điện thoại: dính sát đáy, rộng hết màn hình. Máy tính: thanh nổi bên phải
  return (
    <div className="sticky bottom-0 z-30 -mx-4 -mb-4 flex gap-3 rounded-t-2xl border-t bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_16px_rgb(0_0_0/0.08)] md:bottom-3 md:mx-0 md:mb-0 md:justify-end md:rounded-2xl md:border md:bg-card/90 md:pb-3 md:shadow-lg md:backdrop-blur">
      <Link
        href={cancelHref}
        className={cn(
          'flex-1 md:flex-none',
          saving && 'pointer-events-none opacity-50',
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="lg"
          className="h-11 w-full max-md:border-border md:h-9 md:w-auto"
        >
          Hủy
        </Button>
      </Link>
      <Button
        type="submit"
        size="lg"
        disabled={saving}
        className={cn(
          'h-11 min-w-36 flex-2 gap-2 text-white md:h-9 md:flex-none',
          className,
        )}
      >
        {saving ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Save className="size-4" />
        )}
        {saving ? 'Đang lưu...' : label}
      </Button>
    </div>
  );
}

export function RowNumber({
  value,
  className,
}: {
  value: number;
  className: string;
}) {
  return (
    <span
      className={cn(
        'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
        className,
      )}
    >
      {value}
    </span>
  );
}
