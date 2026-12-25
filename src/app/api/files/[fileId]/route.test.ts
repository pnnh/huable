import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import * as schema from "@/db/schema";
import { createId } from "@/db/schema";

let testDb: ReturnType<typeof drizzle>;
const storageData = new Map<string, Uint8Array>();

vi.mock("@/db/index", () => ({
    getDb: () => testDb,
}));

vi.mock("@/lib/storage", () => ({
    getStorage: () => ({
        save: async () => undefined,
        read: async (objectKey: string) => storageData.get(objectKey) ?? null,
        delete: async () => undefined,
    }),
    mainFileObjectKey: (id: string) => `files/${id}`,
    attachmentObjectKey: (id: string, filename: string) => `files/${id}/attachments/${filename}`,
}));

const { GET } = await import("./route");

let ownerId: string;
let channelId: string;
let approvedId: string;
let draftId: string;
let keepId: string;
let svgId: string;

beforeEach(() => {
    storageData.clear();
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../migrations") });

    ownerId = createId();
    channelId = createId();
    approvedId = createId();
    draftId = createId();
    keepId = createId();
    svgId = createId();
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
        approvalStatus: "approved",
        createdAt: now,
    }).run();
    testDb.insert(schema.files).values([
        {
            id: approvedId,
            userId: ownerId,
            channelId,
            spaceKey: channelId,
            key: "a.md",
            mimeType: "text/markdown",
            size: 2,
            body: "",
            approvalStatus: "approved",
            createdAt: now,
            updatedAt: now,
        },
        {
            id: draftId,
            userId: ownerId,
            channelId,
            spaceKey: channelId,
            key: "draft.md",
            mimeType: "text/markdown",
            size: 2,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
        {
            id: keepId,
            userId: ownerId,
            channelId,
            spaceKey: channelId,
            key: "docs/.keep",
            mimeType: "application/octet-stream",
            size: 0,
            body: "",
            approvalStatus: "approved",
            createdAt: now,
            updatedAt: now,
        },
        {
            id: svgId,
            userId: ownerId,
            channelId,
            spaceKey: channelId,
            key: "icon.svg",
            mimeType: "image/svg+xml",
            size: 4,
            body: "",
            approvalStatus: "approved",
            createdAt: now,
            updatedAt: now,
        },
    ]).run();
    storageData.set(`files/${approvedId}`, new TextEncoder().encode("ok"));
    storageData.set(`files/${draftId}`, new TextEncoder().encode("no"));
    storageData.set(`files/${keepId}`, new Uint8Array());
    storageData.set(`files/${svgId}`, new TextEncoder().encode("<svg/>"));
});

describe("GET /api/files/[fileId]", () => {
    it("returns an approved public file", async () => {
        const res = await GET(new NextRequest(`http://localhost/api/files/${approvedId}`), {
            params: Promise.resolve({ fileId: approvedId }),
        });
        expect(res.status).toBe(200);
        expect(await res.text()).toBe("ok");
    });

    it("hides draft files and .keep", async () => {
        const draft = await GET(new NextRequest(`http://localhost/api/files/${draftId}`), {
            params: Promise.resolve({ fileId: draftId }),
        });
        const keep = await GET(new NextRequest(`http://localhost/api/files/${keepId}`), {
            params: Promise.resolve({ fileId: keepId }),
        });
        expect(draft.status).toBe(404);
        expect(keep.status).toBe(404);
    });

    it("serves approved svg as an attachment", async () => {
        const res = await GET(new NextRequest(`http://localhost/api/files/${svgId}`), {
            params: Promise.resolve({ fileId: svgId }),
        });
        expect(res.status).toBe(200);
        expect(res.headers.get("Content-Disposition")).toContain("attachment");
        expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    });
});
