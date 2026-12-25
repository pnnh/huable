import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import * as schema from "@/db/schema";
import { createId } from "@/db/schema";

let testDb: ReturnType<typeof drizzle>;
let ownerId = "";

vi.mock("@/db/index", () => ({
    getDb: () => testDb,
}));

vi.mock("@/lib/auth", () => ({
    isAuthenticated: vi.fn(async () => true),
    getCurrentUser: vi.fn(async () => ({
        id: ownerId,
        name: "Test User",
        email: "test@example.com",
        nickname: null,
        bio: null,
        sysrole: "normal",
    })),
}));

vi.mock("@/lib/storage", () => ({
    getStorage: () => ({
        save: async () => undefined,
        delete: async () => undefined,
    }),
    mainFileObjectKey: (id: string) => `files/${id}`,
    attachmentObjectKey: (id: string, filename: string) => `files/${id}/${filename}`,
}));

const { DELETE } = await import("./route");

beforeEach(() => {
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../../migrations") });
    ownerId = createId();
    const now = Date.now();
    testDb.insert(schema.users).values({
        id: ownerId,
        name: "Owner",
        email: `${ownerId}@example.com`,
        createdAt: now,
    }).run();
    testDb.insert(schema.files).values([
        {
            id: createId(),
            userId: ownerId,
            channelId: null,
            spaceKey: "private",
            key: "docs/.keep",
            parentPath: "docs",
            mimeType: "application/octet-stream",
            size: 0,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
        {
            id: createId(),
            userId: ownerId,
            channelId: null,
            spaceKey: "private",
            key: "notes/.keep",
            parentPath: "notes",
            mimeType: "application/octet-stream",
            size: 0,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
        {
            id: createId(),
            userId: ownerId,
            channelId: null,
            spaceKey: "private",
            key: "notes/a.md",
            parentPath: "notes",
            mimeType: "text/markdown",
            size: 1,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
    ]).run();
});

describe("DELETE /console/api/files/folders", () => {
    it("deletes a folder that only contains .keep", async () => {
        const res = await DELETE(new NextRequest("http://localhost/console/api/files/folders?path=docs", { method: "DELETE" }));
        expect(res.status).toBe(204);
    });

    it("rejects a non-empty folder", async () => {
        const res = await DELETE(new NextRequest("http://localhost/console/api/files/folders?path=notes", { method: "DELETE" }));
        expect(res.status).toBe(409);
        expect(await res.json()).toEqual({ error: "folder_not_empty" });
    });
});
