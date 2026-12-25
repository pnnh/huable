import { isKeepKey } from "@/lib/file-path";
import { listDirectoryEntries, type TreeEntry } from "@/lib/file-store";

export type HomeChannel = {
  id: string;
  name: string;
  updatedAt: number;
};

export type HomeFile = {
  id: string;
  channelId: string | null;
  key: string;
  mimeType: string;
  updatedAt: number;
  approvalStatus: "draft" | "pending" | "approved" | "rejected";
};

export type HomeRootItem = TreeEntry & {
  channelId: string;
  channelName: string;
};

/** 按频道更新时间、名称拼接各频道根目录公开条目。 */
export function buildHomeRootItems(channels: HomeChannel[], files: HomeFile[]): HomeRootItem[] {
  const filesByChannel = new Map<string, HomeFile[]>();
  for (const file of files) {
    if (!file.channelId || isKeepKey(file.key)) continue;
    const list = filesByChannel.get(file.channelId) ?? [];
    list.push(file);
    filesByChannel.set(file.channelId, list);
  }

  const ordered = [...channels].sort((a, b) => {
    if (a.updatedAt !== b.updatedAt) return b.updatedAt - a.updatedAt;
    const byName = a.name.localeCompare(b.name);
    if (byName !== 0) return byName;
    return a.id.localeCompare(b.id);
  });

  const items: HomeRootItem[] = [];
  for (const channel of ordered) {
    const channelFiles = filesByChannel.get(channel.id) ?? [];
    if (channelFiles.length === 0) continue;
    for (const entry of listDirectoryEntries(channelFiles, "")) {
      items.push({
        ...entry,
        channelId: channel.id,
        channelName: channel.name,
      });
    }
  }
  return items;
}
