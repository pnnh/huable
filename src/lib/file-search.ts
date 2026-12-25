import { isKeepKey } from "@/lib/file-path";

export function matchChannelFiles<T extends { key: string; body: string; updatedAt: number }>(
  spaceFiles: T[],
  query: string,
): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return spaceFiles
    .filter((file) => !isKeepKey(file.key))
    .filter((file) => file.key.toLowerCase().includes(needle) || file.body.toLowerCase().includes(needle))
    .sort((a, b) => b.updatedAt - a.updatedAt);
}
