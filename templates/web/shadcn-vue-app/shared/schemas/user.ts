import { z } from "zod"

// One schema, validated twice: client-side in the form (UX) and server-side in
// the Nitro route (trust boundary). See docs/forms.md.
export const createUserSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "At least 8 characters"),
  role: z.enum(["admin", "user"]),
})
export type CreateUserInput = z.infer<typeof createUserSchema>

export const updateRoleSchema = z.object({
  role: z.enum(["admin", "user"]),
})
