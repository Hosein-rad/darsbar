import { randomInt } from "node:crypto";
import { fork } from "node:child_process";
import { test, expect } from "@playwright/test";

// Transfer the disposable credential through private IPC, never a file or argv.
function seed(staff: boolean) {
  return new Promise<{ username: string; secret: string; code: string }>(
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
  test(
    "shared failure countdown and lockout in " + locale,
    async ({ page }) => {
      test.skip(!process.env.DATABASE_URL, "Run with disposable PostgreSQL");
      const fixture = await seed(false);
      await page.clock.install();
      await page.emulateMedia({
        colorScheme: locale === "fa" ? "dark" : "light",
      });
      await page.goto("/" + locale + "/login");
      const name = page.locator('[name="username"]');
      const password = page.locator('[name="password"]');
      const button = page.getByRole("button");
      const alert = page.locator("form").getByRole("alert");
      const timer = page.getByRole("timer");
      const digits = new Intl.NumberFormat(locale);
      const aliases = [fixture.username, "کیا" + fixture.code, fixture.code];
      for (let i = 1; i <= 5; i++) {
        await name.fill(aliases[(i - 1) % 3]);
        await password.fill("wrong");
        await password.press("Enter");
        await expect(alert).toContainText(
          locale === "fa"
            ? `تعداد تلاش‌های ناموفق: ${digits.format(i)}، فرصت باقی‌مانده: ${digits.format(5 - i)}`
            : `Failed attempts: ${i}. Attempts left: ${5 - i}.`,
        );
        if (i < 3) await expect(timer).toHaveCount(0);
        else await expect(timer).toBeVisible();
        if (i < 5) await expect(button).toBeEnabled();
      }
      await expect(alert).toContainText(
        locale === "fa" ? "ورود موقتاً مسدود" : "temporarily locked",
      );
      const before = await timer.innerText();
      await expect(timer).not.toHaveText(before);
      await page.reload();
      await expect(button).toBeDisabled();
      await expect(timer).toHaveAttribute("dir", "ltr");
      await name.fill("another." + fixture.code);
      await expect(button).toBeEnabled();
      await expect(alert).toHaveCount(0);
      await name.fill(aliases[1]);
      await expect(button).toBeDisabled();
      await name.fill(aliases[0]);
      await password.fill(fixture.secret);
      await password.press("Enter");
      await expect(button).toBeDisabled();
      await expect(name).toHaveValue(aliases[0]);
      await page.clock.fastForward(1801000);
      await expect(button).toBeEnabled();
      await expect(timer).toHaveCount(0);
      await page.reload();
      await expect(button).toBeDisabled();
      await name.fill("missing." + fixture.code);
      await password.fill("wrong");
      await password.press("Enter");
      await expect(alert).toContainText(
        locale === "fa" ? "تعداد تلاش‌های ناموفق: ۱" : "Failed attempts: 1.",
      );
      await expect(button).toBeEnabled();
    },
  );
  for (const staff of [false, true]) {
    test(`${staff ? "teacher/admin" : "student"} login and logout in ${locale}`, async ({
      page,
      context,
      browser,
      baseURL,
    }) => {
      test.skip(!process.env.DATABASE_URL, "Run with disposable PostgreSQL");
      if (process.env.BETTER_AUTH_URL !== baseURL)
        throw new Error("Use the disposable Playwright origin");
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
      await expect(page.locator("form input")).toHaveCount(2);
      await expect(
        page.locator("form select, form [role=checkbox]"),
      ).toHaveCount(0);
      await expect(name).toHaveAttribute("autocomplete", "username");
      if (locale === "fa") {
        await expect(name).toHaveAccessibleName("نام کاربری یا کد دانش‌آموزی");
      }
      await expect(password).toHaveAccessibleName(
        locale === "fa" ? "رمز عبور" : "Password",
      );
      await expect(password).toHaveAttribute(
        "autocomplete",
        "current-password",
      );
      await expect(password).toHaveAttribute("type", "password");
      await expect(password).toHaveAttribute("inputmode", "text");
      await expect(password).toHaveAttribute("maxlength", "128");
      await name.fill(fixture.username);
      await password.fill(staff ? String(randomInt(100000, 1000000)) : "x");
      await password.press("Enter");
      await expect(page.locator("form").getByRole("alert")).toBeVisible();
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
      if (!staff) {
        const other = await browser.newContext({
          baseURL,
          viewport: page.viewportSize(),
          colorScheme: locale === "fa" ? "dark" : "light",
        });
        try {
          const next = await other.newPage();
          const signIn = async () => {
            await next.goto("/" + locale + "/login");
            await next
              .locator('[name="username"]')
              .fill(
                locale === "fa"
                  ? "\u0643\u064a\u0627" + fixture.code
                  : fixture.code,
              );
            await next.locator('[name="password"]').fill(fixture.secret);
            await next.locator('[name="password"]').press("Enter");
            await expect(next.locator('[value="replace"]')).toBeVisible();
            if (locale === "fa") {
              await expect(next.getByRole("heading")).toHaveText(
                "قبلاً وارد شده‌اید",
              );
              await expect(next.locator("form p")).toHaveText(
                "با ادامه، از نشست قبلی خارج می‌شوید. برای باز نگه داشتن آن، انصراف را انتخاب کنید.",
              );
              await expect(
                next.locator('[name="password"]'),
              ).toHaveAccessibleName("رمز شش‌رقمی را دوباره وارد کنید");
              await expect(next.locator('[value="replace"]')).toHaveText(
                "خروج از نشست قبلی و ادامه",
              );
              await expect(next.locator('[value="cancel"]')).toHaveText(
                "انصراف",
              );
            }
            await expect(next.locator("html")).toHaveAttribute(
              "dir",
              locale === "fa" ? "rtl" : "ltr",
            );
            expect(
              await next.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
            ).toBe(true);
          };
          await signIn();
          await next.locator('[value="cancel"]').press("Enter");
          await expect(next).toHaveURL("/" + locale + "/login");
          await next.goto("/" + locale + "/session");
          await expect(next).toHaveURL("/" + locale + "/login");
          await page.reload();
          await expect(page.getByText(fixture.username)).toBeVisible();
          await signIn();
          const pin = next.locator('[name="password"]');
          await pin.fill(fixture.secret);
          await pin.press("Tab");
          await expect(next.locator('[value="replace"]')).toBeFocused();
          await next.keyboard.press("Enter");
          await expect(next).toHaveURL("/" + locale + "/session");
          await page.reload();
          await expect(page).toHaveURL("/" + locale + "/login");
          await next.getByRole("button").click();
          await expect(next).toHaveURL("/" + locale + "/login");
        } finally {
          await other.close();
        }
      } else await page.getByRole("button").click();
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
    const forged = await request.post("/api/en/login", {
      headers: { origin: baseURL! },
      form: { challenge: "fake", decision: "replace" },
      maxRedirects: 0,
    });
    expect(forged.headers().location).toBe("/en/login?error=1");
    expect(forged.headers()["set-cookie"]).toBeUndefined();
  }
});
