import { authClient } from "~/utils/auth-client"

// Only the admin surface is auth-gated; the public surface (landing, /login)
// stays open. Per project: extend the guard to other protected prefixes.
export default defineNuxtRouteMiddleware(async (to) => {
  if (!to.path.startsWith("/admin")) return

  // useSession(useFetch) forwards incoming cookies during SSR and reuses the
  // payload on hydration (/admin/** is ssr:false, so this runs client-side).
  const { data: session } = await authClient.useSession(useFetch)
  if (!session.value?.user) {
    const redirect =
      to.fullPath.startsWith("/") && !to.fullPath.startsWith("//") ? to.fullPath : "/"
    return navigateTo(`/login?redirect=${encodeURIComponent(redirect)}`)
  }
})
