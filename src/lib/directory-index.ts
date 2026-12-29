import { and, eq, gte, lt, sql } from "drizzle-orm";
import type { getDb } from "@/db/index";
import { createId, directoryEntries, files } from "@/db/schema";
import { basename, isKeepKey, parentPath, prefixRange, splitKey } from "@/lib/file-path";

type Db = ReturnType<typeof getDb>;

export type IndexedFile = {
  id: string;
  userId: string;
  channelId: string | null;
  spaceKey: string;
  key: string;
  mimeType: string;
  approvalStatus: string;
  updatedAt: number;
};

function directoryPaths(key: string): string[] {
  const parts = splitKey(key);
  const paths: string[] = [];
  for (let i = 1; i < parts.length; i += 1) {
    paths.push(parts.slice(0, i).join("/"));
  }
  return paths;
}

async function upsertEntry(
  db: Db,
  values: typeof directoryEntries.$inferInsert,
) {
  const [existing] = await db
    .select({ id: directoryEntries.id })
    .from(directoryEntries)
    .where(and(
      eq(directoryEntries.userId, values.userId),
      eq(directoryEntries.spaceKey, values.spaceKey),
      eq(directoryEntries.path, values.path),
    ))
    .limit(1);
  if (existing) {
    await db
      .update(directoryEntries)
      .set({
        channelId: values.channelId,
        parentPath: values.parentPath,
        name: values.name,
        kind: values.kind,
        fileId: values.fileId,
        mimeType: values.mimeType,
        approvalStatus: values.approvalStatus,
        publicVisible: values.publicVisible,
        updatedAt: values.updatedAt,
      })
      .where(eq(directoryEntries.id, existing.id));
    return;
  }
  await db.insert(directoryEntries).values(values);
}

async function directoryMeta(db: Db, file: IndexedFile, path: string) {
  const range = prefixRange(path);
  const rows = await db
    .select({
      approvalStatus: files.approvalStatus,
      updatedAt: files.updatedAt,
    })
    .from(files)
    .where(and(
      eq(files.userId, file.userId),
      eq(files.spaceKey, file.spaceKey),
      gte(files.key, range.start),
      lt(files.key, range.end),
    ));
  return {
    publicVisible: rows.some((row) => row.approvalStatus === "approved") ? 1 : 0,
    updatedAt: rows.reduce((max, row) => Math.max(max, row.updatedAt), 0),
    hasChildren: rows.length > 0,
  };
}

async function refreshDirectory(db: Db, file: IndexedFile, path: string) {
  const meta = await directoryMeta(db, file, path);
  if (!meta.hasChildren) {
    await db
      .delete(directoryEntries)
      .where(and(
        eq(directoryEntries.userId, file.userId),
        eq(directoryEntries.spaceKey, file.spaceKey),
        eq(directoryEntries.path, path),
        eq(directoryEntries.kind, "directory"),
      ));
    return;
  }
  await upsertEntry(db, {
    id: createId(),
    userId: file.userId,
    spaceKey: file.spaceKey,
    channelId: file.channelId,
    parentPath: parentPath(path),
    name: basename(path),
    path,
    kind: "directory",
    fileId: null,
    mimeType: "directory",
    approvalStatus: "",
    publicVisible: meta.publicVisible,
    updatedAt: meta.updatedAt,
  });
}

export async function refreshChannelCounts(db: Db, channelId: string | null) {
  if (!channelId) return;
  await db.run(sql`
    UPDATE channels SET
      file_count = (
        SELECT count(*) FROM files
        WHERE files.channel_id = ${channelId}
          AND files.key != '.keep'
          AND files.key NOT LIKE '%/.keep'
      ),
      public_file_count = (
        SELECT count(*) FROM files
        WHERE files.channel_id = ${channelId}
          AND files.approval_status = 'approved'
          AND files.key != '.keep'
          AND files.key NOT LIKE '%/.keep'
      )
    WHERE id = ${channelId}
  `);
}

