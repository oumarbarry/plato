import { vi } from "vitest"

// The nuxt test-env boot runs `auth.global.ts` on guarded routes, and NavUser /
// AppSidebar call `useSession` at setup. With no server in the component-test
// env those fetches would hang, so stub the auth client: every nuxt test boots
// with a resolved (signed-in admin) session. Per-file mocks still override this.
vi.mock("~/utils/auth-client", () => {
  const session = {
    data: {
      value: {
        user: {
          id: "test-user",
          name: "Test User",
          email: "test@example.com",
          role: "admin",
          active: true,
        },
      },
    },
  }
  return {
    authClient: { useSession: () => session },
    useSession: () => session,
    signIn: { email: vi.fn() },
    signUp: { email: vi.fn() },
    signOut: vi.fn(),
  }
})
