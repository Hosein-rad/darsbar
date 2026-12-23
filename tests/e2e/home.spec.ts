import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test(`Bilingual navigation in ${colorScheme} mode`, async ({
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
    async function check(locale: "fa" | "en") {
      const persian = locale === "fa";
      const dir = persian ? "rtl" : "ltr";
      const root = page.locator("html");
      await expect(page).toHaveURL("/" + locale);
      await expect(root).toHaveAttribute("lang", locale);
      await expect(root).toHaveAttribute("dir", dir);
      await expect(page.getByRole("main")).toHaveCSS("direction", dir);
      const heading = page.getByRole("heading", {
        level: 1,
        name: persian ? "درس‌بار" : "Darsbar",
      });
      await expect(heading).toBeVisible();
      await expect(page.locator("input,form")).toHaveCount(0);
      const link = page.getByRole("link", {
        name: persian ? "English" : "فارسی",
      });
      await expect(link).toBeInViewport();
      await expect(link.locator("bdi")).toHaveCSS(
        "direction",
        persian ? "ltr" : "rtl",
      );
      await expect(link.locator("svg")).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await expect(heading).toHaveCSS(
        "font-family",
        persian ? /^Vazirmatn/ : /^Inter/,
      );
      expect(
        await page.evaluate(() =>
          Array.from(document.fonts)
            .filter((f) => f.status === "loaded")
            .map((f) => f.family),
        ),
      ).toEqual(expect.arrayContaining(["Inter", "Vazirmatn"]));
      expect(
        await root.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
    }

    await check("fa");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "English" })).toBeFocused();
    await page.keyboard.press("Enter");
    await check("en");
    await page.goBack();
    await check("fa");
    await page.reload();
    await check("fa");
    await page.getByRole("link", { name: "English" }).click();
    await check("en");
    const preference = (await context.cookies()).find(
      (c) => c.name === "NEXT_LOCALE",
    );
    expect(preference?.value).toBe("en");
    expect(preference?.expires).toBeGreaterThan(Date.now() / 1000);
    await page.reload();
    await check("en");
    await page.goto("/");
    await check("en");
    await page.getByRole("link", { name: "فارسی" }).click();
    await check("fa");
    await page.goto("/");
    await check("fa");
    expect(external).toEqual([]);
  });
}