export async function syncFileIndex(db: Db, file: IndexedFile, options?: { counts?: boolean }) {
  if (!isKeepKey(file.key)) {
    await upsertEntry(db, {
      id: file.id,
      userId: file.userId,
      spaceKey: file.spaceKey,
      channelId: file.channelId,
      parentPath: parentPath(file.key),
      name: basename(file.key),
      path: file.key,
      kind: "file",
      fileId: file.id,
      mimeType: file.mimeType,
      approvalStatus: file.approvalStatus,
      publicVisible: file.approvalStatus === "approved" ? 1 : 0,
      updatedAt: file.updatedAt,
    });
  }
  for (const path of directoryPaths(file.key)) {
    await refreshDirectory(db, file, path);
  }
  if (options?.counts !== false) {
    await refreshChannelCounts(db, file.channelId);
  }
}

export async function removeFileIndex(db: Db, file: IndexedFile) {
  await db
    .delete(directoryEntries)
    .where(and(
      eq(directoryEntries.userId, file.userId),
      eq(directoryEntries.spaceKey, file.spaceKey),
      eq(directoryEntries.path, file.key),
    ));
  for (const path of directoryPaths(file.key).reverse()) {
    await refreshDirectory(db, file, path);
  }
  await refreshChannelCounts(db, file.channelId);
}

export async function syncFileIndexById(db: Db, fileId: string) {
  const [file] = await db.select().from(files).where(eq(files.id, fileId)).limit(1);
  if (file) await syncFileIndex(db, file);
}

export async function rebuildDirectoryIndex(db: Db) {
  await db.run(sql`DELETE FROM directory_entries`);
  await db.run(sql`
    INSERT INTO directory_entries (
      id, user_id, space_key, channel_id, parent_path, name, path, kind, file_id, mime_type, approval_status, public_visible, updated_at
    )
    SELECT
      id, user_id, space_key, channel_id, parent_path,
      CASE WHEN instr(key, '/') = 0 THEN key ELSE substr(key, length(parent_path) + 2) END,
      key, 'file', id, mime_type, approval_status,
      CASE WHEN approval_status = 'approved' THEN 1 ELSE 0 END,
      updated_at
    FROM files
    WHERE key != '.keep' AND key NOT LIKE '%/.keep'
  `);
  await db.run(sql`
    INSERT INTO directory_entries (
      id, user_id, space_key, channel_id, parent_path, name, path, kind, file_id, mime_type, approval_status, public_visible, updated_at
    )
    SELECT
      'd' || lower(hex(randomblob(12))),
      walk.user_id,
      walk.space_key,
      walk.channel_id,
      CASE WHEN instr(walk.dir_path, '/') = 0 THEN '' ELSE substr(walk.dir_path, 1, length(walk.dir_path) - length(substr(walk.dir_path, instr(walk.dir_path, '/') + 1)) - 1) END,
      CASE WHEN instr(walk.dir_path, '/') = 0 THEN walk.dir_path ELSE substr(walk.dir_path, instr(walk.dir_path, '/') + 1) END,
      walk.dir_path,
      'directory',
      NULL,
      'directory',
      '',
      MAX(CASE WHEN walk.approval_status = 'approved' THEN 1 ELSE 0 END),
      MAX(walk.updated_at)
    FROM (
      WITH RECURSIVE walk(user_id, space_key, channel_id, dir_path, rest, updated_at, approval_status) AS (
        SELECT user_id, space_key, channel_id, '', key, updated_at, approval_status FROM files
        UNION ALL
        SELECT
          user_id, space_key, channel_id,
          CASE WHEN dir_path = '' THEN substr(rest, 1, instr(rest, '/') - 1)
               ELSE dir_path || '/' || substr(rest, 1, instr(rest, '/') - 1) END,
          substr(rest, instr(rest, '/') + 1),
          updated_at,
          approval_status
        FROM walk
        WHERE instr(rest, '/') > 0
      )
      SELECT * FROM walk WHERE dir_path != ''
    ) AS walk
    GROUP BY walk.user_id, walk.space_key, walk.dir_path
  `);
  await rebuildAllChannelCounts(db);
}

export async function rebuildAllChannelCounts(db: Db) {
  await db.run(sql`
    UPDATE channels SET
      file_count = (
        SELECT count(*) FROM files
        WHERE files.channel_id = channels.id
          AND files.key != '.keep'
          AND files.key NOT LIKE '%/.keep'
      ),
      public_file_count = (
        SELECT count(*) FROM files
        WHERE files.channel_id = channels.id
          AND files.approval_status = 'approved'
          AND files.key != '.keep'
          AND files.key NOT LIKE '%/.keep'
      )
  `);
}
