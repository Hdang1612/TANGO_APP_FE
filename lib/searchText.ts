import { toKana } from 'wanakana';
import { Grammar, Kanji, Vocabulary } from '@/types';

// Bảng chữ có dấu -> không dấu của tiếng Việt (đ không phân rã bằng NFD)
const stripMarks = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');

/** "Thế Thoại" -> "the thoai" */
export function foldVietnamese(text: string): string {
  return stripMarks(text).toLowerCase();
}

/** Katakana -> hiragana để hai bảng chữ khớp nhau, giữ nguyên dấu ー */
export function toHiragana(text: string): string {
  return text.replace(/[ァ-ヶ]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60),
  );
}

/** Chữ Latin gõ như romaji: "sewa" -> "せわ". Không đổi hết được thì bỏ */
function romajiToHiragana(token: string): string | null {
  if (!/^[a-z']+$/i.test(token)) return null;
  const kana = toKana(token.toLowerCase());
  // Một chữ kana quá ngắn sẽ khớp gần hết mọi thứ
  return /^[ぁ-ゖー]{2,}$/.test(kana) ? kana : null;
}

export interface Token {
  vietnamese: string;
  kana: string[];
}

export function toToken(raw: string): Token {
  const kana = [toHiragana(raw.toLowerCase())];
  const fromRomaji = romajiToHiragana(raw);
  if (fromRomaji) kana.push(fromRomaji);
  return { vietnamese: foldVietnamese(raw), kana };
}

export type Haystack = (string | null | undefined)[];
export type Matcher = (fields: Haystack) => boolean;

/**
 * Tạo hàm lọc cho một từ khóa. Nhiều từ cách nhau bằng dấu cách thì mỗi từ
 * đều phải xuất hiện ở đâu đó trong mục. Không có từ khóa thì trả null.
 */
export function createMatcher(query: string): Matcher | null {
  const tokens = query
    .split(/[\s　]+/)
    .filter(Boolean)
    .map(toToken);
  if (tokens.length === 0) return null;

  return (fields) => {
    const texts = fields
      .filter((field): field is string => !!field)
      .map((field) => ({
        vietnamese: foldVietnamese(field),
        kana: toHiragana(field.toLowerCase()),
      }));
    return tokens.every((token) =>
      texts.some(
        (text) =>
          text.vietnamese.includes(token.vietnamese) ||
          token.kana.some((kana) => text.kana.includes(kana)),
      ),
    );
  };
}

// Các trường được tìm của từng loại dữ liệu

export const vocabularyFields = (word: Vocabulary): Haystack => [
  word.japanese,
  word.vietnamese,
  word.hanViet,
];

export const kanjiFields = (kanji: Kanji): Haystack => [
  kanji.character,
  kanji.meaning,
  kanji.hanViet,
  kanji.onYomi,
  kanji.kunYomi,
  kanji.mnemonic,
  kanji.mnemonicTip,
  ...(kanji.examples ?? []).flatMap((example) => [
    example.word,
    example.reading,
    example.meaning,
  ]),
];

export const grammarFields = (grammar: Grammar): Haystack => [
  grammar.name,
  grammar.usage,
  grammar.structure,
  ...(grammar.examples ?? []).flatMap((example) => [
    example.japanese,
    example.vietnamese,
  ]),
];

/** Gửi kèm BE khi từ khóa gõ bằng romaji một từ: "sewa" -> "せわ" */
export function kanaForSearch(query: string): string | undefined {
  const q = query.trim();
  return /\s/.test(q) ? undefined : (romajiToHiragana(q) ?? undefined);
}

// Đổi từng ký tự mà độ dài không đổi, để vị trí khớp với chuỗi gốc
const mapChars = (text: string, convert: (char: string) => string) =>
  [...text]
    .map((char) => {
      const converted = convert(char);
      return converted.length === char.length ? converted : char;
    })
    .join('');

/** Vị trí các đoạn của `text` khớp với từ khóa, dùng để tô sáng */
export function highlightRanges(
  text: string,
  query: string,
): { text: string; ranges: [number, number][] } {
  const normalized = text.normalize('NFC');
  const folded = mapChars(normalized, foldVietnamese);
  const kana = mapChars(normalized, (char) => toHiragana(char.toLowerCase()));
  const ranges: [number, number][] = [];

  const collect = (haystack: string, needle: string) => {
    if (!needle) return;
    for (
      let at = haystack.indexOf(needle);
      at !== -1;
      at = haystack.indexOf(needle, at + needle.length)
    ) {
      ranges.push([at, at + needle.length]);
    }
  };
  for (const token of query
    .split(/[\s　]+/)
    .filter(Boolean)
    .map(toToken)) {
    collect(folded, token.vietnamese);
    token.kana.forEach((needle) => collect(kana, needle));
  }

  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
  }
  return { text: normalized, ranges: merged };
}
