<script setup lang="ts">
import { adminNav, isNavItemActive } from "~/utils/nav"
import { useSession } from "~/utils/auth-client"

const route = useRoute()
const session = useSession()
const isAdmin = computed(() => session.value?.data?.user?.role === "admin")
const appName = useRuntimeConfig().public.appName

const sections = computed(() =>
  adminNav
    .map((s) => ({ ...s, items: s.items.filter((i) => !i.adminOnly || isAdmin.value) }))
    .filter((s) => s.items.length),
)
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader>
      <div class="flex items-center gap-2 px-1.5 py-1">
        <div
          class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary font-bold text-sidebar-primary-foreground"
        >
          {{ appName.charAt(0) }}
        </div>
        <span
          class="text-base font-extrabold tracking-tight group-data-[collapsible=icon]:hidden"
          >{{ appName }}</span
        >
      </div>
    </SidebarHeader>

    <SidebarContent>
      <SidebarGroup v-for="section in sections" :key="section.label">
        <SidebarGroupLabel
          class="text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/60"
          >{{ section.label }}</SidebarGroupLabel
        >
        <SidebarMenu>
          <SidebarMenuItem v-for="item in section.items" :key="item.to">
            <SidebarMenuButton
              as-child
              :is-active="isNavItemActive(route.path, item.to)"
              :tooltip="item.label"
            >
              <NuxtLink
                :to="item.to"
                :aria-current="isNavItemActive(route.path, item.to) ? 'page' : undefined"
              >
                <component :is="item.icon" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter>
      <NavUser />
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>
