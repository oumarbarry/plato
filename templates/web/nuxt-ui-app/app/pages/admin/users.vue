<script setup lang="ts">
// Canonical admin data page: server route gated by requireAdmin + UTable.
// Copy this pattern for every admin section.
definePageMeta({
  layout: "admin",
})

const { data: users, status } = await useFetch("/api/admin/users", {
  key: "admin-users",
})

const columns = [
  { accessorKey: "name", header: "Name" },
  { accessorKey: "email", header: "Email" },
  { accessorKey: "role", header: "Role" },
  { accessorKey: "createdAt", header: "Signed up" },
]
</script>

<template>
  <UDashboardPanel id="admin-users">
    <template #header>
      <UDashboardNavbar title="Users">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UTable :data="users ?? []" :columns="columns" :loading="status === 'pending'" />
    </template>
  </UDashboardPanel>
</template>
