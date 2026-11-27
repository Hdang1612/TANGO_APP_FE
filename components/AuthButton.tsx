'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogIn, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';

export function AuthButton() {
  const pathname = usePathname();
  const status = useAuthStore((state) => state.status);
  const logout = useAuthStore((state) => state.logout);

  if (status === 'unknown' || pathname === '/login') return null;

  if (status === 'admin') {
    return (
      <Button
        variant="outline"
        className="gap-2 cursor-pointer"
        onClick={() => {
          logout();
          toast.success('Đã đăng xuất');
        }}
      >
        <LogOut className="w-4 h-4" />
        Đăng xuất
      </Button>
    );
  }

  return (
    <Link href={`/login?next=${encodeURIComponent(pathname)}`}>
      <Button variant="ghost" className="gap-2 cursor-pointer">
        <LogIn className="w-4 h-4" />
        Đăng nhập
      </Button>
    </Link>
  );
}
