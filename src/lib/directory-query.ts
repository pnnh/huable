import { and, asc, count, desc, eq, sql, type SQL } from "drizzle-orm";
import type { getDb } from "@/db/index";
import { channels, directoryEntries, files } from "@/db/schema";
import { isKeepKey, parentPath } from "@/lib/file-path";
import type { TreeEntry } from "@/lib/file-store";
import { PAGE_SIZE } from "@/lib/pagination";
import { ftsMatchQuery } from "@/lib/search-index";

type Db = ReturnType<typeof getDb>;

export type DirectoryScope =
  | { kind: "public-channel"; channelId: string }
  | { kind: "owned-space"; userId: string; spaceKey: string };

function scopeCondition(scope: DirectoryScope): SQL {
  if (scope.kind === "public-channel") {
    return and(eq(directoryEntries.channelId, scope.channelId), eq(directoryEntries.publicVisible, 1))!;
  }
  return and(eq(directoryEntries.userId, scope.userId), eq(directoryEntries.spaceKey, scope.spaceKey))!;
}

function toEntry(row: typeof directoryEntries.$inferSelect): TreeEntry {
  return {
    id: row.kind === "directory" ? `dir:${row.path}` : (row.fileId ?? row.id),
    title: row.name,
    path: row.path,
    mimeType: row.mimeType,
    kind: row.kind,
    hasChildren: row.kind === "directory",
    updatedAt: row.updatedAt,
    approvalStatus: row.kind === "file"
      ? row.approvalStatus as TreeEntry["approvalStatus"]
      : undefined,
  };
}

async function countKind(db: Db, scope: DirectoryScope, path: string, kind: "directory" | "file") {
  const [{ value }] = await db
    .select({ value: count() })
    .from(directoryEntries)
    .where(and(scopeCondition(scope), eq(directoryEntries.parentPath, path), eq(directoryEntries.kind, kind)));
  return value;
}

async function listKind(
  db: Db,
  scope: DirectoryScope,
  path: string,
  kind: "directory" | "file",
  limit: number,
  offset: number,
) {
  if (limit <= 0) return [];
  return db
    .select()
    .from(directoryEntries)
    .where(and(scopeCondition(scope), eq(directoryEntries.parentPath, path), eq(directoryEntries.kind, kind)))
    .orderBy(asc(directoryEntries.name))
    .limit(limit)
    .offset(offset);
}

export async function listDirectoryPage(
  db: Db,
  scope: DirectoryScope,
  path: string,
  page: number,
  pageSize = PAGE_SIZE,
): Promise<{ items: TreeEntry[]; total: number }> {
  const folderCount = await countKind(db, scope, path, "directory");
  const fileCount = await countKind(db, scope, path, "file");
  const total = folderCount + fileCount;
  const start = (Math.max(1, page) - 1) * pageSize;
  const items: TreeEntry[] = [];

  if (start < folderCount) {
    const folders = await listKind(db, scope, path, "directory", pageSize, start);
    items.push(...folders.map(toEntry));
  }

  const fileLimit = pageSize - items.length;
  if (fileLimit > 0) {
    const fileOffset = Math.max(0, start - folderCount);
    const directFiles = await listKind(db, scope, path, "file", fileLimit, fileOffset);
    items.push(...directFiles.map(toEntry));
  }

  return { items, total };
}

export async function listDirectorySlice(
  db: Db,
  scope: DirectoryScope,
  path: string,
  limit: number,
): Promise<{ items: TreeEntry[]; hasMore: boolean }> {
  const { items, total } = await listDirectoryPage(db, scope, path, 1, limit);
  return { items, hasMore: total > limit };
}

