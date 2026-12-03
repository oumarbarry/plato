// Runs after `auth` (routeRules order), so the session is already loaded.
export default defineNuxtRouteMiddleware(() => {
  const { session } = useSession()

  if (session.value?.user?.role !== "admin") {
    throw createError({ statusCode: 403, statusMessage: "Admins only" })
  }
})
