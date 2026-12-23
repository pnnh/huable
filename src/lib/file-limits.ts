export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;
export const MAX_QUEUE_SIZE = 10;
export const MAX_CONCURRENT_UPLOADS = 2;
export const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_ATTACHMENTS_PER_FILE = 10;

export const IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;

export function detectMimeType(filename: string, reportedType?: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".md") || lower.endsWith(".markdown")) return "text/markdown";
  if (lower.endsWith(".txt")) return "text/plain";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (reportedType && IMAGE_MIME_TYPES.includes(reportedType as (typeof IMAGE_MIME_TYPES)[number])) {
    return reportedType;
  }
  return "application/octet-stream";
}

export function isImageMime(mimeType: string): boolean {
  return (IMAGE_MIME_TYPES as readonly string[]).includes(mimeType);
}
