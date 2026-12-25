import { and, asc, count, desc, eq, gte, like, lt, or, sql, type SQL } from "drizzle-orm";
import type { getDb } from "@/db/index";
import { channels, files } from "@/db/schema";
import { basename, isKeepKey, joinPath, parentPath, prefixRange } from "@/lib/file-path";
import type { TreeEntry } from "@/lib/file-store";
import { PAGE_SIZE } from "@/lib/pagination";

type Db = ReturnType<typeof getDb>;

export type DirectoryScope =
  | { kind: "public-channel"; channelId: string }
  | { kind: "owned-space"; userId: string; spaceKey: string };

function scopeCondition(scope: DirectoryScope): SQL {
  if (scope.kind === "public-channel") {
    return and(eq(files.channelId, scope.channelId), eq(files.approvalStatus, "approved"))!;
  }
  return and(eq(files.userId, scope.userId), eq(files.spaceKey, scope.spaceKey))!;
}

function notKeepCondition(): SQL {
  return sql`${files.key} NOT LIKE '%/.keep' AND ${files.key} != '.keep'`;
}

async function listChildFolders(db: Db, scope: DirectoryScope, path: string): Promise<TreeEntry[]> {
  const folderExpr = path
    ? sql<string>`substr(substr(${files.key}, ${path.length + 2}), 1, instr(substr(${files.key}, ${path.length + 2}) || '/', '/') - 1)`
    : sql<string>`substr(${files.key}, 1, instr(${files.key}, '/') - 1)`;
  const nested = path
    ? and(
        gte(files.key, prefixRange(path).start),
        lt(files.key, prefixRange(path).end),
        sql`instr(substr(${files.key}, ${path.length + 2}), '/') > 0`,
      )!
    : sql`instr(${files.key}, '/') > 0`;

  const rows = await db
    .select({
      folder: folderExpr,
      updatedAt: sql<number>`max(${files.updatedAt})`,
    })
    .from(files)
    .where(and(scopeCondition(scope), nested))
    .groupBy(folderExpr);

  const folders: TreeEntry[] = [];
  for (const row of rows) {
    if (!row.folder) continue;
    const folderPath = joinPath(path, row.folder);
    const [child] = await db
      .select({ id: files.id })
      .from(files)
      .where(and(
        scopeCondition(scope),
        or(
          eq(files.parentPath, folderPath),
          and(gte(files.parentPath, prefixRange(folderPath).start), lt(files.parentPath, prefixRange(folderPath).end)),
        ),
        notKeepCondition(),
      ))
      .limit(1);
    folders.push({
      id: `dir:${folderPath}`,
      title: row.folder,
      path: folderPath,
      mimeType: "directory",
      kind: "directory",
      hasChildren: Boolean(child),
      updatedAt: Number(row.updatedAt) || 0,
    });
  }

  return folders.sort((a, b) => a.title.localeCompare(b.title));
}

function toFileEntry(file: typeof files.$inferSelect): TreeEntry {
  return {
    id: file.id,
    title: basename(file.key),
    path: file.key,
    mimeType: file.mimeType,
    kind: "file",
    hasChildren: false,
    updatedAt: file.updatedAt,
    approvalStatus: file.approvalStatus,
  };
}

