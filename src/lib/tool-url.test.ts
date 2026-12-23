import { describe, expect, it } from "vitest";
import { isHttpUrl, parseToolFields } from "./tool-url";

describe("isHttpUrl", () => {
    it("accepts http and https absolute urls", () => {
        expect(isHttpUrl("https://example.com")).toBe(true);
        expect(isHttpUrl("http://example.com/path")).toBe(true);
    });

    it("rejects relative paths and other protocols", () => {
        expect(isHttpUrl("/tools")).toBe(false);
        expect(isHttpUrl("ftp://example.com")).toBe(false);
        expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    });
});

describe("parseToolFields", () => {
    it("trims and accepts valid fields", () => {
        expect(parseToolFields({ title: " A ", intro: " B ", url: " https://a.test " })).toEqual({
            title: "A",
            intro: "B",
            url: "https://a.test",
        });
    });

    it("rejects empty fields or invalid urls", () => {
        expect(parseToolFields({ title: "", intro: "B", url: "https://a.test" })).toBeNull();
        expect(parseToolFields({ title: "A", intro: "B", url: "example.com" })).toBeNull();
    });
});
