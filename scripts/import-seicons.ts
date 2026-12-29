/**
 * 一次性把 seicons 图标元数据导入 huable。
 * 默认演练；写入本地库需 --apply。禁止作为生产自动任务运行。
 * 优先读本地 icons.db，否则读 .data/seicons-icons.jsonl。
 *
 * pnpm exec tsx scripts/import-seicons.ts
 * pnpm exec tsx scripts/import-seicons.ts --apply
 */
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { and, eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "../src/db/schema";
import { createId } from "../src/db/schema";
import { parentPath } from "../src/lib/file-path";
import { seiconsFileKey, seiconsSourceUrl } from "../src/lib/seicons-import";
import { rebuildDirectoryIndex } from "../src/lib/directory-index";
import { rebuildSearchIndex } from "../src/lib/search-index";

const ADMIN_EMAIL = process.env.SEICONS_IMPORT_ADMIN_EMAIL || "xspanni@gmail.com";
const SVG_BASE = (process.env.SEICONS_SVG_BASE_URL || "https://files.seicons.huable.xyz").replace(/\/$/, "");
const SEICONS_DB = process.env.SEICONS_DB_PATH || path.resolve(__dirname, "../../seicons/src/data/icons.db");
const SEICONS_JSONL = process.env.SEICONS_JSONL_PATH || path.resolve(__dirname, "../.data/seicons-icons.jsonl");
const HUABLE_DB = process.env.DB_PATH || path.resolve(__dirname, "../.data/huable.db");

type IconRow = { lib: string; p: string; n: string };

function loadIconsFromSqlite(dbPath: string): IconRow[] {
  const sqlite = new Database(dbPath, { readonly: true });
  const rows = sqlite.prepare("SELECT lib, p, n FROM icons ORDER BY lib, p, n").all() as IconRow[];
  sqlite.close();
  return rows;
}

function loadIconsFromJsonl(filePath: string): IconRow[] {
  return fs.readFileSync(filePath, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line) as IconRow);
}

function loadIcons(): IconRow[] {
  if (fs.existsSync(SEICONS_DB)) return loadIconsFromSqlite(SEICONS_DB);
  if (fs.existsSync(SEICONS_JSONL)) return loadIconsFromJsonl(SEICONS_JSONL);
  throw new Error(`seicons 数据不存在: ${SEICONS_DB} 或 ${SEICONS_JSONL}`);
}

async function main() {
  const apply = process.argv.includes("--apply");
  const icons = loadIcons();
  const libs = [...new Set(icons.map((row) => row.lib))].sort();

  console.log(`图标 ${icons.length}，频道 ${libs.length}`);
  for (const lib of libs) {
    console.log(`  ${lib}: ${icons.filter((row) => row.lib === lib).length}`);
  }

  if (!apply) {
    console.log("演练完成，未写入。加上 --apply 才会写入本地库。");
    return;
  }

  if (!fs.existsSync(HUABLE_DB)) {
    fs.mkdirSync(path.dirname(HUABLE_DB), { recursive: true });
  }
  const sqlite = new Database(HUABLE_DB);
  const db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.resolve(__dirname, "../migrations") });

  const [admin] = await db.select().from(schema.users).where(eq(schema.users.email, ADMIN_EMAIL)).limit(1);
  if (!admin) {
    throw new Error(`管理员不存在: ${ADMIN_EMAIL}`);
  }

  const now = Date.now();
  const channelIds = new Map<string, string>();
  for (const lib of libs) {
    const [existing] = await db
      .select()
      .from(schema.channels)
      .where(and(eq(schema.channels.userId, admin.id), eq(schema.channels.name, lib)))
      .limit(1);
    if (existing) {
      channelIds.set(lib, existing.id);
      continue;
    }
    const id = createId();
    await db.insert(schema.channels).values({
      id,
      userId: admin.id,
      name: lib,
      description: "",
      approvalStatus: "approved",
      createdAt: now,
      updatedAt: now,
    });
    channelIds.set(lib, id);
  }

  let inserted = 0;
  let skipped = 0;
  const batch: (typeof schema.files.$inferInsert)[] = [];

  async function flush() {
    if (batch.length === 0) return;
    await db.insert(schema.files).values(batch).onConflictDoNothing();
    inserted += batch.length;
    batch.length = 0;
  }

  for (const icon of icons) {
    const channelId = channelIds.get(icon.lib);
    if (!channelId) continue;
    const key = seiconsFileKey(icon.p, icon.n);
    const [existing] = await db
      .select({ id: schema.files.id })
      .from(schema.files)
      .where(and(
        eq(schema.files.userId, admin.id),
        eq(schema.files.spaceKey, channelId),
        eq(schema.files.key, key),
      ))
      .limit(1);
    if (existing) {
      skipped += 1;
      continue;
    }
    batch.push({
      id: createId(),
      userId: admin.id,
      channelId,
      spaceKey: channelId,
      key,
      parentPath: parentPath(key),
      mimeType: "image/svg+xml",
      size: 0,
      body: "",
      sourceUrl: seiconsSourceUrl(icon.lib, icon.p, icon.n, SVG_BASE),
      approvalStatus: "approved",
      createdAt: now,
      updatedAt: now,
    });
    if (batch.length >= 200) await flush();
  }
  await flush();
  await rebuildDirectoryIndex(db);
  await rebuildSearchIndex(db);
  sqlite.close();
  console.log(`写入完成：新增约 ${inserted}，跳过 ${skipped}`);
}

if (process.argv[1]?.includes("import-seicons")) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
