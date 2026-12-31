import {
  provision,
  manage,
  assignAliases,
  upgradeIdentity,
} from "../src/features/auth/owner";
import type { Role } from "../src/db/schema/auth";
import { requireDisposable } from "./local";

async function run() {
  requireDisposable("migrator");
  const [action, name, roles, ...extra] = process.argv.slice(2);
  if (action === "upgrade" && !name) {
    await upgradeIdentity();
    return;
  }
  if (action === "aliases" && name && roles && extra.length === 1) {
    await assignAliases(name, roles, extra[0]);
    return;
  }
  if (!process.stdin.isTTY || !process.stdout.isTTY || extra.length || !name)
    throw new Error();
  let secret;
  if (action === "create" && roles) {
    const result = await provision(name, roles.split(",") as Role[]);
    if (result.suggestion) {
      console.error("Username taken. Try", result.suggestion);
      process.exitCode = 1;
      return;
    }
    secret = result.secret;
  } else if (!roles && (action === "reset" || action === "disable")) {
    secret = await manage(name, action);
  } else throw new Error();
  if (!secret) {
    console.log("Account disabled");
    return;
  }
  // Display once in the private terminal's alternate buffer. No log or file output.
  const restore = () => process.stdout.write("\x1b[?1049l");
  process.once("exit", restore);
  process.stdout.write(
    "\x1b[?1049h\x1b[2J\x1b[H" + secret + "\nPress Enter to clear.\n",
  );
  process.stdin.once("data", () => {
    process.removeListener("exit", restore);
    restore();
    process.stdin.pause();
  });
}
run().catch(() => {
  console.error(
    "Owner operation failed. Check identifier collisions before retrying. Verify local settings, terminal, username and roles.",
  );
  process.exitCode = 1;
});
