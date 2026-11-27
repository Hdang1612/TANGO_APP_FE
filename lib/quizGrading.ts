import { normalizeJapanese } from '@/lib/kana';
import { Kanji } from '@/types';

/** Chấp nhận khi đáp án chứa chữ đã gõ hoặc ngược lại */
export function gradeVocabulary(input: string, japanese: string): boolean {
  const user = normalizeJapanese(input);
  const answer = normalizeJapanese(japanese);
  return answer.includes(user) || user.includes(answer);
}

// Bỏ dấu tiếng Việt để gõ "nhat" vẫn khớp "NHẬT"
function removeAccents(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/** Khớp âm Hán Việt, nghĩa, âm On hoặc Kun */
export function gradeKanji(input: string, kanji: Kanji): boolean {
  const raw = input.trim().toLowerCase();
  const user = removeAccents(raw);
  const matches = (value: string) => {
    const answer = removeAccents(value);
    return !!answer && (answer.includes(user) || user.includes(answer));
  };
  const reading = (value?: string) =>
    !!value && value.toLowerCase().includes(raw);

  return (
    matches(kanji.hanViet || '') ||
    matches(kanji.meaning || '') ||
    reading(kanji.onYomi) ||
    reading(kanji.kunYomi)
  );
}
