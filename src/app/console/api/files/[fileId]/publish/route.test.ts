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

function callPublish(fileId: string) {
    const req = new NextRequest(`http://localhost/console/api/files/${fileId}/publish`, { method: "POST" });
    return POST(req, { params: Promise.resolve({ fileId }) });
}

let ownerId: string;
let channelId: string;
let privateFileId: string;
let channelFileId: string;

beforeEach(() => {
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../../../migrations") });

    ownerId = createId();
    channelId = createId();
    privateFileId = createId();
    channelFileId = createId();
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
            id: privateFileId,
            userId: ownerId,
            channelId: null,
            spaceKey: "private",
            key: "secret.md",
            mimeType: "text/markdown",
            size: 1,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
        {
            id: channelFileId,
            userId: ownerId,
            channelId,
            spaceKey: channelId,
            key: "docs/a.md",
            mimeType: "text/markdown",
            size: 1,
            body: "",
            approvalStatus: "draft",
            createdAt: now,
            updatedAt: now,
        },
    ]).run();
});

describe("POST /console/api/files/[fileId]/publish", () => {
    it("rejects a private file", async () => {
        const res = await callPublish(privateFileId);
        expect(res.status).toBe(400);
        expect(await res.json()).toEqual({ error: "channel_required" });
    });

    it("sets pending and creates an approval event for a non-admin", async () => {
        const res = await callPublish(channelFileId);
        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ id: channelFileId, approvalStatus: "pending" });

        const [file] = await testDb.select().from(schema.files).where(eq(schema.files.id, channelFileId));
        expect(file.approvalStatus).toBe("pending");
        const events = await testDb.select().from(schema.approvalEvents).where(eq(schema.approvalEvents.fileId, channelFileId));
        expect(events).toHaveLength(1);
        expect(events[0].type).toBe("file");
    });
});
