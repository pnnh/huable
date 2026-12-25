import { describe, expect, it } from "vitest";
import { matchChannelFiles } from "./file-search";

describe("matchChannelFiles", () => {
  it("matches key or body, hides .keep, and sorts by updatedAt desc", () => {
    const hits = matchChannelFiles(
      [
        { id: "1", key: "docs/a.md", body: "alpha", updatedAt: 1 },
        { id: "2", key: "readme.md", body: "hello docs", updatedAt: 3 },
        { id: "3", key: "docs/.keep", body: "", updatedAt: 4 },
        { id: "4", key: "other.md", body: "zzz", updatedAt: 2 },
      ],
      "docs",
    );
    expect(hits.map((file) => file.id)).toEqual(["2", "1"]);
  });
});
