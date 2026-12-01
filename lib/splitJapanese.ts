const KANJI = /[\p{Script=Han}々]/u;

/**
 * Ô tiếng Nhật thường là "せわ　世話" hoặc "世話　せわ": phần có chữ Hán
 * là chữ viết, phần còn lại là cách đọc. Không phân biệt được thì coi
 * phần đầu là cách đọc. Không tách được thì trả cả chuỗi làm chữ chính.
 */
export function splitJapanese(text: string): {
  main: string;
  reading?: string;
} {
  const parts = text
    .trim()
    .split(/　|\t|\s{2,}/)
    .filter(Boolean);
  if (parts.length < 2) return { main: parts[0] ?? '' };

  const written = parts.filter((part) => KANJI.test(part));
  const spoken = parts.filter((part) => !KANJI.test(part));
  if (written.length && spoken.length) {
    return { main: written.join(' '), reading: spoken.join(' ') };
  }

  const [first, ...rest] = parts;
  return { main: rest.join(' '), reading: first };
}

/** Chữ càng dài càng thu nhỏ, để không bị ngắt giữa từ */
export function japaneseSize(text: string): string {
  const length = [...text].length;
  if (length <= 3) return 'text-7xl md:text-8xl';
  if (length <= 6) return 'text-5xl md:text-7xl';
  if (length <= 10) return 'text-3xl md:text-5xl';
  return 'text-2xl md:text-4xl';
}
