<script setup lang="ts">
// Public site layout (landing, pricing, docs…). The admin app has its own
// layout (admin.vue) — pages under /admin set it via definePageMeta.
const { siteName } = useRuntimeConfig().public

const links = [
  { label: "Home", to: "/" },
  // Per-project: add the public nav here (features, pricing, contact…)
]
</script>

<template>
  <div>
    <UHeader :title="siteName">
      <UNavigationMenu :items="links" />

      <template #right>
        <UColorModeButton />
        <UButton label="Sign in" color="neutral" variant="outline" to="/login" />
      </template>

      <template #body>
        <UNavigationMenu :items="links" orientation="vertical" class="-mx-2.5" />
      </template>
    </UHeader>

    <UMain>
      <slot />
    </UMain>

    <UFooter>
      <p class="text-muted text-sm">© {{ new Date().getFullYear() }} {{ siteName }}</p>
    </UFooter>
  </div>
</template>
