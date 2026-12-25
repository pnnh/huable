import { getCloudflareContext } from "@opennextjs/cloudflare";

export interface StorageAdapter {
  save(objectKey: string, data: Uint8Array): Promise<void>;
  read(objectKey: string): Promise<Uint8Array | null>;
  delete(objectKey: string): Promise<void>;
}

export function mainFileObjectKey(fileId: string): string {
  return `files/${fileId}`;
}

export function attachmentObjectKey(fileId: string, filename: string): string {
  return `files/${fileId}/attachments/${filename}`;
}

export interface AvatarStorage {
  save(key: string, data: Uint8Array, mimeType: string): Promise<void>;
  read(key: string): Promise<{ data: Uint8Array; mimeType: string } | null>;
  delete(key: string): Promise<void>;
}

function assertSafeSegment(value: string, field: string): void {
  if (
    !value ||
    value === "." ||
    value === ".." ||
    value.includes("/") ||
    value.includes("\\")
  ) {
    throw new Error(`Invalid ${field}`);
  }
}

async function resolveStoragePath(storageRoot: string, objectKey: string) {
  const parts = objectKey.split("/");
  if (parts.length === 0) {
    throw new Error("Invalid objectKey");
  }
  for (const part of parts) {
    assertSafeSegment(part, "objectKey");
  }

  const path = await import("node:path");
  return path.join(storageRoot, ...parts);
}

// 本地文件系统不能让同一路径既是文件又是目录。
// 主文件落在 files/{id}，附件键是 files/{id}/attachments/{name}，冲突时把子路径改挂到 sidecar 目录。
async function resolveLocalStoragePath(storageRoot: string, objectKey: string) {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");
  const parts = objectKey.split("/");
  if (parts.length === 0) {
    throw new Error("Invalid objectKey");
  }
  for (const part of parts) {
    assertSafeSegment(part, "objectKey");
  }

  let current = storageRoot;
  for (let i = 0; i < parts.length; i += 1) {
    current = path.join(current, parts[i]);
    if (i === parts.length - 1) break;
    try {
      const stat = await fs.stat(current);
      if (stat.isFile()) {
        current = `${current}.__children__`;
      }
    } catch (error) {
      if (!(error && typeof error === "object" && "code" in error && error.code === "ENOENT")) {
        throw error;
      }
    }
  }
  return current;
}

// ── Local (dev) storage ──────────────────────────────────────────────────────

export class LocalStorageAdapter implements StorageAdapter {
  constructor(
    private readonly storageRoot = process.env.NOTE_STORAGE_PATH || "./.data/uploads"
  ) {}

  async save(objectKey: string, data: Uint8Array): Promise<void> {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const filePath = await resolveLocalStoragePath(this.storageRoot, objectKey);

    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, data);
  }

  async read(objectKey: string): Promise<Uint8Array | null> {
    const fs = await import("node:fs/promises");
    const filePath = await resolveLocalStoragePath(this.storageRoot, objectKey);

    try {
      return await fs.readFile(filePath);
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
        return null;
      }
      throw error;
    }
  }

  async delete(objectKey: string): Promise<void> {
    const fs = await import("node:fs/promises");
    const filePath = await resolveLocalStoragePath(this.storageRoot, objectKey);

    try {
      await fs.rm(filePath);
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
        return;
      }
      throw error;
    }
  }
}

export class LocalAvatarStorage implements AvatarStorage {
  constructor(
    private readonly storageRoot = process.env.AVATAR_STORAGE_PATH || "./.data/avatars"
  ) {}

  async save(key: string, data: Uint8Array, mimeType: string): Promise<void> {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const filePath = path.join(this.storageRoot, key.replace(/\//g, "_"));
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, data);
    await fs.writeFile(filePath + ".mime", mimeType, "utf8");
  }

  async read(key: string): Promise<{ data: Uint8Array; mimeType: string } | null> {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const filePath = path.join(this.storageRoot, key.replace(/\//g, "_"));

    try {
      const [data, mimeRaw] = await Promise.all([
        fs.readFile(filePath),
        fs.readFile(filePath + ".mime", "utf8").catch(() => "image/jpeg"),
      ]);
      const mimeType = ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(mimeRaw.trim())
        ? mimeRaw.trim()
        : "image/jpeg";
      return { data, mimeType };
    } catch {
      return null;
    }
  }

  async delete(key: string): Promise<void> {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const filePath = path.join(this.storageRoot, key.replace(/\//g, "_"));
    await fs.rm(filePath).catch(() => undefined);
    await fs.rm(filePath + ".mime").catch(() => undefined);
  }
}

// ── R2 storage ───────────────────────────────────────────────────────────────

export class R2StorageAdapter implements StorageAdapter {
  constructor(private readonly bucket: R2Bucket) {}

  async save(objectKey: string, data: Uint8Array): Promise<void> {
    await resolveStoragePath(".", objectKey);
    await this.bucket.put(objectKey, data);
  }

  async read(objectKey: string): Promise<Uint8Array | null> {
    await resolveStoragePath(".", objectKey);
    const obj = await this.bucket.get(objectKey);
    if (!obj) return null;
    return new Uint8Array(await obj.arrayBuffer());
  }

  async delete(objectKey: string): Promise<void> {
    await resolveStoragePath(".", objectKey);
    await this.bucket.delete(objectKey);
  }
}

export class R2AvatarStorage implements AvatarStorage {
  constructor(private readonly bucket: R2Bucket) {}

  async save(key: string, data: Uint8Array, mimeType: string): Promise<void> {
    await Promise.all([
      this.bucket.put(key, data, { httpMetadata: { contentType: mimeType } }),
      this.bucket.put(key + ".mime", mimeType),
    ]);
  }

  async read(key: string): Promise<{ data: Uint8Array; mimeType: string } | null> {
    const obj = await this.bucket.get(key);
    if (!obj) return null;
    const mimeRaw = obj.httpMetadata?.contentType ?? "image/jpeg";
    const mimeType = ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(mimeRaw)
      ? mimeRaw
      : "image/jpeg";
    return { data: new Uint8Array(await obj.arrayBuffer()), mimeType };
  }

  async delete(key: string): Promise<void> {
    await Promise.all([
      this.bucket.delete(key),
      this.bucket.delete(key + ".mime"),
    ]);
  }
}

// ── Factory functions ────────────────────────────────────────────────────────

export function getStorage(): StorageAdapter {
  if (process.env.NODE_ENV === "development") {
    return new LocalStorageAdapter();
  }
  try {
    const { env } = getCloudflareContext();
    if (env.HUABLE_NOTES) {
      return new R2StorageAdapter(env.HUABLE_NOTES);
    }
  } catch {
    // Not in Worker context (e.g. build time), fall through
  }
  return new LocalStorageAdapter();
}

export function getAvatarStorage(): AvatarStorage {
  if (process.env.NODE_ENV === "development") {
    return new LocalAvatarStorage();
  }
  try {
    const { env } = getCloudflareContext();
    if (env.HUABLE_NOTES) {
      return new R2AvatarStorage(env.HUABLE_NOTES);
    }
  } catch {
    // Not in Worker context (e.g. build time), fall through
  }
  return new LocalAvatarStorage();
}
