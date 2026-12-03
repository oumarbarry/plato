// Named middleware — applied to protected sections via routeRules
// (nuxt.config.ts `appMiddleware`), or per-page via definePageMeta.
export default defineNuxtRouteMiddleware(async (to) => {
  const { session, fetchSession } = useSession()
  if (!session.value) await fetchSession()
  if (!session.value?.user) {
    const redirect =
      to.fullPath.startsWith("/") && !to.fullPath.startsWith("//") ? to.fullPath : "/"
    return navigateTo(`/login?redirect=${encodeURIComponent(redirect)}`)
  }
  if (session.value.user.banned) {
    return navigateTo("/login?disabled=1")
  }
})
