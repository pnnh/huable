// 登录历史写入。sessions 表不参与鉴权。
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { sessions, createId } from "@/db/schema";

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function recordLoginHistory(userId: string, tokenHash: string, expiresAt: number): Promise<void> {
  const db = getDb();
  const existing = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(eq(sessions.tokenHash, tokenHash))
    .limit(1);
  if (existing.length > 0) return;

  await db.insert(sessions)
    .values({
      id: createId(),
      userId,
      createdAt: Date.now(),
      expiresAt,
      tokenHash,
    })
    .onConflictDoNothing()
    .run();
}
