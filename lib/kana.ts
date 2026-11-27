import { toKana } from 'wanakana';

/** Chuyển romaji sang hiragana trong lúc đang gõ */
export function romajiToKana(value: string): string {
  const lower = value.toLowerCase();
  // wanakana đổi "nn" thành "ん" ngay, khiến "onna" ra "おんあ".
  // Giữ nguyên chuỗi n ở cuối cho tới khi biết ký tự tiếp theo.
  const pending = lower.match(/n{2,}$/)?.[0] ?? '';
  const head = lower.slice(0, lower.length - pending.length);
  // "nna" (kiểu Google IME) và "nnna" (kiểu MS IME) đều ra "んな"
  const prepared = head.replace(/n{2,3}(?=[aiueoy])/g, 'んn');
  return toKana(prepared, { IMEMode: true }) + pending;
}

/** Coi katakana và hiragana là như nhau, giữ nguyên dấu ー */
function foldKatakana(text: string): string {
  return text.replace(/[ァ-ヶ]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60),
  );
}

/** Chuẩn hóa trước khi so đáp án từ vựng */
export function normalizeJapanese(text: string): string {
  return (
    foldKatakana(text.trim().toLowerCase())
      // "n" hoặc "nn" còn sót sau chữ kana ở cuối câu là "ん"
      .replace(/(?<=[ぁ-ゖー])n{1,2}$/, 'ん')
  );
}
