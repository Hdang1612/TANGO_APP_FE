'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { WifiOff } from 'lucide-react';
import { api } from '@/lib/api';

// Khớp màu header ở hai giao diện
const BAR_COLORS = { light: '#ffffff', dark: '#1d1d3d' };

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

/** Đăng ký service worker, tô màu thanh trạng thái, báo khi mất mạng */
export function PwaSetup() {
  const pathname = usePathname();
  const { resolvedTheme } = useTheme();
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );

  useEffect(() => {
    // Khi dev thì không lưu đệm, tránh thấy code cũ
    if (process.env.NODE_ENV !== 'production') return;
    if (!('serviceWorker' in navigator)) return;
    const url = `/sw.js?api=${encodeURIComponent(api.defaults.baseURL ?? '')}`;
    navigator.serviceWorker.register(url).catch(() => {});
  }, []);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then((registration) =>
      registration.active?.postMessage({ type: 'visit', path: pathname }),
    );
  }, [pathname]);

  useEffect(() => {
    const color = BAR_COLORS[resolvedTheme === 'dark' ? 'dark' : 'light'];
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute('content', color));
  }, [resolvedTheme, pathname]);

  if (online) return null;
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 bg-amber-100 px-4 py-1.5 text-center text-xs font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200"
    >
      <WifiOff className="size-3.5 shrink-0" />
      Đang ngoại tuyến: chỉ xem được phần đã mở
    </p>
  );
}
