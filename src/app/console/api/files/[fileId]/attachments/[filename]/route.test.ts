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
let currentUserId = "";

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

vi.mock("@/lib/auth", () => ({
    isAuthenticated: vi.fn(async () => true),
    getCurrentUser: vi.fn(async () => ({
        id: currentUserId,
        name: "Test User",
        email: "test@example.com",
        nickname: null,
        bio: null,
        sysrole: "normal",
    })),
}));

const { GET } = await import("./route");

let ownerId: string;
let otherId: string;
let fileId: string;

beforeEach(() => {
    storageData.clear();
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../../../../migrations") });

    ownerId = createId();
    otherId = createId();
    fileId = createId();
    currentUserId = ownerId;
    const now = Date.now();

    testDb.insert(schema.users).values([
        { id: ownerId, name: "Owner", email: `${ownerId}@example.com`, createdAt: now },
        { id: otherId, name: "Other", email: `${otherId}@example.com`, createdAt: now },
    ]).run();
    testDb.insert(schema.files).values({
        id: fileId,
        userId: ownerId,
        channelId: null,
        spaceKey: "private",
        key: "note.md",
        mimeType: "text/markdown",
        size: 2,
        body: "",
        approvalStatus: "draft",
        createdAt: now,
        updatedAt: now,
    }).run();
    testDb.insert(schema.fileAttachments).values({
        id: createId(),
        fileId,
        filename: "shot.png",
        mimeType: "image/png",
        size: 3,
        createdAt: now,
    }).run();
    storageData.set(`files/${fileId}/attachments/shot.png`, new Uint8Array([1, 2, 3]));
});

describe("GET /console/api/files/[fileId]/attachments/[filename]", () => {
    it("returns an attachment owned by the current user", async () => {
        const res = await GET(
            new NextRequest(`http://localhost/console/api/files/${fileId}/attachments/shot.png`),
            { params: Promise.resolve({ fileId, filename: "shot.png" }) },
        );
        expect(res.status).toBe(200);
        expect(res.headers.get("Content-Type")).toBe("image/png");
        expect(new Uint8Array(await res.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3]));
    });

    it("hides attachments that belong to another user", async () => {
        currentUserId = otherId;
        const res = await GET(
            new NextRequest(`http://localhost/console/api/files/${fileId}/attachments/shot.png`),
            { params: Promise.resolve({ fileId, filename: "shot.png" }) },
        );
        expect(res.status).toBe(404);
    });
});
