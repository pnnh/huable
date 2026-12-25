export const PAGE_SIZE = 16;
export const TREE_EXPAND_LIMIT = 64;
export const BATCH_LIMIT = 16;

/** D1 LIKE 模式上限 50 字节，预留两侧 %。 */
export function clampSearchQuery(query: string): string {
  const encoder = new TextEncoder();
  let value = query.trim();
  while (value && encoder.encode(value).length > 48) {
    value = value.slice(0, -1);
  }
  return value;
}

export function parsePage(raw: string | undefined): number {
  return Math.max(1, parseInt(raw ?? "1", 10) || 1);
}
