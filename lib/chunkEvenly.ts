/** Chia thành các nhóm gần bằng nhau, mỗi nhóm tối đa `size` phần tử */
export function chunkEvenly<T>(items: readonly T[], size: number): T[][] {
  const count = Math.ceil(items.length / size);
  const chunks: T[][] = [];
  let start = 0;
  for (let i = 0; i < count; i++) {
    const length = Math.ceil((items.length - start) / (count - i));
    chunks.push(items.slice(start, start + length));
    start += length;
  }
  return chunks;
}
