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
let currentSysrole: "admin" | "normal" = "normal";

vi.mock("@/lib/auth", () => ({
    isAuthenticated: vi.fn(async () => true),
    getCurrentUser: vi.fn(async () => ({
        id: currentUserId,
        name: "Test User",
        email: "test@example.com",
        nickname: null,
        bio: null,
        sysrole: currentSysrole,
    })),
}));

const { POST } = await import("./route");

function callPublish(channelId: string, ids: string[]) {
    const req = new NextRequest("http://localhost/console/api/files/batch-publish", {
        method: "POST",
        body: JSON.stringify({ channelId, ids }),
    });
    return POST(req);
}

let ownerId: string;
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
    currentUserId = ownerId;
    currentSysrole = "normal";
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
            key: "docs/b.md",
            mimeType: "text/markdown",
            size: 1,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
    ]).run();
});

describe("POST /console/api/files/batch-publish", () => {
    it("sets pending for a non-admin", async () => {
        const res = await callPublish(channelId, [fileA, fileB]);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ updated: 2, approvalStatus: "pending" });
        const rows = await testDb.select().from(schema.files).where(eq(schema.files.channelId, channelId));
        expect(rows.every((row) => row.approvalStatus === "pending")).toBe(true);
    });

    it("approves immediately for an admin", async () => {
        currentSysrole = "admin";
        const res = await callPublish(channelId, [fileA]);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ updated: 1, approvalStatus: "approved" });
        const [file] = await testDb.select().from(schema.files).where(eq(schema.files.id, fileA));
        expect(file.approvalStatus).toBe("approved");
    });
});
