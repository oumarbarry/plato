<script setup lang="ts">
definePageMeta({
  layout: "admin",
})

// Placeholder stats — per project, feed these from real server routes
// (pattern: /api/admin/users.get.ts + requireAdmin).
const stats = [
  { title: "Users", icon: "i-lucide-users", value: "-" },
  { title: "Revenue", icon: "i-lucide-circle-dollar-sign", value: "-" },
  { title: "Activity", icon: "i-lucide-activity", value: "-" },
]
</script>

<template>
  <UDashboardPanel id="admin-home">
    <template #header>
      <UDashboardNavbar title="Dashboard">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UPageGrid class="lg:grid-cols-3">
        <UPageCard
          v-for="stat in stats"
          :key="stat.title"
          :icon="stat.icon"
          :title="stat.title"
          variant="subtle"
        >
          <span class="text-highlighted text-2xl font-semibold">{{ stat.value }}</span>
        </UPageCard>
      </UPageGrid>
    </template>
  </UDashboardPanel>
</template>
