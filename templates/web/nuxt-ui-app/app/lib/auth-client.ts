import { createAuthClient } from "better-auth/vue"
import { adminClient } from "better-auth/client/plugins"

// Same-origin: the Better Auth handler is mounted at /api/auth/** by
// server/api/auth/[...all].ts, so no baseURL is needed.
export const authClient = createAuthClient({
  plugins: [adminClient()],
})
