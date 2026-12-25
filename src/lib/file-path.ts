const RESERVED_CHARS = /[\\/:*?"<>|]/;
const PRIVATE_SPACE = "private";

export class FilePathError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FilePathError";
  }
}

export function spaceKeyFor(channelId: string | null): string {
  return channelId ?? PRIVATE_SPACE;
}

export function normalizePath(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.replace(/^\/+|\/+$/g, "");
}

export function splitKey(key: string): string[] {
  return key.split("/").filter(Boolean);
}

export function basename(key: string): string {
  const parts = splitKey(key);
  return parts[parts.length - 1] ?? "";
}

export function parentPath(key: string): string {
  const parts = splitKey(key);
  parts.pop();
  return parts.join("/");
}

export function joinPath(parent: string, name: string): string {
  return parent ? `${parent}/${name}` : name;
}

export function isKeepKey(key: string): boolean {
  return basename(key) === ".keep";
}

export function folderKeepKey(folderPath: string): string {
  return joinPath(folderPath, ".keep");
}

export function assertValidSegment(segment: string): void {
  if (!segment || segment === "." || segment === ".." || RESERVED_CHARS.test(segment)) {
    throw new FilePathError("invalid_path");
  }
}

export function assertValidKey(key: string): void {
  const normalized = normalizePath(key);
  if (!normalized) {
    throw new FilePathError("invalid_path");
  }
  for (const segment of splitKey(normalized)) {
    assertValidSegment(segment);
  }
}

export function assertValidFolderPath(path: string): void {
  const normalized = normalizePath(path);
  if (!normalized) return;
  for (const segment of splitKey(normalized)) {
    assertValidSegment(segment);
  }
}

/** SQLite 前缀范围：`prefix/` 到 `prefix0`（不含）。避免 D1 LIKE 模式 50 字节限制。 */
export function prefixRange(prefix: string): { start: string; end: string } {
  const normalized = normalizePath(prefix);
  return { start: `${normalized}/`, end: `${normalized}0` };
}

export function hasExtension(filename: string): boolean {
  const name = basename(filename);
  if (!name || name === "." || name === "..") return false;
  const dot = name.lastIndexOf(".");
  return dot >= 0 && dot < name.length - 1;
}

export function isNoteKey(key: string): boolean {
  const lower = basename(key).toLowerCase();
  return lower.endsWith(".md") || lower.endsWith(".markdown") || lower.endsWith(".txt");
}

export function isMarkdownKey(key: string): boolean {
  const lower = basename(key).toLowerCase();
  return lower.endsWith(".md") || lower.endsWith(".markdown");
}
