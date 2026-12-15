import { describe, expect, it } from 'vitest';
import { Grammar } from '@/types';
import {
  blankSentence,
  buildGrammarQuestions,
  displayName,
  patternVariants,
} from './grammarQuiz';

const grammar = (
  id: string,
  name: string,
  extra: Partial<Grammar> = {},
): Grammar => ({
  id,
  name,
  usage: `Nghĩa của ${name}`,
  createdAt: '',
  updatedAt: '',
  ...extra,
});

/** Bộ sinh số giả ngẫu nhiên cố định để test lặp lại được */
const seeded = (seed = 7) => {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
};

const joined = (parts: { text: string; blank: boolean }[] | null) =>
  parts?.map((part) => (part.blank ? `[${part.text}]` : part.text)).join('');

describe('patternVariants', () => {
  it('bỏ ký hiệu 〜 và khoảng trắng', () => {
    expect(patternVariants('〜　だらけ')).toEqual([['だらけ']]);
    expect(patternVariants('~せいで')).toEqual([['せいで']]);
  });

  it('phần trong ngoặc có thể nối thêm hoặc là cách viết khác', () => {
    expect(patternVariants('〜〜　に比べ（て）')).toEqual([
      ['に比べて'],
      ['に比べ'],
    ]);
    expect(patternVariants('〜　度に　　（たびに）')).toEqual(
      expect.arrayContaining([['度に'], ['たびに']]),
    );
  });

  it('tách các cách viết bằng 、 và ・', () => {
    const variants = patternVariants('~ とおりに、〜どおりに');
    expect(variants).toEqual(
      expect.arrayContaining([['とおりに'], ['どおりに']]),
    );
    expect(patternVariants('~　について　・　〜　につき')).toEqual(
      expect.arrayContaining([['について'], ['につき']]),
    );
  });

  it('mẫu có hai vế giữ thành hai đoạn theo thứ tự', () => {
    expect(patternVariants('〜たとえ　　〜ても')).toEqual([['たとえ', 'ても']]);
  });

  it('bỏ cách viết quá ngắn', () => {
    expect(patternVariants('〜て')).toEqual([]);
  });
});

describe('blankSentence', () => {
  it('che mẫu trong câu', () => {
    expect(joined(blankSentence('彼のおかげで合格した', '〜おかげ'))).toBe(
      '彼の[おかげ]で合格した',
    );
  });

  it('che cả hai vế của mẫu hai đoạn', () => {
    expect(
      joined(blankSentence('たとえ雨が降っても行く', '〜たとえ　〜ても')),
    ).toBe('[たとえ]雨が降っ[ても]行く');
  });

  it('chọn cách viết dài nhất có trong câu', () => {
    expect(joined(blankSentence('姉に比べて背が低い', '〜に比べ（て）'))).toBe(
      '姉[に比べて]背が低い',
    );
    expect(joined(blankSentence('姉に比べ背が低い', '〜に比べ（て）'))).toBe(
      '姉[に比べ]背が低い',
    );
  });

  it('không có mẫu trong câu thì trả null', () => {
    expect(blankSentence('今日は晴れです', '〜だらけ')).toBeNull();
  });

  it('hai vế sai thứ tự thì không khớp', () => {
    expect(blankSentence('ても行くたとえ', '〜たとえ　〜ても')).toBeNull();
  });
});

describe('displayName', () => {
  it('gọn khoảng trắng', () => {
    expect(displayName('〜　　から　〜　にかけて')).toBe('〜 から 〜 にかけて');
  });
});

describe('buildGrammarQuestions', () => {
  const list = [
    grammar('1', '〜だらけ', {
      groupId: 'g1',
      examples: [
        { japanese: '部屋がごみだらけだ', vietnamese: 'Phòng toàn rác' },
      ],
    }),
    grammar('2', '〜おかげ', {
      groupId: 'g1',
      examples: [{ japanese: '友達のおかげで助かった' }],
    }),
    grammar('3', '〜せいで', {
      groupId: 'g1',
      examples: [{ japanese: '雨のせいで遅れた' }],
    }),
    grammar('4', '〜たら', { groupId: 'g2', usage: 'Nếu' }),
    grammar('5', 'かもしれません', { groupId: 'g2' }),
  ];

  it('mỗi câu có đúng một đáp án đúng và không trùng đáp án', () => {
    const questions = buildGrammarQuestions(list, { random: seeded() });
    expect(questions.length).toBeGreaterThan(0);
    for (const question of questions) {
      expect(question.options.filter((item) => item.correct)).toHaveLength(1);
      const texts = question.options.map((item) => item.text);
      expect(new Set(texts).size).toBe(texts.length);
      expect(question.options.length).toBeLessThanOrEqual(4);
    }
  });

  it('chỉ tạo câu điền chỗ trống từ ví dụ chứa mẫu', () => {
    const questions = buildGrammarQuestions(list, { random: seeded() });
    const blanks = questions.filter((item) => item.kind === 'blank');
    expect(blanks.map((item) => item.id).sort()).toEqual([
      'blank-1',
      'blank-2',
      'blank-3',
    ]);
    expect(blanks.every((item) => item.sentence?.some((p) => p.blank))).toBe(
      true,
    );
  });

  it('mẫu không có ví dụ vẫn có câu hỏi ý nghĩa', () => {
    const questions = buildGrammarQuestions(list, { random: seeded() });
    expect(questions.some((item) => item.id === 'meaning-4')).toBe(true);
  });

  it('đáp án sai ưu tiên cùng nhóm', () => {
    const questions = buildGrammarQuestions(list, {
      optionCount: 3,
      random: seeded(),
    });
    const question = questions.find((item) => item.id === 'meaning-1');
    expect(question?.options.map((item) => item.text).sort()).toEqual(
      ['〜おかげ', '〜せいで', '〜だらけ'].sort(),
    );
  });

  it('loại đáp án sai cũng khớp với câu', () => {
    const pool = [
      grammar('a', 'そうだ', {
        examples: [{ japanese: '雨が降りそうだ' }],
      }),
      grammar('b', 'そう'),
      grammar('c', 'みたい'),
      grammar('d', 'らしい'),
    ];
    const question = buildGrammarQuestions(pool, { random: seeded() }).find(
      (item) => item.id === 'blank-a',
    );
    expect(question?.options.map((item) => item.text)).not.toContain('そう');
  });

  it('loại đáp án sai có cùng ý nghĩa', () => {
    const pool = [
      grammar('a', 'から', { usage: 'Vì' }),
      grammar('b', 'ので', { usage: 'Vì' }),
      grammar('c', 'のに', { usage: 'Mặc dù' }),
    ];
    const question = buildGrammarQuestions(pool, { random: seeded() }).find(
      (item) => item.id === 'meaning-a',
    );
    expect(question?.options.map((item) => item.text).sort()).toEqual([
      'から',
      'のに',
    ]);
  });

  it('không đủ đáp án thì bỏ câu', () => {
    expect(buildGrammarQuestions([list[0]], { random: seeded() })).toEqual([]);
  });

  it('giới hạn số câu', () => {
    expect(
      buildGrammarQuestions(list, { count: 3, random: seeded() }),
    ).toHaveLength(3);
  });
});
