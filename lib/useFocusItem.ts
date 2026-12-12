'use client';

import { useEffect } from 'react';

const WAIT_MS = 4000;

/**
 * Mở từ kết quả tìm kiếm (?focus=<id>): cuộn tới mục có data-focus-id tương
 * ứng và nháy sáng nó. `ready` là lúc dữ liệu đã tải; mục có thể xuất hiện
 * muộn hơn (nhóm vừa mở ra) nên đợi tối đa vài giây.
 */
export function useFocusItem(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    const id = new URLSearchParams(window.location.search).get('focus');
    if (!id) return;
    const selector = `[data-focus-id="${CSS.escape(id)}"]`;

    let flashed: Element | null = null;
    let clearTimer: ReturnType<typeof setTimeout> | undefined;

    const flash = (element: Element) => {
      flashed = element;
      element.scrollIntoView({ block: 'center', behavior: 'smooth' });
      // Bố cục còn dịch chuyển khi nhóm vừa mở, nên căn lại một lần nữa
      setTimeout(() => element.scrollIntoView({ block: 'center' }), 400);
      element.classList.add('focus-flash');
      clearTimer = setTimeout(
        () => element.classList.remove('focus-flash'),
        2600,
      );
    };

    const existing = document.querySelector(selector);
    if (existing) {
      flash(existing);
    } else {
      const observer = new MutationObserver(() => {
        const element = document.querySelector(selector);
        if (!element) return;
        observer.disconnect();
        flash(element);
      });
      observer.observe(document.body, { childList: true, subtree: true });
      const giveUp = setTimeout(() => observer.disconnect(), WAIT_MS);
      return () => {
        observer.disconnect();
        clearTimeout(giveUp);
        clearTimeout(clearTimer);
        flashed?.classList.remove('focus-flash');
      };
    }

    return () => {
      clearTimeout(clearTimer);
      flashed?.classList.remove('focus-flash');
    };
  }, [ready]);
}
