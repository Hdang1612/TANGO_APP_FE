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

interface Token {
  vietnamese: string;
  kana: string[];
}

function toToken(raw: string): Token {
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
