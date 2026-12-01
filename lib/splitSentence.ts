// Trợ từ, đuôi câu... được ghép vào mảnh đứng trước cho đỡ vụn
const ATTACH = new Set(
  (
    'は が を に へ で と も の や か ね よ な わ ぞ さ て た だ し ば ら り れ う ' +
    'から まで より ので のに けど けれど たら なら ても でも ては ' +
    'です でし だっ ます まし ませ ま せん せ ん じゃな しくて ない なく なかっ たい そう よう らしい らしく ' +
    'みたい はず しょう でしょう だろう しれ いる い ある あり あっ する して し た った って んで ず'
  ).split(' '),
);

const PUNCTUATION = /^[\s、。，．,.!?！？「」『』…〜～・]+$/u;
const KANJI_END = /[\p{Script=Han}々]$/u;
const HIRAGANA = /^\p{Script=Hiragana}+$/u;

/** Cắt câu tiếng Nhật thành các mảnh cỡ một cụm từ */
export function splitSentence(sentence: string): string[] {
  const segmenter = new Intl.Segmenter('ja', { granularity: 'word' });
  const chunks: string[] = [];

  for (const { segment } of segmenter.segment(sentence.trim())) {
    if (PUNCTUATION.test(segment)) continue;
    const previous = chunks[chunks.length - 1];
    const attach =
      previous !== undefined &&
      (ATTACH.has(segment) ||
        // Đuôi chia của động từ, tính từ: 降っ + た, 行き
        (KANJI_END.test(previous) && HIRAGANA.test(segment)));
    if (attach) chunks[chunks.length - 1] = previous + segment;
    else chunks.push(segment);
  }

  return chunks;
}
