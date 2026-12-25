import { describe, expect, it } from "vitest";
import { isAllowedFileUrl } from "./file-url";

describe("isAllowedFileUrl", () => {
  it("accepts https hosts and subdomains on the allowlist", () => {
    expect(isAllowedFileUrl("https://huable.xyz/a.svg", false)).toBe(true);
    expect(isAllowedFileUrl("https://files.seicons.huable.xyz/icons/a.svg", false)).toBe(true);
    expect(isAllowedFileUrl("https://weable.xyz/a.svg", false)).toBe(true);
    expect(isAllowedFileUrl("https://sfx.xyz/a.svg", false)).toBe(true);
    expect(isAllowedFileUrl("https://calieo.xyz/a.svg", false)).toBe(true);
  });

  it("rejects http in production, credentials, and other hosts", () => {
    expect(isAllowedFileUrl("http://huable.xyz/a.svg", false)).toBe(false);
    expect(isAllowedFileUrl("http://huable.xyz/a.svg", true)).toBe(true);
    expect(isAllowedFileUrl("https://user:pass@huable.xyz/a.svg", false)).toBe(false);
    expect(isAllowedFileUrl("https://evilhuable.xyz/a.svg", false)).toBe(false);
    expect(isAllowedFileUrl("https://example.com/a.svg", false)).toBe(false);
  });
});
