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

const { DELETE } = await import("./route");

function callDelete(channelId: string) {
    const req = new NextRequest(`http://localhost/console/api/channels/${channelId}`, { method: "DELETE" });
    return DELETE(req, { params: Promise.resolve({ channelId }) });
}

let ownerId: string;
let channelId: string;

beforeEach(() => {
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../../migrations") });

    ownerId = createId();
    channelId = createId();
    currentUserId = ownerId;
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
});

describe("DELETE /console/api/channels/[channelId]", () => {
    it("rejects deleting a channel that still has files", async () => {
        const now = Date.now();
        testDb.insert(schema.files).values({
            id: createId(),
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
        }).run();

        const res = await callDelete(channelId);
        expect(res.status).toBe(409);
        const rows = await testDb.select().from(schema.channels).where(eq(schema.channels.id, channelId));
        expect(rows).toHaveLength(1);
    });

    it("deletes an empty channel", async () => {
        const res = await callDelete(channelId);
        expect(res.status).toBe(204);
        const rows = await testDb.select().from(schema.channels).where(eq(schema.channels.id, channelId));
        expect(rows).toHaveLength(0);
    });
});
