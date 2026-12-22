import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../src/app/page";

test("the server renders the Persian landing page without a sign-in form", () => {
  const html = renderToStaticMarkup(<Home />);
  expect(html).toMatch(/<h1[^>]*>درس‌بار<\/h1>/);
  expect(html).toContain("تمرین زبان انگلیسی");
  expect(html).not.toMatch(/<(form|input)\b|stud[12]|hrad|1234/i);
});
