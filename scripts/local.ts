import { connectionString } from "../src/db";
export function requireDisposable() {
  const url = new URL(connectionString());
  if (
    url.hostname !== "127.0.0.1" ||
    url.pathname !== "/darsbar_test" ||
    url.port !== "55432"
  )
    throw new Error("Expected disposable local database");
}
