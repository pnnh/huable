import { test, expect } from "@playwright/test";
import { devSignIn } from "./utils/auth";

test.describe("控制台首页", () => {
    test("未登录访问 /console 会跳转到登录页", async ({ page }) => {
        await page.goto("/console");
        await expect(page).toHaveURL(/\/console\/signin$/);
        await expect(page.getByRole("heading", { name: "Developer Sign In" })).toBeVisible();
        await expect(page.getByLabel("Email")).toBeVisible();
    });

    test("旧控制台地址返回 404", async ({ page }) => {
        const response = await page.goto("/en/console");
        expect(response?.status()).toBe(404);
    });

    test("开发环境模拟登录后可正常访问控制台首页", async ({ page }) => {
        const email = `e2e-${Date.now()}@example.com`;
        const name = "E2E Tester";

        await devSignIn(page, "en", email, name);

        await expect(page).toHaveURL(/\/console$/);
        await expect(page.getByRole("heading", { name: "Console" })).toBeVisible();

        const profileLink = page.getByRole("link", { name });
        await expect(profileLink).toBeVisible();
        await expect(profileLink).toHaveAttribute("href", "/console/profile");

        await expect(page.getByRole("link", { name: "Sign out" })).toBeVisible();

        const main = page.locator("main");
        await expect(main.getByText("Channels", { exact: true })).toBeVisible();
        await expect(main.getByText("Notes", { exact: true })).toBeVisible();

        await expect(page.getByRole("link", { name: "Manage Channels" })).toBeVisible();
        await expect(page.getByRole("link", { name: "Manage Notes" })).toBeVisible();

        await expect(page.locator("header")).toBeVisible();
        await expect(page.locator("footer")).toBeVisible();
    });
});
