// Production migration runner.
//
// Uses drizzle-orm's programmatic migrator — NOT `drizzle-kit migrate`, which is
// a dev-only CLI that has to load drizzle.config.ts (TS) and resolve its own
// binary, and is unreliable in slim prod images. This needs only `drizzle-orm`
// (a runtime dependency) + the `postgres` driver. It reads the v1 migration
// folders under server/db/migrations, applies each migration in a transaction,
// and records them in __drizzle_migrations so re-runs are no-ops (safe on every
// deploy).
//
// Run via `bun run db:migrate:deploy` (or baked into the Docker CMD).
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"

const url = process.env.DATABASE_URL
if (!url) {
  console.error("DATABASE_URL is not set")
  process.exit(1)
}

// postgres-js: the migrator wants a single, non-pooled connection. Silence
// NOTICEs — the migrator's own `CREATE ... IF NOT EXISTS` setup emits harmless
// "already exists" spam on idempotent re-runs.
const client = postgres(url, { max: 1, onnotice: () => {} })
const db = drizzle({ client })

await migrate(db, { migrationsFolder: "./server/db/migrations" })
console.log("✓ migrations applied")
await client.end()
