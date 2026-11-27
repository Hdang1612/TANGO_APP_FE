import Link from 'next/link';
import { ArrowLeft, LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface LessonAction {
  href: string;
  label: string;
  icon: LucideIcon;
  className?: string;
}

export function LessonDetailHeader({
  title,
  description,
  count,
  backHref,
  editHref,
  actions,
  accent,
}: {
  title: string;
  description?: string;
  count: string;
  backHref: string;
  editHref?: string;
  actions: LessonAction[];
  accent: string;
}) {
  return (
    <div className="rise overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className={cn('h-1.5 bg-linear-to-r', accent)} />
      <div className="space-y-4 p-4 md:p-6">
        <div className="flex items-start gap-2">
          <Link href={backHref} className="shrink-0">
            <Button variant="ghost" size="icon-lg" aria-label="Quay lại">
              <ArrowLeft className="size-5" />
            </Button>
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-bold break-words md:text-3xl">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {[count, description].filter(Boolean).join(' · ')}
            </p>
          </div>
          {editHref && (
            <Link href={editHref} className="shrink-0">
              <Button variant="outline" size="lg">
                Chỉnh sửa
              </Button>
            </Link>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {actions.map(({ href, label, icon: Icon, className }) => (
            <Link key={href} href={href} className="min-w-32 flex-1">
              <Button
                variant="outline"
                size="lg"
                className={cn('h-11 w-full gap-2', className)}
              >
                <Icon className="size-4" />
                {label}
              </Button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
