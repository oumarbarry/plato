import { resolve } from "node:path"
import { PGlite } from "@electric-sql/pglite"
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js"
import { drizzle } from "drizzle-orm/pglite"
import { migrate } from "drizzle-orm/pglite/migrator"

// Boot ONE WASM Postgres per worker and migrate it once; each test gets the same
// instance back with every public table truncated. Fresh *state* per test without
// the ~500ms per-test WASM boot that clone-per-test would cost.
//
// drizzle v1 note: `drizzle({ client })` (object form) is REQUIRED to make drizzle
// use our PGlite instance — the positional `drizzle(client, ...)` form treats the
// arg as a config bag and silently spins up a *fresh empty* PGlite, so migrations
// would land in an instance we never hand out.
let shared: Promise<{ client: PGlite; db: PostgresJsDatabase; truncateAll: string }> | undefined

async function boot() {
  const client = new PGlite()
  const db = drizzle({ client })
  await migrate(db, { migrationsFolder: resolve(process.cwd(), "server/db/migrations") })
  // Migration bookkeeping lives in the `drizzle` schema, so truncating public
  // tables never touches it. RESTART IDENTITY keeps fresh-instance semantics.
  const tables = await client.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = 'public'",
  )
  const names = tables.rows.map((r) => `"${r.tablename}"`).join(", ")
  const truncateAll = `truncate table ${names} restart identity cascade`
  // One cast here beats threading a second db generic through every function.
  return { client, db: db as unknown as PostgresJsDatabase, truncateAll }
}

/** In-memory Postgres (pglite) with all migrations applied and every table empty.
 *  One shared instance per worker, truncated on each handout — always call this
 *  inside the test itself; a db reference kept from a previous test would see its
 *  data wiped by the next test's truncate. Returns the postgres-js db type —
 *  pglite's client is API-compatible for our query subset, so prod code and tests
 *  share one type. */
export async function makeTestDb(): Promise<PostgresJsDatabase> {
  shared ??= boot()
  const { client, db, truncateAll } = await shared
  await client.exec(truncateAll)
  return db
}
