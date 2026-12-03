import { createUserSchema } from "~~/shared/schemas/user"
import { auth } from "~~/server/utils/auth"
import { requireAdmin } from "~~/server/utils/require-auth"

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = createUserSchema.parse(await readBody(event))
  const created = await auth.api.createUser({
    body: {
      name: body.name,
      email: body.email,
      password: body.password,
      role: body.role,
    },
  })
  return { id: created.user.id }
})
