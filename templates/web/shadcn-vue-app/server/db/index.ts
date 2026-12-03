import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"

// Placeholder DSN: nuxt build imports this file without env, and postgres-js
// only connects at first query. Prod boot is guarded by validate-env.
const connectionString =
  process.env.DATABASE_URL || "postgres://missing:missing@127.0.0.1:1/missing"

const client = postgres(connectionString, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
})

// drizzle v1: existing postgres-js client passed via { client } (positional forms gone).
export const db = drizzle({ client })
export { schema }
