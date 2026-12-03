import { db } from "~~/server/db"
import { users } from "~~/server/db/schema"
import { requireAdmin } from "~~/server/utils/require-auth"

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  // DTO: only the fields the UI needs — never leak whole rows by habit.
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      active: users.active,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(users.createdAt)
})
