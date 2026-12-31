import { configureDisposableDatabase } from "../src/db";

// Install the guard before constructing the singleton. Every physical
// connection must pass it before the pool can return it to a caller.
export function requireDisposable(role: "fixture" | "migrator" = "fixture") {
  configureDisposableDatabase(role);
}
