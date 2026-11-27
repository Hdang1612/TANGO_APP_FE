export interface ParsedVocabulary {
  japanese: string;
  vietnamese: string;
  hanViet: string;
}

export interface ParseError {
  line: number;
  content: string;
  reason: string;
}

/** Mỗi dòng: tiếng Nhật, nghĩa, Hán Việt (tùy chọn), cách nhau bằng Tab hoặc | */
export function parseVocabulary(input: string) {
  const items: ParsedVocabulary[] = [];
  const errors: ParseError[] = [];

  input.split(/\r?\n/).forEach((content, index) => {
    if (!content.trim()) return;

    const columns = content
      .split(content.includes('\t') ? '\t' : /[|｜]/)
      .map((column) => column.trim());
    // Bỏ các cột trống thừa ở cuối (hay gặp khi copy từ bảng tính)
    while (columns.length > 2 && !columns[columns.length - 1]) columns.pop();

    const [japanese, vietnamese, hanViet = ''] = columns;
    const fail = (reason: string) =>
      errors.push({ line: index + 1, content: content.trim(), reason });

    if (columns.length < 2) fail('thiếu dấu Tab hoặc |');
    else if (columns.length > 3) fail('nhiều hơn 3 cột');
    else if (!japanese) fail('thiếu tiếng Nhật');
    else if (!vietnamese) fail('thiếu nghĩa');
    else items.push({ japanese, vietnamese, hanViet });
  });

  return { items, errors };
}
