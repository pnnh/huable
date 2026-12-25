import { describe, expect, it } from "vitest";
import { clampSearchQuery, parsePage } from "./pagination";

describe("pagination helpers", () => {
  it("clamps LIKE queries to 48 bytes", () => {
    const long = "汉".repeat(20);
    expect(new TextEncoder().encode(clampSearchQuery(long)).length).toBeLessThanOrEqual(48);
  });

  it("parses page numbers", () => {
    expect(parsePage(undefined)).toBe(1);
    expect(parsePage("3")).toBe(3);
    expect(parsePage("0")).toBe(1);
  });
});
