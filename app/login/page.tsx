'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/useAuthStore';

// Chỉ quay lại đường dẫn trong app, tránh bị dẫn sang trang khác
function safeNext(next: string | null): string {
  return next && /^\/(?![/\\])/.test(next) ? next : '/';
}

function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const status = useAuthStore((state) => state.status);
  const login = useAuthStore((state) => state.login);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (status === 'admin') router.replace(next);
  }, [status, next, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    if (!(await login(username.trim(), password))) setSubmitting(false);
  };

  return (
    <Card className="rise mx-auto mt-4 w-full max-w-sm rounded-3xl py-6 shadow-xl">
      <CardHeader className="justify-items-center text-center">
        <span className="mb-2 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Lock className="size-6" />
        </span>
        <CardTitle className="text-xl md:text-2xl">Đăng nhập quản lý</CardTitle>
        <CardDescription>
          Không đăng nhập vẫn xem và học được bình thường.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Tên đăng nhập</Label>
            <Input
              id="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Mật khẩu</Label>
            <div className="relative">
              <Input
                id="password"
                type={visible ? 'text' : 'password'}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 pr-12"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                aria-pressed={visible}
                className="absolute top-1 right-1 text-muted-foreground"
                onClick={() => setVisible((value) => !value)}
              >
                {visible ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
            </div>
          </div>
          <Button
            type="submit"
            disabled={submitting}
            className="h-11 w-full gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Đăng nhập
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
