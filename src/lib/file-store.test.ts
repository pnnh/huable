import { describe, expect, it } from "vitest";
import { listDirectoryEntries } from "./file-store";

const files = [
  { id: "1", key: "readme.md", mimeType: "text/markdown", updatedAt: 2, approvalStatus: "draft" as const },
  { id: "2", key: "docs/.keep", mimeType: "application/octet-stream", updatedAt: 1, approvalStatus: "draft" as const },
  { id: "3", key: "docs/a.md", mimeType: "text/markdown", updatedAt: 3, approvalStatus: "approved" as const },
];

describe("listDirectoryEntries", () => {
  it("hides .keep and folds nested keys into folders", () => {
    const root = listDirectoryEntries(files, "");
    expect(root.map((item) => item.title)).toEqual(["docs", "readme.md"]);
    expect(root[0]?.kind).toBe("directory");
    expect(root[0]?.hasChildren).toBe(true);

    const docs = listDirectoryEntries(files, "docs");
    expect(docs.map((item) => item.title)).toEqual(["a.md"]);
  });

  it("treats a folder with only .keep as empty", () => {
    const empty = listDirectoryEntries(
      [{ id: "k", key: "photos/.keep", mimeType: "application/octet-stream", updatedAt: 1, approvalStatus: "draft" }],
      "",
    );
    expect(empty).toHaveLength(1);
    expect(empty[0]?.title).toBe("photos");
    expect(empty[0]?.hasChildren).toBe(false);
  });
});
