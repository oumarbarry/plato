import type { H3Event } from "h3"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { requireAdmin, requireAuth } from "../server/utils/require-auth"
import { auth } from "../server/utils/auth"

// Mock the true boundary (Better Auth session lookup), not internals.
vi.mock("../server/utils/auth", () => ({
  auth: { api: { getSession: vi.fn() } },
}))

const getSession = vi.mocked(auth.api.getSession)
const event = { headers: new Headers() } as unknown as H3Event

function session(role: string) {
  return { user: { id: "u1", email: "a@b.c", role }, session: { id: "s1" } }
}

describe("requireAuth", () => {
  beforeEach(() => {
    getSession.mockReset()
  })

  it("throws 401 when there is no session", async () => {
    getSession.mockResolvedValue(null as never)
    await expect(requireAuth(event)).rejects.toMatchObject({ statusCode: 401 })
  })

  it("returns the session for a logged-in user", async () => {
    getSession.mockResolvedValue(session("user") as never)
    await expect(requireAuth(event)).resolves.toMatchObject({
      user: { id: "u1", role: "user" },
    })
  })
})

describe("requireAdmin", () => {
  beforeEach(() => {
    getSession.mockReset()
  })

  it("throws 403 for a non-admin user", async () => {
    getSession.mockResolvedValue(session("user") as never)
    await expect(requireAdmin(event)).rejects.toMatchObject({ statusCode: 403 })
  })

  it("returns the session for an admin", async () => {
    getSession.mockResolvedValue(session("admin") as never)
    await expect(requireAdmin(event)).resolves.toMatchObject({
      user: { role: "admin" },
    })
  })
})
