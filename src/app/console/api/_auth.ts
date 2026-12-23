import { getCurrentUser, isAuthenticated } from "@/lib/auth";
import { NextResponse } from "next/server";

/** Returns a 401 response if the request is not authenticated, otherwise null. */
export async function requireConsoleAuth(): Promise<NextResponse | null> {
    const authed = await isAuthenticated();
    if (!authed) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return null;
}

/** 未登录 401；已登录但非 admin 返回 403。 */
export async function requireAdmin(): Promise<NextResponse | null> {
    const authError = await requireConsoleAuth();
    if (authError) return authError;
    const user = await getCurrentUser();
    if (user.sysrole !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return null;
}
