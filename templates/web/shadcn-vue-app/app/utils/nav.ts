import { LayoutGrid, Settings, Users } from "@lucide/vue"
import type { Component } from "vue"

export type NavItem = { label: string; icon: Component; to: string; adminOnly?: boolean }
export type NavSection = { label: string; items: NavItem[] }

// The admin sidebar nav. Per project: replace/extend sections here — the
// sidebar renders whatever this exports (labels become i18n keys if i18n lands).
export const adminNav: NavSection[] = [
  {
    label: "Main menu",
    items: [
      { label: "Dashboard", icon: LayoutGrid, to: "/admin" },
      { label: "Users", icon: Users, to: "/admin/users", adminOnly: true },
    ],
  },
  {
    label: "Other",
    items: [{ label: "Settings", icon: Settings, to: "/admin/settings" }],
  },
]

export function isNavItemActive(currentPath: string, to: string): boolean {
  if (to === "/admin") return currentPath === to
  return currentPath === to || currentPath.startsWith(to + "/")
}