export async function listDirectoryPage(
  db: Db,
  scope: DirectoryScope,
  path: string,
  page: number,
  pageSize = PAGE_SIZE,
): Promise<{ items: TreeEntry[]; total: number }> {
  const folders = await listChildFolders(db, scope, path);
  const [{ value: fileCount }] = await db
    .select({ value: count() })
    .from(files)
    .where(and(scopeCondition(scope), eq(files.parentPath, path), notKeepCondition()));
  const total = folders.length + fileCount;
  const start = (Math.max(1, page) - 1) * pageSize;
  const items: TreeEntry[] = [];

  if (start < folders.length) {
    items.push(...folders.slice(start, start + pageSize));
  }

  const fileLimit = pageSize - items.length;
  if (fileLimit > 0) {
    const fileOffset = Math.max(0, start - folders.length);
    const directFiles = await db
      .select()
      .from(files)
      .where(and(scopeCondition(scope), eq(files.parentPath, path), notKeepCondition()))
      .orderBy(asc(files.key))
      .limit(fileLimit)
      .offset(fileOffset);
    items.push(...directFiles.map(toFileEntry));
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

export async function searchFilesPage(
  db: Db,
  query: string,
  page: number,
  options: { channelId?: string; userId?: string; spaceKey?: string; publicOnly?: boolean },
) {
  const needle = `%${query}%`;
  const filters: SQL[] = [
    or(like(files.key, needle), like(files.body, needle))!,
    notKeepCondition(),
  ];
  if (options.publicOnly) {
    filters.push(eq(files.approvalStatus, "approved"), eq(channels.approvalStatus, "approved"));
  }
  if (options.channelId) filters.push(eq(files.channelId, options.channelId));
  if (options.userId) filters.push(eq(files.userId, options.userId));
  if (options.spaceKey) filters.push(eq(files.spaceKey, options.spaceKey));

  const where = and(...filters);
  const base = db
    .select({ file: files, channel: channels })
    .from(files)
    .leftJoin(channels, eq(files.channelId, channels.id))
    .where(where);

  const totalRows = options.publicOnly
    ? await db
        .select({ value: count() })
        .from(files)
        .innerJoin(channels, eq(files.channelId, channels.id))
        .where(where)
    : await db.select({ value: count() }).from(files).where(where);

  const total = totalRows[0]?.value ?? 0;
  const rows = await base.orderBy(desc(files.updatedAt)).limit(PAGE_SIZE).offset((Math.max(1, page) - 1) * PAGE_SIZE);
  return {
    total,
    rows: rows.filter((row) => !isKeepKey(row.file.key)),
  };
}

export async function countFilesByChannel(db: Db, channelIds: string[], publicOnly: boolean) {
  const counts: Record<string, number> = {};
  if (channelIds.length === 0) return counts;
  const rows = await db
    .select({ channelId: files.channelId, value: count() })
    .from(files)
    .where(and(
      sql`${files.channelId} IN (${sql.join(channelIds.map((id) => sql`${id}`), sql`, `)})`,
      publicOnly ? eq(files.approvalStatus, "approved") : undefined,
      notKeepCondition(),
    ))
    .groupBy(files.channelId);
  for (const row of rows) {
    if (row.channelId) counts[row.channelId] = row.value;
  }
  return counts;
}

export async function countOwnedFiles(db: Db, userId: string) {
  return db
    .select({ channelId: files.channelId, value: count() })
    .from(files)
    .where(and(eq(files.userId, userId), notKeepCondition()))
    .groupBy(files.channelId);
}

export async function listHomeRootPage(db: Db, page: number) {
  const approvedChannels = await db
    .select({
      id: channels.id,
      name: channels.name,
      updatedAt: channels.updatedAt,
    })
    .from(channels)
    .where(eq(channels.approvalStatus, "approved"));

  const ordered = [...approvedChannels].sort((a, b) => {
    if (a.updatedAt !== b.updatedAt) return b.updatedAt - a.updatedAt;
    const byName = a.name.localeCompare(b.name);
    if (byName !== 0) return byName;
    return a.id.localeCompare(b.id);
  });

  const items: Array<TreeEntry & { channelId: string; channelName: string }> = [];
  for (const channel of ordered) {
    const probe = await listDirectoryPage(db, { kind: "public-channel", channelId: channel.id }, "", 1, 1);
    if (probe.total === 0) continue;
    const roots = await listDirectoryPage(
      db,
      { kind: "public-channel", channelId: channel.id },
      "",
      1,
      probe.total,
    );
    for (const entry of roots.items) {
      items.push({ ...entry, channelId: channel.id, channelName: channel.name });
    }
  }

  const total = items.length;
  const start = (Math.max(1, page) - 1) * PAGE_SIZE;
  return { items: items.slice(start, start + PAGE_SIZE), total };
}

export { parentPath };
