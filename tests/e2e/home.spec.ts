import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test(`Persian landing page in ${colorScheme} mode`, async ({
    page,
    context,
    baseURL,
  }) => {
    const external: string[] = [];
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin === baseURL) return route.continue();
      external.push(url.origin);
      return route.abort();
    });
    await context.routeWebSocket(/.*/, (socket) => {
      external.push(socket.url());
      return socket.close();
    });
    await page.emulateMedia({ colorScheme });
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    const root = page.locator("html");
    await expect(root).toHaveAttribute("lang", "fa");
    await expect(root).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("main")).toHaveCSS("direction", "rtl");
    await expect(
      page.getByRole("heading", { name: "درس‌بار", level: 1 }),
    ).toBeVisible();
    await expect(page.locator("input,form")).toHaveCount(0);
    await page.keyboard.press("Tab");
    await page.waitForLoadState("networkidle");
    expect(await root.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    expect(external).toEqual([]);
  });
}
