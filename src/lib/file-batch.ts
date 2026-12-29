import { and, eq, inArray } from "drizzle-orm";
import type { getDb } from "@/db/index";
import { approvalEvents, fileAttachments, files } from "@/db/schema";
import { isKeepKey } from "@/lib/file-path";
import { attachmentObjectKey, getStorage, mainFileObjectKey } from "@/lib/storage";
import { dropStoredFileIndex, reindexStoredFile } from "@/lib/file-index";

type Db = ReturnType<typeof getDb>;

const ID_RE = /^[a-zA-Z0-9_-]+$/;

export function parseFileIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is string => typeof id === "string" && ID_RE.test(id)))];
}

export async function loadChannelOwnedFiles(
  db: Db,
  userId: string,
  channelId: string,
  ids: string[],
) {
  if (ids.length === 0) return [];
  const rows = await db
    .select()
    .from(files)
    .where(and(eq(files.userId, userId), eq(files.channelId, channelId), inArray(files.id, ids)));
  return rows.filter((file) => !isKeepKey(file.key));
}

export async function publishChannelFiles(
  db: Db,
  userId: string,
  channelId: string,
  ids: string[],
  isAdmin: boolean,
) {
  const targets = await loadChannelOwnedFiles(db, userId, channelId, ids);
  const now = Date.now();
  const approvalStatus = isAdmin ? "approved" : "pending";

  for (const file of targets) {
    await db
      .update(files)
      .set({ approvalStatus, updatedAt: now })
      .where(eq(files.id, file.id));
    await reindexStoredFile(db, file.id);
    await db
      .update(approvalEvents)
      .set({ isHandled: true, handledBy: null, result: null, handledAt: now })
      .where(and(eq(approvalEvents.fileId, file.id), eq(approvalEvents.isHandled, false)));
    if (!isAdmin) {
      const [priorEvent] = await db
        .select({ id: approvalEvents.id })
        .from(approvalEvents)
        .where(eq(approvalEvents.fileId, file.id))
        .limit(1);
      await db.insert(approvalEvents).values({
        type: "file",
        fileId: file.id,
        action: priorEvent ? "updated" : "created",
        createdAt: now,
      });
    }
  }

  return { updated: targets.length, approvalStatus };
}

export async function loadOwnedFiles(
  db: Db,
  userId: string,
  channelId: string | null,
  ids: string[],
) {
  if (ids.length === 0) return [];
  const rows = await db
    .select()
    .from(files)
    .where(and(
      eq(files.userId, userId),
      channelId ? eq(files.channelId, channelId) : eq(files.spaceKey, "private"),
      inArray(files.id, ids),
    ));
  return rows.filter((file) => !isKeepKey(file.key));
}

export async function deleteOwnedFiles(
  db: Db,
  userId: string,
  channelId: string | null,
  ids: string[],
) {
  const targets = await loadOwnedFiles(db, userId, channelId, ids);
  const storage = getStorage();
  for (const file of targets) {
    const attachments = await db
      .select()
      .from(fileAttachments)
      .where(eq(fileAttachments.fileId, file.id));
    await Promise.all(attachments.map((item) => item.sourceUrl ? Promise.resolve() : storage.delete(attachmentObjectKey(file.id, item.filename)).catch(() => undefined)));
    if (!file.sourceUrl) {
      await storage.delete(mainFileObjectKey(file.id)).catch(() => undefined);
    }
    await db.delete(files).where(eq(files.id, file.id));
    await dropStoredFileIndex(db, file);
  }
  return { deleted: targets.length };
}

export async function deleteChannelFiles(
  db: Db,
  userId: string,
  channelId: string,
  ids: string[],
) {
  const targets = await loadChannelOwnedFiles(db, userId, channelId, ids);
  const storage = getStorage();
  for (const file of targets) {
    const attachments = await db
      .select()
      .from(fileAttachments)
      .where(eq(fileAttachments.fileId, file.id));
    await Promise.all(attachments.map((item) => item.sourceUrl ? Promise.resolve() : storage.delete(attachmentObjectKey(file.id, item.filename)).catch(() => undefined)));
    if (!file.sourceUrl) {
      await storage.delete(mainFileObjectKey(file.id)).catch(() => undefined);
    }
    await db.delete(files).where(eq(files.id, file.id));
    await dropStoredFileIndex(db, file);
  }
  return { deleted: targets.length };
}
