import { expect, test } from "@playwright/test";

test("public home and login area render", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "듣고, 풀고, 다시 말하는 영어" })).toBeVisible();
  await page.getByRole("link", { name: "학습실 로그인" }).click();
  await expect(page.getByRole("heading", { name: "아이디로 간편하게 들어갑니다" })).toBeVisible();
});

test("unauthenticated admin users are redirected to login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\?next=%2Fadmin|\/login\?next=\/admin/);
  await expect(page.getByRole("heading", { name: "아이디로 간편하게 들어갑니다" })).toBeVisible();
});

test("unauthenticated student users are redirected to login", async ({ page }) => {
  await page.goto("/student");
  await expect(page).toHaveURL(/\/login/);
  await expect(page.getByRole("heading", { name: "아이디로 간편하게 들어갑니다" })).toBeVisible();
});
