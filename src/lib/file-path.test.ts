import { describe, expect, it } from "vitest";
import {
  FilePathError,
  assertValidKey,
  folderKeepKey,
  hasExtension,
  isKeepKey,
  joinPath,
  spaceKeyFor,
} from "./file-path";

describe("file-path", () => {
  it("accepts nested keys and .keep", () => {
    expect(() => assertValidKey("docs/a.md")).not.toThrow();
    expect(() => assertValidKey("photos/.keep")).not.toThrow();
    expect(isKeepKey("photos/.keep")).toBe(true);
    expect(folderKeepKey("photos")).toBe("photos/.keep");
    expect(joinPath("docs", "a.md")).toBe("docs/a.md");
  });

  it("rejects reserved segments", () => {
    expect(() => assertValidKey("docs/../a.md")).toThrow(FilePathError);
    expect(() => assertValidKey("docs/a:b.md")).toThrow(FilePathError);
    expect(() => assertValidKey("")).toThrow(FilePathError);
  });

  it("requires an extension and maps private space", () => {
    expect(hasExtension("readme.md")).toBe(true);
    expect(hasExtension(".gitignore")).toBe(true);
    expect(hasExtension("readme")).toBe(false);
    expect(spaceKeyFor(null)).toBe("private");
    expect(spaceKeyFor("ch1")).toBe("ch1");
  });
});
