import { splitJapanese } from './splitJapanese';

/**
 * Ô tiếng Nhật thường có dạng "せわ　世話" hoặc "いじわる(な)　意地悪":
 * chỉ đọc phần cách đọc, bỏ phần trong ngoặc và dấu 〜.
 */
export function vocabularySpeechText(japanese: string): string {
  const { main, reading } = splitJapanese(japanese);
  const cleaned = (reading ?? main)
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
