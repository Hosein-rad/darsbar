import { randomBytes } from "node:crypto";
import { expect, test, vi } from "vitest";
import { sql, TransactionRollbackError } from "drizzle-orm";
import * as database from "../src/db";
import { requireDisposable } from "../scripts/local";
import { manage, provision } from "../src/features/auth/owner";
import { login, currentIdentity, logout } from "../src/features/auth/service";

vi.mock("server-only", () => ({}));

test.skipIf(!process.env.DATABASE_URL)(
  "restricted runtime needs a users lock grant, not account administration",
  async () => {
    requireDisposable();
    const owner = database.db();
    const role = sql.identifier("runtime_" + randomBytes(8).toString("hex"));
    try {
      await owner.transaction(async (tx) => {
        // Pin all application queries to this transaction. Nested transactions use
        // savepoints, so role creation, grants and synthetic data all roll back.
        const connection = vi
          .spyOn(database, "db")
          .mockReturnValue(Object.assign(tx, { $client: owner.$client }));
        try {
          const name =
            "p.test" + randomBytes(8).toString("hex").replace(/\d/g, "x");
          const { secret, id } = await provision(name, ["student"]);
          if (!secret) throw new Error("Fixture unavailable");
          await tx.execute(
            sql`CREATE ROLE ${role} NOLOGIN NOSUPERUSER NOINHERIT NOCREATEDB NOCREATEROLE NOBYPASSRLS`,
          );
          await tx.execute(sql`GRANT USAGE ON SCHEMA public TO ${role}`);
          await tx.execute(
            sql`GRANT SELECT ON public.login_identifiers,public.users,public.accounts,public.user_roles,public.roles TO ${role}`,
          );
          await tx.execute(
            sql`GRANT SELECT,INSERT,UPDATE,DELETE ON public.sessions,public.login_limits TO ${role}`,
          );
          const runtime = () => tx.execute(sql`SET LOCAL ROLE ${role}`);
          await runtime();
          const signIn = () => login(name, secret, "192.0.2.24");
          await expect(signIn()).rejects.toMatchObject({
            cause: { code: "42501" },
          });
          await expect(
            tx.transaction((t) =>
              t.execute(
                sql`SELECT id FROM public.users WHERE username=${name} FOR SHARE`,
              ),
            ),
          ).rejects.toMatchObject({ cause: { code: "42501" } });
          await tx.execute(sql`RESET ROLE`);
          await tx.execute(
            sql`GRANT UPDATE(updated_at) ON public.users TO ${role}`,
          );
          await runtime();
          for (const statement of [
            sql`UPDATE public.users SET active=false WHERE false`,
            sql`UPDATE public.accounts SET password=password WHERE false`,
            sql`DELETE FROM public.user_roles WHERE false`,
          ]) {
            await expect(
              tx.transaction((t) => t.execute(statement)),
            ).rejects.toMatchObject({ cause: { code: "42501" } });
          }
          async function start() {
            const cookies = await signIn();
            if (!cookies?.length) throw new Error("Restricted login failed");
            const headers = new Headers({
              cookie: cookies.map((v) => v.split(";")[0]).join("; "),
            });
            expect((await currentIdentity(headers))?.id).toBe(id);
            return headers;
          }
          const first = await start();
          await logout(first);
          expect(await currentIdentity(first)).toBeNull();
          const second = await start();
          await tx.execute(sql`RESET ROLE`);
          await manage(name, "reset");
          await runtime();
          expect(await currentIdentity(second)).toBeNull();
          tx.rollback();
        } finally {
          connection.mockRestore();
        }
      });
    } catch (error) {
      if (!(error instanceof TransactionRollbackError)) throw error;
    } finally {
      await owner.$client.end();
    }
  },
  60000,
);
