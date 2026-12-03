import { desc } from "drizzle-orm"
import { users } from "../../db/schema"

// Canonical admin route pattern: requireAdmin gate + typed Drizzle query.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(100)
})
