import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

const hashes = [
  "7fb8433fa6add8cc5735bf6fc87349b2cacd9b5fbf2f4590042f8f70692dfffa",
  "8bfb8b3fcdddb392587017f035368b64a4648398c9d3df3427559a2bf45e933a",
  "5278059e4051153b26ca939d91beeb19e725c21089ea78038e724258552fd009",
];
export function check(value) {
  if (!value) throw new Error("Migration safety check failed");
}
const digest = (value) => createHash("sha256").update(value).digest("hex");

// Pin the reviewed Git blobs (LF), independently of the connected journal.
export function reviewedFiles(
  folder = new URL("../drizzle/", import.meta.url),
) {
  const read = (name) =>
    readFileSync(new URL(name, folder), "utf8").replaceAll("\r\n", "\n");
  const journal = read("meta/_journal.json");
  check(
    digest(journal) ===
      "084c69058c76d1a864880ac36639713c4ec353489addcfd7d3e860ea0242c30b",
  );
  const names = readdirSync(folder)
    .filter((n) => /\.sql$/i.test(n))
    .sort();
  check(names.length === hashes.length);
  return JSON.parse(journal).entries.map(({ tag, when }, i) => {
    check(names[i] === tag + ".sql");
    const sql = read(names[i]);
    check(digest(sql) === hashes[i]);
    return { sql, hash: hashes[i], when };
  });
}

// PostgreSQL 16 catalog definitions with a fixed search path and byte order.
// Exclude data, OIDs and ACLs. Check ownership independently.
export async function structure(client) {
  const { rows } = await client.query(`
 select n.nspname,c.relname,c.relkind,c.relpersistence,c.relrowsecurity,
 c.relowner=current_user::regrole as owned,
 (select json_agg(json_build_array(a.attname,format_type(a.atttypid,a.atttypmod),
 a.attnotnull,a.attidentity,a.attgenerated,pg_get_expr(d.adbin,d.adrelid)) order by a.attnum)
 from pg_attribute a left join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum
 where a.attrelid=c.oid and a.attnum>0 and not a.attisdropped) as columns,
 (select json_agg(json_build_array(k.conname,pg_get_constraintdef(k.oid),k.convalidated)
 order by k.conname collate "C") from pg_constraint k where k.conrelid=c.oid) as constraints,
 (select json_agg(json_build_array(pg_get_indexdef(i.indexrelid),i.indisvalid,i.indisready)
 order by pg_get_indexdef(i.indexrelid) collate "C") from pg_index i where i.indrelid=c.oid) as indexes,
 exists(select from pg_trigger t where t.tgrelid=c.oid and not t.tgisinternal) as triggers
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname in ('public','drizzle') and c.relkind not in ('i','I')
 order by n.nspname collate "C",c.relname collate "C"`);
  check(rows.every((row) => row.owned));
  return digest(JSON.stringify(rows));
}
