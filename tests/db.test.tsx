import { expect, test, vi } from "vitest";
import { connectionString } from "../src/db";
vi.mock("server-only", () => ({}));
test("invalid configuration fails without exposing input", () => {
  for (const value of [
    "",
    "invalid",
    "postgres://localhost/",
    "https://localhost/db",
  ]) {
    expect(() => connectionString(value)).toThrow(
      /^Missing or invalid DATABASE_URL$/,
    );
  }
});
