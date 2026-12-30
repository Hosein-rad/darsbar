import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import Home from "../src/app/[locale]/page";
import fa from "../messages/fa.json";
import en from "../messages/en.json";

test("Persian translations contain no encoding replacement markers", () => {
  for (const [key, value] of Object.entries(fa)) {
    expect(value, key).not.toMatch(/\?{2,}|\uFFFD/u);
  }
});

vi.mock("next-intl/server", async () => {
  const { createTranslator } = await import("next-intl");
  return {
    getTranslations: ({ locale }: { locale: string }) =>
      createTranslator({ locale, messages: locale === "fa" ? fa : en }),
  };
});

test.each(["fa", "en"])(
  "renders %s with a link to the other language and no sign-in form",
  async (locale) => {
    const html = renderToStaticMarkup(
      await Home({
        params: Promise.resolve({ locale }),
        searchParams: Promise.resolve({}),
      }),
    );
    const messages = locale === "fa" ? fa : en;
    expect(html).toContain(messages.name);
    expect(html).toContain(messages.description);
    expect(html).toContain(locale === "fa" ? 'href="/en"' : 'href="/fa"');
    expect(html).not.toMatch(/<(form|input)\b|stud[12]|hrad|1234/i);
  },
);
