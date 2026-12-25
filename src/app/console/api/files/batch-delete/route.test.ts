import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { eq } from "drizzle-orm";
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
        delete: vi.fn(async () => undefined),
    }),
    mainFileObjectKey: (id: string) => `files/${id}`,
    attachmentObjectKey: (id: string, filename: string) => `files/${id}/${filename}`,
}));

const { POST } = await import("./route");

function callDelete(channelId: string, ids: string[]) {
    const req = new NextRequest("http://localhost/console/api/files/batch-delete", {
        method: "POST",
        body: JSON.stringify({ channelId, ids }),
    });
    return POST(req);
}

let channelId: string;
let fileA: string;
let fileB: string;

beforeEach(() => {
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../../migrations") });

    ownerId = createId();
    channelId = createId();
    fileA = createId();
    fileB = createId();
    const now = Date.now();

    testDb.insert(schema.users).values({
        id: ownerId,
        name: "Owner",
        email: `${ownerId}@example.com`,
        createdAt: now,
    }).run();
    testDb.insert(schema.channels).values({
        id: channelId,
        userId: ownerId,
        name: "Docs",
        approvalStatus: "draft",
        createdAt: now,
    }).run();
    testDb.insert(schema.files).values([
        {
            id: fileA,
            userId: ownerId,
            channelId,
            spaceKey: channelId,
            key: "a.md",
            mimeType: "text/markdown",
            size: 1,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
        {
            id: fileB,
            userId: ownerId,
            channelId,
            spaceKey: channelId,
            key: "b.md",
            mimeType: "text/markdown",
            size: 1,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
    ]).run();
});

describe("POST /console/api/files/batch-delete", () => {
    it("deletes selected channel files", async () => {
        const res = await callDelete(channelId, [fileA]);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ deleted: 1 });
        const remaining = await testDb.select().from(schema.files).where(eq(schema.files.channelId, channelId));
        expect(remaining.map((row) => row.id)).toEqual([fileB]);
    });

    it("rejects more than 16 files", async () => {
        const ids = Array.from({ length: 17 }, (_, index) => `id${index}xxxxxxx`);
        const res = await callDelete(channelId, ids);
        expect(res.status).toBe(400);
    });
});
