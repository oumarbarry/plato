import type { H3Event } from "h3"
import { auth } from "./auth"

// Every protected server route starts with one of these two calls.
export async function requireAuth(event: H3Event) {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) {
    throw createError({ statusCode: 401, statusMessage: "unauthorized" })
  }
  return session
}

export async function requireAdmin(event: H3Event) {
  const session = await requireAuth(event)
  if (session.user.role !== "admin") {
    throw createError({ statusCode: 403, statusMessage: "admin required" })
  }
  return session
}
