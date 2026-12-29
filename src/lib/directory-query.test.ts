import { describe, expect, it, beforeEach } from "vitest";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import * as schema from "@/db/schema";
import { createId } from "@/db/schema";
import { rebuildDirectoryIndex } from "@/lib/directory-index";
import { rebuildSearchIndex } from "@/lib/search-index";
import { listDirectoryPage, listHomeRootPage, searchFilesPage } from "@/lib/directory-query";

let db: ReturnType<typeof drizzle<typeof schema>>;

beforeEach(() => {
  const sqlite = new Database(":memory:");
  db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: path.resolve(__dirname, "../../migrations") });
});

async function seed() {
  const userId = createId();
  const channelId = createId();
  const now = Date.now();
  db.insert(schema.users).values({
    id: userId,
    name: "Owner",
    email: `${userId}@example.com`,
    createdAt: now,
  }).run();
  db.insert(schema.channels).values({
    id: channelId,
    userId,
    name: "icons",
    approvalStatus: "approved",
    createdAt: now,
    updatedAt: now,
  }).run();
  db.insert(schema.files).values([
    {
      id: createId(),
      userId,
      channelId,
      spaceKey: channelId,
      key: "readme.md",
      parentPath: "",
      mimeType: "text/markdown",
      size: 0,
      body: "hello arrow",
      approvalStatus: "approved",
      createdAt: now,
      updatedAt: now + 2,
    },
    {
      id: createId(),
      userId,
      channelId,
      spaceKey: channelId,
      key: "fi/FiActivity.svg",
      parentPath: "fi",
      mimeType: "image/svg+xml",
      size: 0,
      body: "",
      approvalStatus: "approved",
      createdAt: now,
      updatedAt: now + 1,
    },
    {
      id: createId(),
      userId,
      channelId,
      spaceKey: channelId,
      key: "fi/.keep",
      parentPath: "fi",
      mimeType: "application/octet-stream",
      size: 0,
      body: "",
      approvalStatus: "draft",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: createId(),
      userId,
      channelId,
      spaceKey: channelId,
      key: "tabler/IconTargetArrow.svg",
      parentPath: "tabler",
      mimeType: "image/svg+xml",
      size: 0,
      body: "",
      approvalStatus: "approved",
      createdAt: now,
      updatedAt: now + 3,
    },
  ]).run();
  await rebuildDirectoryIndex(db);
  await rebuildSearchIndex(db);
  return { channelId };
}

describe("directory query index", () => {
  it("lists folders before files and paginates", async () => {
    const { channelId } = await seed();
    const page = await listDirectoryPage(db, { kind: "public-channel", channelId }, "", 1);
    expect(page.total).toBe(3);
    expect(page.items.map((item) => item.title)).toEqual(["fi", "tabler", "readme.md"]);
  });

  it("builds homepage roots from approved channel entries", async () => {
    await seed();
    const page = await listHomeRootPage(db, 1);
    expect(page.items.map((item) => item.title)).toEqual(["fi", "tabler", "readme.md"]);
    expect(page.items.every((item) => item.channelName === "icons")).toBe(true);
  });

  it("matches substring search including short queries", async () => {
    await seed();
    const longQuery = await searchFilesPage(db, "arrow", 1, { publicOnly: true });
    expect(longQuery.rows.map((row) => row.file.key).sort()).toEqual([
      "readme.md",
      "tabler/IconTargetArrow.svg",
    ]);
    const shortQuery = await searchFilesPage(db, "fi", 1, { publicOnly: true });
    expect(shortQuery.rows.map((row) => row.file.key)).toEqual(["fi/FiActivity.svg"]);
  });
});
