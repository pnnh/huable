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

vi.mock("@/db/index", () => ({
    getDb: () => testDb,
}));

vi.mock("@/lib/storage", () => ({
    getStorage: () => ({
        save: async () => undefined,
        read: async () => null,
        delete: async () => undefined,
    }),
    mainFileObjectKey: (id: string) => `files/${id}`,
    attachmentObjectKey: (id: string, filename: string) => `files/${id}/attachments/${filename}`,
}));

let currentUserId = "";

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

const { PATCH } = await import("./route");

function callPatch(fileId: string, body: unknown) {
    const req = new NextRequest(`http://localhost/console/api/files/${fileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    return PATCH(req, { params: Promise.resolve({ fileId }) });
}

let ownerId: string;
let channelA: string;
let channelB: string;
let fileId: string;
let pendingEventId: string;

beforeEach(() => {
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../../migrations") });

    ownerId = createId();
    channelA = createId();
    channelB = createId();
    fileId = createId();
    pendingEventId = createId();
    currentUserId = ownerId;
    const now = Date.now();

    testDb.insert(schema.users).values({
        id: ownerId,
        name: "Owner",
        email: `${ownerId}@example.com`,
        createdAt: now,
    }).run();
    testDb.insert(schema.channels).values([
        { id: channelA, userId: ownerId, name: "A", approvalStatus: "approved", createdAt: now },
        { id: channelB, userId: ownerId, name: "B", approvalStatus: "approved", createdAt: now },
    ]).run();
    testDb.insert(schema.files).values([
        {
            id: fileId,
            userId: ownerId,
            channelId: channelA,
            spaceKey: channelA,
            key: "docs/a.md",
            mimeType: "text/markdown",
            size: 1,
            body: "",
            approvalStatus: "pending",
            createdAt: now,
            updatedAt: now,
        },
        {
            id: createId(),
            userId: ownerId,
            channelId: channelB,
            spaceKey: channelB,
            key: "docs/a.md",
            mimeType: "text/markdown",
            size: 1,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
    ]).run();
    testDb.insert(schema.approvalEvents).values({
        id: pendingEventId,
        type: "file",
        fileId,
        action: "created",
        isHandled: false,
        createdAt: now,
    }).run();
});

describe("PATCH /console/api/files/[fileId]", () => {
    it("reverts to draft and voids pending approval when the channel changes", async () => {
        const res = await callPatch(fileId, { channelId: null, key: "docs/a.md" });
        expect(res.status).toBe(200);

        const [file] = await testDb.select().from(schema.files).where(eq(schema.files.id, fileId));
        expect(file.channelId).toBeNull();
        expect(file.spaceKey).toBe("private");
        expect(file.approvalStatus).toBe("draft");

        const [event] = await testDb.select().from(schema.approvalEvents).where(eq(schema.approvalEvents.id, pendingEventId));
        expect(event.isHandled).toBe(true);
    });

    it("rejects moving into a namespace that already has the same key", async () => {
        const res = await callPatch(fileId, { channelId: channelB, key: "docs/a.md" });
        expect(res.status).toBe(409);
        const [file] = await testDb.select().from(schema.files).where(eq(schema.files.id, fileId));
        expect(file.channelId).toBe(channelA);
    });
});
