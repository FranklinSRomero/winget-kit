import { expect, test } from "@playwright/test";

test("select, search and drawer flows", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByText("Popular packages", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Git Git" }).click();
  await expect(page.locator(".command-line")).toContainText("winget install --id Git.Git");
  await page.getByLabel("Search the package catalog").fill("Firefox");
  await expect(page.getByText("Firefox", { exact: true })).toBeVisible();
  await page.getByLabel("Search the package catalog").fill("0-don");
  await expect(page.getByText("Clippy", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Open package/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
