'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { onUnauthorized } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';

// Trang tạo và sửa chỉ dành cho quản lý
const ADMIN_PATH = /\/(create|edit)\/?$/;

/** Khôi phục phiên đăng nhập và chặn khách vào trang tạo, sửa */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const status = useAuthStore((state) => state.status);
  const blocked = ADMIN_PATH.test(pathname) && status !== 'admin';

  useEffect(() => {
    onUnauthorized(() => useAuthStore.getState().expire());
    useAuthStore.getState().init();
  }, []);

  useEffect(() => {
    if (blocked && status === 'guest') {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [blocked, status, pathname, router]);

  if (blocked) {
    return (
      <div className="flex justify-center py-20 text-slate-400">
        <Loader2 aria-label="Đang kiểm tra" className="w-8 h-8 animate-spin" />
      </div>
    );
  }
  return children;
}
