import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { admin } from "better-auth/plugins/admin"
import * as schema from "../db/schema"
import { db } from "./db"

// Emails listed in ADMIN_EMAILS are promoted to role=admin at signup.
function isAdminEmail(email: string) {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase())
}

// `secret` (BETTER_AUTH_SECRET) is read from env automatically and intentionally
// NOT passed here: hardcoding `process.env.X || ""` would defeat Better Auth's
// built-in rejection of missing / placeholder / low-entropy secrets.
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,

  // Cookies aren't scoped by port: on localhost, sibling projects built from
  // this template all post the SAME `better-auth.session_token` cookie name and
  // silently sign each other out (this caused repeated silent session
  // invalidations before it was diagnosed). A per-project prefix isolates the session — rename to match
  // this project (e.g. package.json's `name`).
  advanced: { cookiePrefix: "nuxt-ui-app" },

  database: drizzleAdapter(db, {
    provider: "pg",
    // Explicit Better Auth model → Drizzle table map: our table exports are
    // plural while Better Auth's model names are singular.
    schema: {
      user: schema.users,
      account: schema.accounts,
      session: schema.sessions,
      verification: schema.verifications,
    },
  }),

  emailAndPassword: {
    enabled: true,
  },

  // Optional OAuth — uncomment with the GOOGLE_* env vars (.env.example).
  // socialProviders: {
  //   google: {
  //     clientId: process.env.GOOGLE_CLIENT_ID!,
  //     clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  //   },
  // },

  // Admin plugin: role/ban fields + admin API (list users, ban, impersonate).
  plugins: [admin()],

  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: { ...user, role: isAdminEmail(user.email) ? "admin" : "user" },
        }),
      },
    },
  },
})
