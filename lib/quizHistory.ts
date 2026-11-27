export type QuestionStatus = 'pending' | 'correct' | 'wrong' | 'skipped';

export interface HistoryRecord {
  index: number;
  status: QuestionStatus;
  userAnswer: string;
}

/**
 * Mỗi câu một kết quả. Đã đúng hoặc sai thì giữ nguyên (làm lại chỉ để luyện),
 * riêng câu bỏ qua được tính lại.
 */
export function recordResult(
  history: HistoryRecord[],
  record: HistoryRecord,
): HistoryRecord[] {
  const existing = history.find((item) => item.index === record.index);
  if (!existing) return [...history, record];
  if (existing.status !== 'skipped') return history;
  return history.map((item) => (item === existing ? record : item));
}

export function countStatus(history: HistoryRecord[], status: QuestionStatus) {
  return history.filter((item) => item.status === status).length;
}

/** Câu chưa làm tiếp theo sau câu hiện tại, hết thì vòng lại đầu */
export function nextUnanswered(
  history: HistoryRecord[],
  currentIndex: number,
  total: number,
): number | null {
  const answered = new Set(history.map((item) => item.index));
  for (let step = 1; step < total; step++) {
    const index = (currentIndex + step) % total;
    if (!answered.has(index)) return index;
  }
  return null;
}
