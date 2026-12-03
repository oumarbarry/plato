// Unit-project setup. DB tests use the in-memory pglite from test/helpers/db.ts,
// so no real DATABASE_URL is needed.
process.env.NODE_ENV ??= "test"

// postgres.js parses the connection URL at construction. Route modules import
// server/db at load, so give it a dummy URL — the client is lazy and never
// connects in these tests.
process.env.DATABASE_URL ??= "postgres://localhost:5432/app_test"

// betterAuth() warns on an empty secret or unset base URL; worker processes
// don't inherit .env, so set both here.
process.env.BETTER_AUTH_SECRET ??= "test-secret-0123456789abcdef0123456789"
process.env.BETTER_AUTH_URL ??= "http://localhost:3000"

// Nitro/H3 auto-imports aren't available in the node unit env.
// Stub so route files and server utils can be imported in unit tests.
;(globalThis as any).defineEventHandler = (fn: unknown) => fn
;(globalThis as any).defineNitroPlugin = (fn: unknown) => fn
// createError mirrors H3's signature (statusCode + rest = the error object).
;(globalThis as any).createError = (input: Record<string, unknown>) =>
  Object.assign(new Error(String(input.statusMessage ?? "")), input)
