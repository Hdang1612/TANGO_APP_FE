/** Khung chờ có hình dạng giống thẻ bài */
export function GridSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">{label}</span>
      <p className="appear-late text-center text-sm text-muted-foreground">
        Máy chủ đang khởi động, lần đầu có thể mất khoảng một phút.
      </p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            aria-hidden
            className="animate-pulse space-y-3 rounded-2xl border bg-card p-4"
          >
            <div className="h-5 w-2/3 rounded bg-muted" />
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-1/2 rounded bg-muted" />
            <div className="flex gap-2 pt-4">
              <div className="h-9 flex-1 rounded-lg bg-muted" />
              <div className="h-9 flex-1 rounded-lg bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
