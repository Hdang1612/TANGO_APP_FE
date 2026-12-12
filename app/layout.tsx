import type { Metadata, Viewport } from 'next';
import { Inter, Zen_Maru_Gothic } from 'next/font/google';
import Link from 'next/link';
import { Toaster } from '@/components/ui/sonner';
import { PwaSetup } from '@/components/PwaSetup';
import { GlobalLoadingOverlay } from '@/components/GlobalLoadingOverlay';
import { AuthButton } from '@/components/AuthButton';
import { AuthGate } from '@/components/AuthGate';
import { BottomNav } from '@/components/BottomNav';
import { GlobalSearch } from '@/components/GlobalSearch';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ThemeToggle } from '@/components/ThemeToggle';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-inter',
});

// Inter không có kana, kanji nên trình duyệt tự lấy chữ Nhật từ font này
const japanese = Zen_Maru_Gothic({
  // Chỉ lấy 2 độ đậm: mỗi độ đậm là hơn 100 file font phải tải lúc build
  weight: ['500', '700'],
  preload: false,
  variable: '--font-japanese',
});

export const metadata: Metadata = {
  title: 'Tango',
  description: 'Học từ vựng, Hán tự và ngữ pháp tiếng Nhật',
  appleWebApp: { capable: true, title: 'Tango', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Cần để env(safe-area-inset-*) có giá trị trên iPhone
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`h-full antialiased ${inter.variable} ${japanese.variable}`}
      // next-themes gắn class theme trước khi React chạy
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <ThemeProvider>
          <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur">
            <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-4">
              <Link
                href="/"
                className="group flex items-center gap-2.5 transition-opacity hover:opacity-85 cursor-pointer"
              >
                <span
                  aria-hidden
                  className="flex size-8 md:size-9 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground transition-transform duration-300 group-hover:-rotate-8"
                >
                  語
                </span>
                <span className="text-lg md:text-xl font-black uppercase tracking-widest">
                  Tango
                </span>
              </Link>
              <div className="flex items-center gap-1.5">
                <GlobalSearch />
                <ThemeToggle />
                <AuthButton />
              </div>
            </div>
          </header>
          <PwaSetup />
          <main className="flex-1 container mx-auto p-4 md:p-6 lg:p-8">
            <AuthGate>{children}</AuthGate>
          </main>
          <BottomNav />
          <GlobalLoadingOverlay />
          <Toaster mobileOffset={{ bottom: 88 }} />
        </ThemeProvider>
      </body>
    </html>
  );
}
