import { describe, it, expect, vi, beforeEach } from "vitest";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import * as schema from "@/db/schema";
import { createId } from "@/db/schema";

let testDb: ReturnType<typeof drizzle>;

vi.mock("@/db/index", () => ({
    getDb: () => testDb,
}));

const { recordLoginHistory } = await import("./session");

describe("recordLoginHistory", () => {
    let userId: string;

    beforeEach(() => {
        const sqlite = new Database(":memory:");
        testDb = drizzle(sqlite, { schema });
        migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../migrations") });
        userId = createId();
        testDb.insert(schema.users).values({
            id: userId,
            name: "User",
            email: "user@example.com",
            createdAt: Date.now(),
        }).run();
    });

    it("inserts a history row once per token hash", async () => {
        await recordLoginHistory(userId, "hash-1", Date.now() + 1000);
        await recordLoginHistory(userId, "hash-1", Date.now() + 1000);
        const rows = testDb.select().from(schema.sessions).all();
        expect(rows).toHaveLength(1);
        expect(rows[0]?.tokenHash).toBe("hash-1");
    });

    it("inserts another row when the token hash changes", async () => {
        await recordLoginHistory(userId, "hash-1", Date.now() + 1000);
        await recordLoginHistory(userId, "hash-2", Date.now() + 1000);
        const rows = testDb.select().from(schema.sessions).all();
        expect(rows).toHaveLength(2);
    });
});
