export type ToolFields = {
  title: string;
  intro: string;
  url: string;
};

export function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseToolFields(input: Record<string, unknown>): ToolFields | null {
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const intro = typeof input.intro === "string" ? input.intro.trim() : "";
  const url = typeof input.url === "string" ? input.url.trim() : "";
  if (!title || !intro || !isHttpUrl(url)) return null;
  return { title, intro, url };
}
