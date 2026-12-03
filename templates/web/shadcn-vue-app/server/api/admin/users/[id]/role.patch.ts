import { eq } from "drizzle-orm"
import { updateRoleSchema } from "~~/shared/schemas/user"
import { db } from "~~/server/db"
import { users } from "~~/server/db/schema"
import { requireAdmin } from "~~/server/utils/require-auth"

export default defineEventHandler(async (event) => {
  const session = await requireAdmin(event)
  const id = getRouterParam(event, "id")!
  const { role } = updateRoleSchema.parse(await readBody(event))

  // Lockout guard: an admin cannot demote themself.
  if (id === session.user.id && role !== "admin") {
    throw createError({ statusCode: 400, statusMessage: "You cannot demote your own account" })
  }

  await db.update(users).set({ role, updatedAt: new Date() }).where(eq(users.id, id))
  return { ok: true }
})
