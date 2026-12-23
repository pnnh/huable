import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { tools } from "@/db/schema";
import { parseToolFields } from "@/lib/tool-url";
import { requireAdmin } from "../../_auth";

export const runtime = "nodejs";

type Props = { params: Promise<{ toolId: string }> };

async function loadTool(toolId: string) {
    const [row] = await getDb().select().from(tools).where(eq(tools.id, toolId)).limit(1);
    return row ?? null;
}

export async function GET(_req: NextRequest, { params }: Props) {
    const adminError = await requireAdmin();
    if (adminError) return adminError;

    const { toolId } = await params;
    const row = await loadTool(toolId);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(row);
}

export async function PATCH(req: NextRequest, { params }: Props) {
    const adminError = await requireAdmin();
    if (adminError) return adminError;

    const { toolId } = await params;
    const existing = await loadTool(toolId);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const fields = parseToolFields(body);
    if (!fields) {
        return NextResponse.json({ error: "invalid_tool" }, { status: 400 });
    }

    await getDb().update(tools).set(fields).where(eq(tools.id, toolId));
    return NextResponse.json({ id: toolId, ...fields });
}

export async function DELETE(_req: NextRequest, { params }: Props) {
    const adminError = await requireAdmin();
    if (adminError) return adminError;

    const { toolId } = await params;
    const existing = await loadTool(toolId);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await getDb().delete(tools).where(eq(tools.id, toolId));
    return new NextResponse(null, { status: 204 });
}
