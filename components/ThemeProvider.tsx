'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

/** Mặc định theo máy, nhớ lựa chọn của người dùng */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
