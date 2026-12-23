import { describe, it, expect, vi, beforeEach } from "vitest";

const cookieStore = {
    get: vi.fn(),
};
const headerStore = {
    get: vi.fn(),
};

vi.mock("next/headers", () => ({
    cookies: async () => cookieStore,
    headers: async () => headerStore,
}));

const { getConsoleLang } = await import("./console-lang");

describe("getConsoleLang", () => {
    beforeEach(() => {
        cookieStore.get.mockReset();
        headerStore.get.mockReset();
    });

    it("prefers a valid lang cookie over Accept-Language", async () => {
        cookieStore.get.mockReturnValue({ value: "zh" });
        headerStore.get.mockReturnValue("en");
        await expect(getConsoleLang()).resolves.toBe("zh");
    });

    it("falls back to Accept-Language when cookie is missing or invalid", async () => {
        cookieStore.get.mockReturnValue({ value: "fr" });
        headerStore.get.mockReturnValue("zh-CN,zh;q=0.9");
        await expect(getConsoleLang()).resolves.toBe("zh");
    });

    it("defaults to English", async () => {
        cookieStore.get.mockReturnValue(undefined);
        headerStore.get.mockReturnValue("fr");
        await expect(getConsoleLang()).resolves.toBe("en");
    });
});
