import { describe, expect, it } from "vitest"
import { mountSuspended } from "@nuxt/test-utils/runtime"
import StatusBadge from "~/components/StatusBadge.vue"

describe("StatusBadge", () => {
  it.each([
    ["active", "text-success"],
    ["pending", "text-warning"],
    ["failed", "text-destructive"],
    ["anything_else", "text-muted-foreground"],
  ])("renders %s with the right tone", async (status, expectedClass) => {
    const wrapper = await mountSuspended(StatusBadge, { props: { status } })
    expect(wrapper.text()).toBe(status.replaceAll("_", " "))
    expect(wrapper.find("span").classes().join(" ")).toContain(expectedClass)
  })

  it("renders a dash when status is missing", async () => {
    const wrapper = await mountSuspended(StatusBadge, { props: { status: null } })
    expect(wrapper.text()).toBe("-")
  })
})
