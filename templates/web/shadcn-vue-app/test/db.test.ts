import { describe, expect, it } from "vitest"
import { eq } from "drizzle-orm"
import { users } from "~~/server/db/schema"
import { makeTestDb } from "./helpers/db"

// Smoke-tests the DB harness itself: migrations apply on pglite, the schema is
// queryable, and defaults land. Copy this shape for real domain tests.
describe("db harness", () => {
  it("applies migrations and inserts a user with defaults", async () => {
    const db = await makeTestDb()

    const [created] = await db
      .insert(users)
      .values({ name: "Ada Lovelace", email: "ada@example.com" })
      .returning()

    expect(created).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@example.com",
      role: "user",
      active: true,
      emailVerified: false,
    })
    expect(created!.id).toBeTruthy() // opaque cuid2 — existence IS the contract

    const found = await db.select().from(users).where(eq(users.email, "ada@example.com"))
    expect(found).toHaveLength(1)
  })

  it("hands out a truncated instance to each test", async () => {
    const db = await makeTestDb()
    expect(await db.select().from(users)).toHaveLength(0)
  })
})
