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

const { POST } = await import("./route");

function callCreate(body: unknown) {
    return POST(new NextRequest("http://localhost/console/api/files/from-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    }));
}

beforeEach(() => {
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../../migrations") });
    ownerId = createId();
    testDb.insert(schema.users).values({
        id: ownerId,
        name: "Owner",
        email: `${ownerId}@example.com`,
        createdAt: Date.now(),
    }).run();
});

describe("POST /console/api/files/from-url", () => {
    it("creates a url file for an allowed https host", async () => {
        const res = await callCreate({
            key: "icon.svg",
            sourceUrl: "https://files.seicons.huable.xyz/icons/react-icons/fi/FiActivity.svg",
            mimeType: "image/svg+xml",
            size: 0,
        });
        expect(res.status).toBe(201);
        const data = await res.json() as { id: string };
        const [file] = await testDb.select().from(schema.files).where(eq(schema.files.id, data.id));
        expect(file.sourceUrl).toContain("files.seicons.huable.xyz");
        expect(file.parentPath).toBe("");
    });

    it("rejects hosts outside the allowlist", async () => {
        const res = await callCreate({
            key: "icon.svg",
            sourceUrl: "https://example.com/icon.svg",
        });
        expect(res.status).toBe(400);
    });
});
