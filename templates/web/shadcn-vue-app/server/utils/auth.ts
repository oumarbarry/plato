import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { admin } from "better-auth/plugins"
import { db } from "../db"
import * as schema from "../db/schema"
import { getEnv } from "./env"

let _auth: ReturnType<typeof buildAuth> | undefined

function buildAuth() {
  // Lazy (first `auth` access, after the validate-env boot plugin) — safe even
  // though getEnv() throws on invalid env outside dev.
  const env = getEnv()
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
      },
    }),
    emailAndPassword: {
      enabled: true,
    },
    plugins: [admin()],
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "user",
          input: false,
        },
        active: {
          type: "boolean",
          defaultValue: true,
          input: false,
        },
      },
    },
  })
}

export const auth = new Proxy({} as ReturnType<typeof buildAuth>, {
  get(_target, prop, receiver) {
    if (!_auth) _auth = buildAuth()
    return Reflect.get(_auth, prop, receiver)
  },
  has(_target, prop) {
    if (!_auth) _auth = buildAuth()
    return Reflect.has(_auth, prop)
  },
})

export type Session = Awaited<ReturnType<typeof auth.api.getSession>>
