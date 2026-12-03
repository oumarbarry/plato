<script setup lang="ts">
import { authClient } from "~/lib/auth-client"

const route = useRoute()
const { session } = useSession()
const { siteName } = useRuntimeConfig().public

const open = ref(false)
watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)

// Per-project: the admin nav. One entry per section under app/pages/admin/.
const navItems = [
  { label: "Dashboard", icon: "i-lucide-layout-dashboard", to: "/admin" },
  { label: "Users", icon: "i-lucide-users", to: "/admin/users" },
]

async function signOut() {
  await authClient.signOut()
  await navigateTo("/login")
}
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="admin"
      v-model:open="open"
      :min-size="15"
      collapsible
      resizable
      class="bg-elevated"
    >
      <template #header="{ collapsed }">
        <NuxtLink to="/admin" class="flex items-center gap-1.5">
          <span v-if="!collapsed" class="text-highlighted font-semibold tracking-tight">
            {{ siteName }}
            <span class="text-dimmed text-sm font-normal">Admin</span>
          </span>
        </NuxtLink>
        <div v-if="!collapsed" class="ms-auto flex items-center gap-1.5">
          <UDashboardSidebarCollapse />
        </div>
      </template>

      <template #default="{ collapsed }">
        <UButton
          v-bind="collapsed ? {} : { label: 'Back to site' }"
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="outline"
          block
          to="/"
          class="mb-2"
        />

        <UNavigationMenu :items="navItems" :collapsed="collapsed" orientation="vertical" />
      </template>

      <template #footer="{ collapsed }">
        <div class="flex w-full items-center gap-2">
          <UAvatar :alt="session?.user?.name" size="sm" />
          <span v-if="!collapsed" class="text-muted min-w-0 flex-1 truncate text-sm">
            {{ session?.user?.email }}
          </span>
          <UTooltip text="Sign out">
            <UButton
              icon="i-lucide-log-out"
              color="neutral"
              variant="ghost"
              size="sm"
              @click="signOut"
            />
          </UTooltip>
        </div>
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
