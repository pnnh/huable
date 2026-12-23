import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import path from "node:path";
import * as schema from "@/db/schema";
import { createId } from "@/db/schema";

let testDb: ReturnType<typeof drizzle>;
let currentSysrole: "admin" | "normal" = "admin";

vi.mock("@/db/index", () => ({
    getDb: () => testDb,
}));

vi.mock("@/lib/auth", () => ({
    isAuthenticated: vi.fn(async () => true),
    getCurrentUser: vi.fn(async () => ({
        id: "admin-user",
        name: "Admin",
        email: "admin@example.com",
        nickname: null,
        bio: null,
        sysrole: currentSysrole,
    })),
}));

const { GET, POST } = await import("./route");
const { GET: GET_ONE, PATCH, DELETE } = await import("./[toolId]/route");

function jsonReq(url: string, method: string, body?: unknown) {
    return new NextRequest(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

beforeEach(() => {
    const sqlite = new Database(":memory:");
    testDb = drizzle(sqlite, { schema });
    migrate(testDb, { migrationsFolder: path.resolve(__dirname, "../../../../../migrations") });
    currentSysrole = "admin";
    testDb.insert(schema.users).values({
        id: "admin-user",
        name: "Admin",
        email: "admin@example.com",
        sysrole: "admin",
        createdAt: Date.now(),
    }).run();
});

describe("POST /console/api/tools", () => {
    it("creates a tool for admin", async () => {
        const res = await POST(jsonReq("http://localhost/console/api/tools", "POST", {
            title: "Demo",
            intro: "A demo tool",
            url: "https://example.com",
        }));
        expect(res.status).toBe(201);
        const data = await res.json() as { id: string; title: string };
        expect(data.title).toBe("Demo");
        expect(data.id).toBeTruthy();
    });

    it("rejects invalid urls", async () => {
        const res = await POST(jsonReq("http://localhost/console/api/tools", "POST", {
            title: "Demo",
            intro: "A demo tool",
            url: "ftp://example.com",
        }));
        expect(res.status).toBe(400);
    });

    it("forbids non-admin", async () => {
        currentSysrole = "normal";
        const res = await POST(jsonReq("http://localhost/console/api/tools", "POST", {
            title: "Demo",
            intro: "A demo tool",
            url: "https://example.com",
        }));
        expect(res.status).toBe(403);
    });
});

describe("tool item routes", () => {
    it("lists, updates, and deletes a tool", async () => {
        const created = await POST(jsonReq("http://localhost/console/api/tools", "POST", {
            title: "Demo",
            intro: "A demo tool",
            url: "https://example.com",
        }));
        const { id } = await created.json() as { id: string };

        const list = await GET();
        expect(list.status).toBe(200);
        const listed = await list.json() as { tools: { id: string }[] };
        expect(listed.tools.map((row) => row.id)).toContain(id);

        const patched = await PATCH(
            jsonReq(`http://localhost/console/api/tools/${id}`, "PATCH", {
                title: "Demo 2",
                intro: "Updated",
                url: "https://example.org",
            }),
            { params: Promise.resolve({ toolId: id }) },
        );
        expect(patched.status).toBe(200);
        expect((await patched.json() as { title: string }).title).toBe("Demo 2");

        const deleted = await DELETE(
            jsonReq(`http://localhost/console/api/tools/${id}`, "DELETE"),
            { params: Promise.resolve({ toolId: id }) },
        );
        expect(deleted.status).toBe(204);

        const missing = await GET_ONE(
            jsonReq(`http://localhost/console/api/tools/${id}`, "GET"),
            { params: Promise.resolve({ toolId: id }) },
        );
        expect(missing.status).toBe(404);
    });

    it("returns 404 for unknown id", async () => {
        const missingId = createId();
        const res = await GET_ONE(
            jsonReq(`http://localhost/console/api/tools/${missingId}`, "GET"),
            { params: Promise.resolve({ toolId: missingId }) },
        );
        expect(res.status).toBe(404);
    });
});
