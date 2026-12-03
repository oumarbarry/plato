import { createAuthClient } from "better-auth/vue"
import { adminClient, inferAdditionalFields } from "better-auth/client/plugins"
import type { auth } from "~~/server/utils/auth"

// better-auth/vue so `useSession` returns Vue refs; adminClient mirrors the
// server admin() plugin; inferAdditionalFields picks up the custom user
// fields (role, active).
const _authClient = createAuthClient({
  plugins: [adminClient(), inferAdditionalFields<typeof auth>()],
})

export type Session = typeof _authClient.$Infer.Session

export const authClient = _authClient
export const { signIn, signUp, signOut, useSession } = _authClient
