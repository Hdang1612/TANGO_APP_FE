'use client';

import { useEffect } from 'react';

const MESSAGE = 'Bạn có thay đổi chưa lưu. Rời trang và bỏ chúng?';

/**
 * Hỏi trước khi đóng tab, tải lại hoặc bấm link khi đang soạn dở.
 * Nút Back của trình duyệt thì không chặn được.
 */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    // Bắt ở pha capture để chặn trước khi Next chuyển trang
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest('a[href]');
      if (!link || window.confirm(MESSAGE)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('beforeunload', onUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [dirty]);
}
