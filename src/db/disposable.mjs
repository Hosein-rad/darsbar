// The Docker harness sets cluster_name at postmaster startup. It cannot
// be changed by a client startup parameter or SET on a lookalike server.
export function disposableGuard(value, proof, expectedRole) {
  const fail = () => {
    throw new Error("Unverified disposable PostgreSQL target");
  };
  let target;
  try {
    target = new URL(value);
  } catch {
    fail();
  }
  if (
    !/^darsbar_disposable_[a-f0-9]{40}$/.test(proof ?? "") ||
    !["postgres:", "postgresql:"].includes(target.protocol) ||
    target.hostname !== "127.0.0.1" ||
    target.port !== "55432" ||
    target.pathname !== "/darsbar_test" ||
    target.search ||
    target.hash ||
    !target.password ||
    !["fixture", "runtime_test", "migrator"].includes(target.username) ||
    target.username !== expectedRole
  )
    fail();
  return async (client) => {
    const {
      rows: [row],
    } = await client.query(
      "select current_database() db, current_user as who, session_user as login, pg_catalog.current_setting('cluster_name') marker, pg_catalog.current_setting('server_version_num') version",
    );
    if (
      row.db !== "darsbar_test" ||
      row.who !== expectedRole ||
      row.login !== expectedRole ||
      row.marker !== proof ||
      !/^16\d{4}$/.test(row.version)
    )
      fail();
  };
}
