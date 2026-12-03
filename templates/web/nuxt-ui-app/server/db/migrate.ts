// Production migrator — run at container boot (see Dockerfile CMD) or via
// `bun run db:migrate:deploy`. Idempotent: applies pending SQL migrations only.
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"
import postgres from "postgres"

const client = postgres(process.env.DATABASE_URL!, { max: 1 })
await migrate(drizzle({ client }), { migrationsFolder: "./server/db/migrations" })
await client.end()
console.log("migrations applied")