function searchFilters(
  query: string,
  options: { channelId?: string; userId?: string; spaceKey?: string; publicOnly?: boolean },
  useFts: boolean,
) {
  const filters: SQL[] = [
    sql`${files.key} != '.keep' AND ${files.key} NOT LIKE '%/.keep'`,
  ];
  if (!useFts) {
    const needle = `%${query}%`;
    filters.unshift(sql`(${files.key} LIKE ${needle} OR ${files.body} LIKE ${needle})`);
  }
  if (options.publicOnly) {
    filters.push(eq(files.approvalStatus, "approved"), eq(channels.approvalStatus, "approved"));
  }
  if (options.channelId) filters.push(eq(files.channelId, options.channelId));
  if (options.userId) filters.push(eq(files.userId, options.userId));
  if (options.spaceKey) filters.push(eq(files.spaceKey, options.spaceKey));
  return and(...filters);
}

export async function searchFilesPage(
  db: Db,
  query: string,
  page: number,
  options: { channelId?: string; userId?: string; spaceKey?: string; publicOnly?: boolean },
) {
  const useFts = [...query].length >= 3;
  const filters = [searchFilters(query, options, useFts)];
  if (useFts) {
    filters.push(sql`${files.id} IN (SELECT file_id FROM files_fts WHERE files_fts MATCH ${ftsMatchQuery(query)})`);
  }
  const where = and(...filters);
  const offset = (Math.max(1, page) - 1) * PAGE_SIZE;

  const totalRows = options.publicOnly
    ? await db
        .select({ value: count() })
        .from(files)
        .innerJoin(channels, eq(files.channelId, channels.id))
        .where(where)
    : await db.select({ value: count() }).from(files).where(where);

  const rows = await db
    .select({ file: files, channel: channels })
    .from(files)
    .leftJoin(channels, eq(files.channelId, channels.id))
    .where(where)
    .orderBy(desc(files.updatedAt))
    .limit(PAGE_SIZE)
    .offset(offset);

  return {
    total: totalRows[0]?.value ?? 0,
    rows: rows.filter((row) => !isKeepKey(row.file.key)),
  };
}

export async function countFilesByChannel(db: Db, channelIds: string[], publicOnly: boolean) {
  const counts: Record<string, number> = {};
  if (channelIds.length === 0) return counts;
  const rows = await db
    .select({
      id: channels.id,
      fileCount: channels.fileCount,
      publicFileCount: channels.publicFileCount,
    })
    .from(channels)
    .where(sql`${channels.id} IN (${sql.join(channelIds.map((id) => sql`${id}`), sql`, `)})`);
  for (const row of rows) {
    counts[row.id] = publicOnly ? row.publicFileCount : row.fileCount;
  }
  return counts;
}

export async function countOwnedFiles(db: Db, userId: string) {
  return db
    .select({ channelId: channels.id, value: channels.fileCount })
    .from(channels)
    .where(eq(channels.userId, userId));
}

export async function listHomeRootPage(db: Db, page: number) {
  const where = and(
    eq(directoryEntries.parentPath, ""),
    eq(directoryEntries.publicVisible, 1),
    eq(channels.approvalStatus, "approved"),
  );
  const [{ value: total }] = await db
    .select({ value: count() })
    .from(directoryEntries)
    .innerJoin(channels, eq(directoryEntries.channelId, channels.id))
    .where(where);

  const start = (Math.max(1, page) - 1) * PAGE_SIZE;
  const rows = await db
    .select({
      entry: directoryEntries,
      channelName: channels.name,
    })
    .from(directoryEntries)
    .innerJoin(channels, eq(directoryEntries.channelId, channels.id))
    .where(where)
    .orderBy(
      desc(channels.updatedAt),
      asc(channels.name),
      asc(channels.id),
      sql`CASE WHEN ${directoryEntries.kind} = 'directory' THEN 0 ELSE 1 END`,
      asc(directoryEntries.name),
    )
    .limit(PAGE_SIZE)
    .offset(start);

  return {
    total,
    items: rows.map((row) => ({
      ...toEntry(row.entry),
      channelId: row.entry.channelId ?? "",
      channelName: row.channelName,
    })),
  };
}

export { parentPath };
