import { Grammar } from '@/types';

export type RandomFn = () => number;

/** Một câu hỏi trắc nghiệm ngữ pháp, chưa gắn với giao diện */
export interface GrammarQuestion {
  id: string;
  kind: 'blank' | 'meaning';
  /** 'blank': các đoạn của câu, chỗ trống nằm ở `blank: true` */
  sentence?: { text: string; blank: boolean }[];
  /** 'blank': nghĩa tiếng Việt của câu để gợi ý */
  hint?: string;
  /** 'meaning': ý nghĩa của mẫu */
  usage?: string;
  options: { text: string; correct: boolean }[];
}

export interface GrammarQuizConfig {
  /** Số câu tối đa; bỏ trống là lấy hết */
  count?: number;
  /** Số đáp án mỗi câu */
  optionCount?: number;
  random?: RandomFn;
}

const MIN_OPTIONS = 2;
const SEPARATORS = /[・、,，／/]/;
const WILDCARD = /[〜～~…⋯]+/;
const PARENS = /[（(]([^）)]*)[）)]/g;

/** Trộn ngẫu nhiên (Fisher-Yates), không sửa mảng gốc */
function shuffleWith<T>(items: readonly T[], random: RandomFn): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const compact = (text: string) => text.replace(/[\s　]+/g, '');

/** Tên mẫu để hiển thị: gọn khoảng trắng, giữ nguyên ký hiệu 〜 */
export function displayName(name: string): string {
  return name.replace(/[\s　]+/g, ' ').trim();
}

/**
 * Các cách viết của một mẫu, mỗi cách là danh sách đoạn phải xuất hiện theo
 * thứ tự trong câu. Ví dụ:
 *   "〜〜　に比べ（て）"      -> [["に比べて"], ["に比べ"]]
 *   "〜　度に（たびに）" -> [["度に"], ["たびに"]]
 *   "〜たとえ〜ても"         -> [["たとえ", "ても"]]
 */
export function patternVariants(name: string): string[][] {
  const variants: string[][] = [];
  const add = (segments: string[]) => {
    const clean = segments.map(compact).filter(Boolean);
    if (clean.join('').length < 2) return;
    if (!variants.some((item) => item.join('|') === clean.join('|'))) {
      variants.push(clean);
    }
  };

  for (const alternative of name.split(SEPARATORS)) {
    const inside = [...alternative.matchAll(PARENS)].map((match) => match[1]);
    const base = alternative.replace(PARENS, '');
    const segments = base.split(WILDCARD);
    add(segments);
    for (const extra of inside) {
      // "に比べ（て）": phần trong ngoặc có thể nối thêm vào cuối
      add([...segments.slice(0, -1), segments[segments.length - 1] + extra]);
      // "度に（たびに）": hoặc là cách viết khác của cả mẫu
      add(extra.split(WILDCARD));
    }
  }
  // Ưu tiên cách viết dài nhất để che hết chỗ cần che
  return variants.sort((a, b) => b.join('').length - a.join('').length);
}

interface Match {
  /** Vị trí [bắt đầu, kết thúc) của từng đoạn trong câu */
  spans: [number, number][];
}

function findPattern(sentence: string, variants: string[][]): Match | null {
  for (const segments of variants) {
    const spans: [number, number][] = [];
    let from = 0;
    for (const segment of segments) {
      const at = sentence.indexOf(segment, from);
      if (at === -1) break;
      spans.push([at, at + segment.length]);
      from = at + segment.length;
    }
    if (spans.length === segments.length) return { spans };
  }
  return null;
}

/** Che mẫu ngữ pháp trong câu, trả null nếu không tìm thấy mẫu */
export function blankSentence(
  sentence: string,
  name: string,
): { text: string; blank: boolean }[] | null {
  const text = sentence.trim();
  const match = findPattern(text, patternVariants(name));
  if (!match) return null;

  const parts: { text: string; blank: boolean }[] = [];
  let cursor = 0;
  for (const [start, end] of match.spans) {
    if (start > cursor)
      parts.push({ text: text.slice(cursor, start), blank: false });
    parts.push({ text: text.slice(start, end), blank: true });
    cursor = end;
  }
  if (cursor < text.length)
    parts.push({ text: text.slice(cursor), blank: false });
  return parts;
}

