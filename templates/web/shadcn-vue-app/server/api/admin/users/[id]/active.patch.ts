import { eq, not } from "drizzle-orm"
import { db } from "~~/server/db"
import { users } from "~~/server/db/schema"
import { requireAdmin } from "~~/server/utils/require-auth"

// Toggles the user's active flag. Deactivated users fail requireAuth (403).
export default defineEventHandler(async (event) => {
  const session = await requireAdmin(event)
  const id = getRouterParam(event, "id")!

  // Lockout guard: an admin cannot deactivate themself.
  if (id === session.user.id) {
    throw createError({ statusCode: 400, statusMessage: "You cannot deactivate your own account" })
  }

  await db
    .update(users)
    .set({ active: not(users.active), updatedAt: new Date() })
    .where(eq(users.id, id))
  return { ok: true }
})
