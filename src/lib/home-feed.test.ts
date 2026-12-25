import { describe, expect, it } from "vitest";
import { buildHomeRootItems } from "./home-feed";

describe("buildHomeRootItems", () => {
  it("orders channels by updatedAt desc then name, and folders before files", () => {
    const items = buildHomeRootItems(
      [
        { id: "c-old", name: "Beta", updatedAt: 1 },
        { id: "c-new", name: "Alpha", updatedAt: 3 },
        { id: "c-tie-b", name: "Zed", updatedAt: 2 },
        { id: "c-tie-a", name: "Able", updatedAt: 2 },
        { id: "c-empty", name: "Empty", updatedAt: 9 },
      ],
      [
        { id: "f1", channelId: "c-new", key: "readme.md", mimeType: "text/markdown", updatedAt: 3, approvalStatus: "approved" },
        { id: "f2", channelId: "c-new", key: "docs/a.md", mimeType: "text/markdown", updatedAt: 3, approvalStatus: "approved" },
        { id: "f3", channelId: "c-tie-a", key: "a.md", mimeType: "text/markdown", updatedAt: 2, approvalStatus: "approved" },
        { id: "f4", channelId: "c-tie-b", key: "b.md", mimeType: "text/markdown", updatedAt: 2, approvalStatus: "approved" },
        { id: "f5", channelId: "c-old", key: "old.md", mimeType: "text/markdown", updatedAt: 1, approvalStatus: "approved" },
        { id: "k", channelId: "c-empty", key: "hidden/.keep", mimeType: "application/octet-stream", updatedAt: 9, approvalStatus: "approved" },
      ],
    );

    expect(items.map((item) => `${item.channelName}:${item.title}`)).toEqual([
      "Alpha:docs",
      "Alpha:readme.md",
      "Able:a.md",
      "Zed:b.md",
      "Beta:old.md",
    ]);
    expect(items[0]?.kind).toBe("directory");
  });
});
