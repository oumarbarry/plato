import { z } from "zod"

const envSchema = z
  .object({
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    BETTER_AUTH_SECRET: z.string().min(16, "BETTER_AUTH_SECRET must be at least 16 characters"),
    BETTER_AUTH_URL: z.url(),
  })
  .superRefine((env, ctx) => {
    // Production-only hardening. In dev these stay relaxed for convenience.
    // NODE_ENV=production is baked into the runtime image (Dockerfile).
    const isProduction = process.env.NODE_ENV === "production"
    if (!isProduction) return

    if (env.BETTER_AUTH_SECRET.length < 32) {
      ctx.addIssue({
        code: "custom",
        path: ["BETTER_AUTH_SECRET"],
        message: "BETTER_AUTH_SECRET must be at least 32 characters in production",
      })
    }
  })

export type Env = z.infer<typeof envSchema>

let _env: Env | undefined

export function getEnv(): Env {
  if (_env) return _env

  const result = envSchema.safeParse(process.env)

  if (!result.success) {
    const formatted = result.error.issues
      .map((i) => `  ${i.path.join(".")}: ${i.message}`)
      .join("\n")
    console.error(`[env] Invalid environment variables:\n${formatted}`)

    // In development, warn but don't crash
    if (process.env.NODE_ENV === "development") {
      console.warn("[env] Continuing in development mode with potentially invalid env vars")
      _env = process.env as unknown as Env
      return _env
    }

    throw new Error(`Invalid environment variables:\n${formatted}`)
  }

  _env = result.data
  return _env
}