/**
 * Chọn đáp án sai: cùng nhóm trước (dễ nhầm hơn), thiếu thì lấy nhóm khác.
 * `conflicts` loại những mẫu cũng đúng với câu hỏi.
 */
function pickDistractors(
  target: Grammar,
  pool: Grammar[],
  want: number,
  random: RandomFn,
  conflicts: (other: Grammar) => boolean,
): Grammar[] {
  const targetName = compact(target.name);
  const seen = new Set<string>([targetName]);
  const usable = pool.filter((other) => {
    const key = compact(other.name);
    if (other.id === target.id || seen.has(key) || conflicts(other)) {
      return false;
    }
    seen.add(key);
    return true;
  });
  const sameGroup = usable.filter(
    (other) => target.groupId && other.groupId === target.groupId,
  );
  const rest = usable.filter((other) => !sameGroup.includes(other));
  return [
    ...shuffleWith(sameGroup, random),
    ...shuffleWith(rest, random),
  ].slice(0, want);
}

function blankQuestion(
  target: Grammar,
  pool: Grammar[],
  optionCount: number,
  random: RandomFn,
): GrammarQuestion | null {
  const candidates = shuffleWith(target.examples ?? [], random);
  for (const example of candidates) {
    const sentence = blankSentence(example.japanese ?? '', target.name);
    if (!sentence) continue;
    const text = example.japanese.trim();
    const wrong = pickDistractors(
      target,
      pool,
      optionCount - 1,
      random,
      // Mẫu khác cũng nằm trong câu thì cũng có thể là đáp án đúng
      (other) => findPattern(text, patternVariants(other.name)) !== null,
    );
    if (wrong.length + 1 < MIN_OPTIONS) return null;
    return {
      id: `blank-${target.id}`,
      kind: 'blank',
      sentence,
      hint: example.vietnamese?.trim() || undefined,
      options: shuffleWith(
        [
          { text: displayName(target.name), correct: true },
          ...wrong.map((other) => ({
            text: displayName(other.name),
            correct: false,
          })),
        ],
        random,
      ),
    };
  }
  return null;
}

function meaningQuestion(
  target: Grammar,
  pool: Grammar[],
  optionCount: number,
  random: RandomFn,
): GrammarQuestion | null {
  const usage = target.usage?.trim();
  if (!usage) return null;
  const wrong = pickDistractors(
    target,
    pool,
    optionCount - 1,
    random,
    // Cùng ý nghĩa thì không phân biệt được
    (other) => compact(other.usage ?? '') === compact(usage),
  );
  if (wrong.length + 1 < MIN_OPTIONS) return null;
  return {
    id: `meaning-${target.id}`,
    kind: 'meaning',
    usage,
    options: shuffleWith(
      [
        { text: displayName(target.name), correct: true },
        ...wrong.map((other) => ({
          text: displayName(other.name),
          correct: false,
        })),
      ],
      random,
    ),
  };
}

/** Mỗi mẫu cho tối đa một câu điền chỗ trống và một câu hỏi ý nghĩa */
export function buildGrammarQuestions(
  grammars: Grammar[],
  { count, optionCount = 4, random = Math.random }: GrammarQuizConfig = {},
): GrammarQuestion[] {
  const questions = grammars.flatMap((grammar) => [
    blankQuestion(grammar, grammars, optionCount, random),
    meaningQuestion(grammar, grammars, optionCount, random),
  ]);
  const ready = shuffleWith(
    questions.filter((item): item is GrammarQuestion => item !== null),
    random,
  );
  return count ? ready.slice(0, count) : ready;
}
