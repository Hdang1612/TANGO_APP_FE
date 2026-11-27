/**
 * Ô tiếng Nhật thường là "せわ　世話": tách cách đọc và chữ viết.
 * Không tách được thì trả cả chuỗi làm chữ chính.
 */
export function splitJapanese(text: string): {
  main: string;
  reading?: string;
} {
  const [first, ...rest] = text.trim().split(/　|\t|\s{2,}/);
  const written = rest.join(' ').trim();
  return written ? { main: written, reading: first } : { main: first };
}

/** Chữ càng dài càng thu nhỏ, để không bị ngắt giữa từ */
export function japaneseSize(text: string): string {
  const length = [...text].length;
  if (length <= 3) return 'text-7xl md:text-8xl';
  if (length <= 6) return 'text-5xl md:text-7xl';
  if (length <= 10) return 'text-3xl md:text-5xl';
  return 'text-2xl md:text-4xl';
}
