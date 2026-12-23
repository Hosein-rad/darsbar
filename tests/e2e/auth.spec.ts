import { fork } from "node:child_process";
import { test, expect } from "@playwright/test";

// Transfer the disposable credential through private IPC, never a file or argv.
function seed(staff: boolean) {
  return new Promise<{ username: string; secret: string }>(
    (resolve, reject) => {
      const child = fork("tests/seed.ts", [staff ? "staff" : "student"], {
        execArgv: ["--conditions=react-server", "--import", "tsx"],
      });
      child.once("message", resolve);
      child.once("error", reject);
      child.once("exit", () => reject(new Error("Fixture setup failed")));
    },
  );
}

for (const locale of ["fa", "en"]) {
  test(`login and logout in ${locale}`, async ({
    page,
    context,
    baseURL,
  }, info) => {
    test.skip(!process.env.DATABASE_URL, "Run with disposable PostgreSQL");
    if (process.env.BETTER_AUTH_URL !== baseURL)
      throw new Error("Use the disposable Playwright origin");
    const staff = (locale === "en") === (info.project.name === "desktop");
    const fixture = await seed(staff);
    const external: string[] = [];
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin === baseURL) return route.continue();
      external.push(url.origin);
      return route.abort();
    });
    await page.emulateMedia({ colorScheme: staff ? "dark" : "light" });
    await page.goto("/" + locale + "/session");
    await expect(page).toHaveURL("/" + locale + "/login");
    await expect(page.locator("html")).toHaveAttribute(
      "dir",
      locale === "fa" ? "rtl" : "ltr",
    );
    const name = page.locator('[name="username"]');
    const password = page.locator('[name="password"]');
    await expect(password).toHaveAttribute("inputmode", "numeric");
    if (staff) await page.getByRole("checkbox").check();
    await expect(password).toHaveAttribute(
      "inputmode",
      staff ? "text" : "numeric",
    );
    await name.fill(fixture.username);
    await password.fill("x");
    await password.press("Enter");
    await expect(page.locator("form").getByRole("alert")).toBeVisible();
    if (staff) await page.getByRole("checkbox").check();
    await name.fill(fixture.username);
    await name.press("Tab");
    await expect(password).toBeFocused();
    await password.fill(
      !staff && locale === "fa"
        ? fixture.secret.replace(/\d/g, (d) =>
            String.fromCharCode(1776 + Number(d)),
          )
        : fixture.secret,
    );
    await password.press("Enter");
    await expect(page).toHaveURL("/" + locale + "/session");
    await page.reload();
    await expect(page.getByText(fixture.username)).toBeVisible();
    await page.getByRole("button").click();
    await expect(page).toHaveURL("/" + locale + "/login");
    await page.goto("/" + locale + "/session");
    await expect(page).toHaveURL("/" + locale + "/login");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(external).toEqual([]);
  });
}

test("no public auth endpoints or cross-origin form submission", async ({
  request,
  baseURL,
}) => {
  for (const path of [
    "sign-up/email",
    "sign-in/email",
    "sign-in/username",
    "request-password-reset",
    "reset-password",
    "change-password",
  ]) {
    const response = await request.post("/api/auth/" + path, {
      headers: { origin: baseURL! },
    });
    expect([404, 405]).toContain(response.status());
  }
  if (process.env.BETTER_AUTH_URL === baseURL) {
    const response = await request.post("/api/fa/login", {
      headers: { origin: "https://example.invalid" },
    });
    expect(response.status()).toBe(403);
  }
});
