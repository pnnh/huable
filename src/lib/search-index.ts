import { sql } from "drizzle-orm";
import type { getDb } from "@/db/index";
import { isKeepKey } from "@/lib/file-path";

type Db = ReturnType<typeof getDb>;

export type SearchableFile = {
  id: string;
  key: string;
  body: string;
};

export function ftsMatchQuery(query: string): string {
  return `"${query.replaceAll("\"", "\"\"")}"`;
}

export async function syncSearchIndex(db: Db, file: SearchableFile) {
  await db.run(sql`DELETE FROM files_fts WHERE file_id = ${file.id}`);
  if (isKeepKey(file.key)) return;
  await db.run(sql`INSERT INTO files_fts (file_id, key, body) VALUES (${file.id}, ${file.key}, ${file.body})`);
}

export async function removeSearchIndex(db: Db, fileId: string) {
  await db.run(sql`DELETE FROM files_fts WHERE file_id = ${fileId}`);
}

export async function syncSearchIndexById(db: Db, fileId: string) {
  const rows = await db.all<{ id: string; key: string; body: string }>(
    sql`SELECT id, key, body FROM files WHERE id = ${fileId} LIMIT 1`,
  );
  const file = rows[0];
  if (file) await syncSearchIndex(db, file);
}

export async function rebuildSearchIndex(db: Db) {
  await db.run(sql`DELETE FROM files_fts`);
  await db.run(sql`
    INSERT INTO files_fts (file_id, key, body)
    SELECT id, key, body FROM files
    WHERE key != '.keep' AND key NOT LIKE '%/.keep'
  `);
}
