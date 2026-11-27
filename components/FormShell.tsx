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
  return (
    <div className="sticky bottom-3 z-30 flex justify-end gap-3 rounded-2xl border bg-card/90 p-3 shadow-lg backdrop-blur">
      <Link
        href={cancelHref}
        className={cn(saving && 'pointer-events-none opacity-50')}
      >
        <Button type="button" variant="ghost" size="lg">
          Hủy
        </Button>
      </Link>
      <Button
        type="submit"
        size="lg"
        disabled={saving}
        className={cn('min-w-36 gap-2 text-white', className)}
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
