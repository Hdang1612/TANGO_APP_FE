import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function StudyLoading() {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center space-y-3 py-24 text-center"
    >
      <Loader2 className="size-8 animate-spin text-primary" />
      <p className="text-sm font-medium text-muted-foreground">
        Đang tải bài học...
      </p>
    </div>
  );
}

export function StudyMessage({
  title,
  href,
  action,
}: {
  title: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 py-20 text-center">
      <h2 className="px-4 text-xl font-bold md:text-2xl">{title}</h2>
      {href && (
        <Link href={href}>
          <Button variant="outline">{action}</Button>
        </Link>
      )}
    </div>
  );
}
