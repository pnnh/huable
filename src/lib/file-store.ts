import { and, eq, gte, lt, or, sql } from "drizzle-orm";
import type { getDb } from "@/db/index";
import { approvalEvents, channels, files } from "@/db/schema";
import {
  assertValidFolderPath,
  assertValidKey,
  basename,
  isKeepKey,
  joinPath,
  normalizePath,
  parentPath,
  prefixRange,
  spaceKeyFor,
} from "@/lib/file-path";

type Db = ReturnType<typeof getDb>;

export class FileConflictError extends Error {
  constructor() {
    super("key_conflict");
    this.name = "FileConflictError";
  }
}

export class FileNotFoundError extends Error {
  constructor() {
    super("file_not_found");
    this.name = "FileNotFoundError";
  }
}

export async function resolveOwnedChannel(db: Db, userId: string, channelId: string | null) {
  if (!channelId) return null;
  const [channel] = await db
    .select()
    .from(channels)
    .where(and(eq(channels.id, channelId), eq(channels.userId, userId)))
    .limit(1);
  if (!channel) {
    throw new FileNotFoundError();
  }
  return channel;
}

export async function assertUniqueKey(
  db: Db,
  userId: string,
  channelId: string | null,
  key: string,
  excludeId?: string,
) {
  const rows = await db
    .select({ id: files.id })
    .from(files)
    .where(
      and(
        eq(files.userId, userId),
        eq(files.spaceKey, spaceKeyFor(channelId)),
        eq(files.key, key),
      ),
    );
  if (rows.some((row) => row.id !== excludeId)) {
    throw new FileConflictError();
  }
}

export async function listSpaceFiles(db: Db, userId: string, channelId: string | null) {
  return db
    .select()
    .from(files)
    .where(and(eq(files.userId, userId), eq(files.spaceKey, spaceKeyFor(channelId))));
}

export type TreeEntry = {
  id: string;
  title: string;
  path: string;
  mimeType: string;
  kind: "directory" | "file";
  hasChildren: boolean;
  updatedAt: number;
  approvalStatus?: "draft" | "pending" | "approved" | "rejected";
};

export function listDirectoryEntries(
  spaceFiles: Array<{
    id: string;
    key: string;
    mimeType: string;
    updatedAt: number;
    approvalStatus: "draft" | "pending" | "approved" | "rejected";
  }>,
  path: string,
): TreeEntry[] {
  const prefix = normalizePath(path);
  assertValidFolderPath(prefix);
  const folders = new Map<string, { hasChildren: boolean; updatedAt: number }>();
  const entries: TreeEntry[] = [];

  for (const file of spaceFiles) {
    const parent = parentPath(file.key);
    if (prefix) {
      if (file.key !== prefix && !file.key.startsWith(`${prefix}/`)) continue;
    }

    if (parent === prefix && !isKeepKey(file.key)) {
      entries.push({
        id: file.id,
        title: basename(file.key),
        path: file.key,
        mimeType: file.mimeType,
        kind: "file",
        hasChildren: false,
        updatedAt: file.updatedAt,
        approvalStatus: file.approvalStatus,
      });
      continue;
    }

    const relative = prefix ? file.key.slice(prefix.length + 1) : file.key;
    if (!relative.includes("/")) continue;
    const folderName = relative.split("/")[0];
    if (!folderName) continue;
    const folderPath = joinPath(prefix, folderName);
    const current = folders.get(folderPath);
    const nested = relative.slice(folderName.length + 1);
    folders.set(folderPath, {
      hasChildren: Boolean(current?.hasChildren || (nested && nested !== ".keep") || nested.includes("/")),
      updatedAt: Math.max(current?.updatedAt ?? 0, file.updatedAt),
    });
  }

  for (const [folderPath, meta] of folders) {
    entries.push({
      id: `dir:${folderPath}`,
      title: basename(folderPath),
      path: folderPath,
      mimeType: "directory",
      kind: "directory",
      hasChildren: meta.hasChildren,
      updatedAt: meta.updatedAt,
    });
  }

  return entries.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "directory" ? -1 : 1;
    return a.title.localeCompare(b.title);
  });
}

export async function revertFileToDraft(db: Db, fileId: string, now: number) {
  await db
    .update(files)
    .set({ approvalStatus: "draft", updatedAt: now })
    .where(eq(files.id, fileId));
  await db
    .update(approvalEvents)
    .set({ isHandled: true, handledBy: null, result: null, handledAt: now })
    .where(and(eq(approvalEvents.fileId, fileId), eq(approvalEvents.isHandled, false)));
  const { reindexStoredFile } = await import("@/lib/file-index");
  await reindexStoredFile(db, fileId);
}

export async function filesUnderPrefix(
  db: Db,
  userId: string,
  channelId: string | null,
  folderPath: string,
) {
  const prefix = normalizePath(folderPath);
  assertValidKey(prefix);
  return db
    .select()
    .from(files)
    .where(and(
      eq(files.userId, userId),
      eq(files.spaceKey, spaceKeyFor(channelId)),
      or(
        eq(files.key, prefix),
        and(gte(files.key, prefixRange(prefix).start), lt(files.key, prefixRange(prefix).end)),
      ),
    ));
}

export async function inspectFolder(
  db: Db,
  userId: string,
  channelId: string | null,
  folderPath: string,
) {
  const prefix = normalizePath(folderPath);
  assertValidKey(prefix);
  const spaceKey = spaceKeyFor(channelId);
  const [content] = await db
    .select({ id: files.id })
    .from(files)
    .where(and(
      eq(files.userId, userId),
      eq(files.spaceKey, spaceKey),
      gte(files.key, prefixRange(prefix).start),
      lt(files.key, prefixRange(prefix).end),
      sql`${files.key} != ${`${prefix}/.keep`}`,
    ))
    .limit(1);
  const [keep] = await db
    .select()
    .from(files)
    .where(and(
      eq(files.userId, userId),
      eq(files.spaceKey, spaceKey),
      eq(files.key, `${prefix}/.keep`),
    ))
    .limit(1);
  return { hasContent: Boolean(content), keep: keep ?? null };
}
