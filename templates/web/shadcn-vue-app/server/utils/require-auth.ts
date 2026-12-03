import type { H3Event } from "h3"
import { auth } from "./auth"

export async function requireAuth(event: H3Event) {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" })
  }

  const user = session.user as typeof session.user & { active?: boolean }
  if (user.active === false) {
    throw createError({ statusCode: 403, statusMessage: "Account is deactivated" })
  }

  return session
}

export async function requireAdmin(event: H3Event) {
  const session = await requireAuth(event)
  const user = session.user as typeof session.user & { role?: string }
  if (user.role !== "admin") {
    throw createError({ statusCode: 403, statusMessage: "Forbidden: admin only" })
  }

  return session
}
