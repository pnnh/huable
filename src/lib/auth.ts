// 生产环境身份来自已验签的 Cloudflare Access JWT。
// 开发环境使用 /console/signin 写入的 dev_user_email / dev_user_name，兼容旧 user_id cookie。
// sessions 表只记录登录历史，不参与鉴权。

import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/index";
import { users, createId } from "@/db/schema";
import { verifyAccessJwt } from "@/lib/access-jwt";
import { recordLoginHistory, sha256Hex } from "@/lib/session";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  nickname: string | null;
  bio: string | null;
  sysrole: "admin" | "normal";
}

const DEV_USER_BASE = {
  id: process.env.DEV_USER_ID ?? "dev-user-001",
  name: process.env.DEV_USER_NAME ?? "Dev User",
  email: process.env.DEV_USER_EMAIL ?? "dev@local",
};

export async function ensureUserRow(proposedId: string, name: string, email: string): Promise<CurrentUser> {
  const db = getDb();

  let rows = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (rows.length === 0) {
    const newId = createId();
    db.insert(users)
      .values({ id: newId, name, email })
      .onConflictDoNothing()
      .run();
    rows = await db.select().from(users).where(eq(users.id, newId)).limit(1);
  }

  if (rows.length > 0) {
    const row = rows[0];
    let role = (row.sysrole as "admin" | "normal" | undefined) ?? "normal";
    if (role === "normal") {
      const existingAdmins = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.sysrole, "admin"))
        .limit(1);
      if (existingAdmins.length === 0) {
        db.update(users).set({ sysrole: "admin" }).where(eq(users.id, row.id)).run();
        role = "admin";
      }
    }
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      nickname: row.nickname ?? null,
      bio: row.bio ?? null,
      sysrole: role,
    };
  }

  const fallbackId = createId();
  return { id: fallbackId, name, email, nickname: null, bio: null, sysrole: "normal" };
}

async function getProductionIdentity() {
  const headerStore = await headers();
  const token = headerStore.get("cf-access-jwt-assertion");
  return verifyAccessJwt(token);
}

export async function getCurrentUser(): Promise<CurrentUser> {
  if (process.env.NODE_ENV === "development") {
    const cookieStore = await cookies();
    const devEmail = cookieStore.get("dev_user_email")?.value;
    if (devEmail) {
      const devName = cookieStore.get("dev_user_name")?.value || devEmail.split("@")[0] || devEmail;
      return ensureUserRow(devEmail, devName, devEmail);
    }
    const userId = cookieStore.get("user_id")?.value;
    const base = userId
      ? { id: userId, name: userId, email: `${userId}@local` }
      : DEV_USER_BASE;
    return ensureUserRow(base.id, base.name, base.email);
  }

  const identity = await getProductionIdentity();
  if (!identity) {
    throw new Error("Unauthorized");
  }
  const user = await ensureUserRow(identity.sub, identity.name, identity.email);
  await recordLoginHistory(user.id, await sha256Hex(identity.token), identity.expiresAt);
  return user;
}

export async function isAuthenticated(): Promise<boolean> {
  if (process.env.NODE_ENV === "development") {
    const cookieStore = await cookies();
    return !!(cookieStore.get("user_id")?.value || cookieStore.get("dev_user_email")?.value);
  }
  return !!(await getProductionIdentity());
}
