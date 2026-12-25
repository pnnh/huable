import { detectMimeType } from "@/lib/file-limits";

const DEFAULT_HOSTS = ["huable.xyz", "weable.xyz", "calieo.xyz", "sfx.xyz"];

export function allowedFileUrlHosts(): string[] {
  const raw = process.env.FILE_URL_ALLOWED_HOSTS?.trim();
  if (!raw) return DEFAULT_HOSTS;
  return raw.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
}

export function parseOptionalSize(value: unknown): number {
  if (value === undefined || value === null || value === "") return 0;
  const size = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(size) || size < 0) return 0;
  return Math.floor(size);
}

export function resolveMimeType(filename: string, mimeType: unknown): string {
  if (typeof mimeType === "string" && mimeType.trim()) return mimeType.trim();
  return detectMimeType(filename);
}

export function isAllowedFileUrl(raw: string, allowHttp = process.env.NODE_ENV === "development"): boolean {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return false;
  }
  if (parsed.username || parsed.password) return false;
  if (parsed.protocol === "https:") {
    // ok
  } else if (parsed.protocol === "http:" && allowHttp) {
    // ok
  } else {
    return false;
  }
  const host = parsed.hostname.toLowerCase().replace(/\.$/, "");
  return allowedFileUrlHosts().some((base) => host === base || host.endsWith(`.${base}`));
}
