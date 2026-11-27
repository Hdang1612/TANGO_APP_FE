/**
 * Ô tiếng Nhật thường có dạng "せわ　世話" hoặc "いじわる(な)　意地悪":
 * chỉ lấy phần đầu (cách đọc), bỏ phần trong ngoặc và dấu 〜.
 */
export function vocabularySpeechText(japanese: string): string {
  const [first] = japanese.trim().split(/　|\t|\s{2,}/);
  const cleaned = first
    .replace(/[(（][^)）]*[)）]/g, '')
    .replace(/[〜～~]/g, '')
    .trim();
  return cleaned || japanese.trim();
}

/** Âm On/Kun: "ニチ, ジツ" hoặc "た.べる" */
export function readingSpeechText(reading: string): string {
  return reading
    .replace(/[.\-．〜～~]/g, '')
    .split(/[,，、/・;]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join('、');
}
