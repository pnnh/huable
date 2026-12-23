import { NextRequest, NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { getDb } from "@/db/index";
import { createId, tools } from "@/db/schema";
import { parseToolFields } from "@/lib/tool-url";
import { requireAdmin } from "../_auth";

export const runtime = "nodejs";

export async function GET() {
    const adminError = await requireAdmin();
    if (adminError) return adminError;

    const rows = await getDb().select().from(tools).orderBy(asc(tools.id));
    return NextResponse.json({ tools: rows });
}

export async function POST(req: NextRequest) {
    const adminError = await requireAdmin();
    if (adminError) return adminError;

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const fields = parseToolFields(body);
    if (!fields) {
        return NextResponse.json({ error: "invalid_tool" }, { status: 400 });
    }

    const row = { id: createId(), ...fields };
    await getDb().insert(tools).values(row);
    return NextResponse.json(row, { status: 201 });
}
