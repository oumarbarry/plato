<script setup lang="ts">
import { Moon, Sun } from "@lucide/vue"

const colorMode = useColorMode()

function toggle() {
  colorMode.preference = colorMode.value === "dark" ? "light" : "dark"
}
</script>

<template>
  <Button variant="ghost" size="icon" aria-label="Toggle theme" @click="toggle">
    <!-- ClientOnly: the resolved mode is unknown during SSR (system preference) -->
    <ClientOnly>
      <Moon v-if="colorMode.value === 'dark'" class="size-4" />
      <Sun v-else class="size-4" />
      <template #fallback>
        <Sun class="size-4" />
      </template>
    </ClientOnly>
  </Button>
</template>
