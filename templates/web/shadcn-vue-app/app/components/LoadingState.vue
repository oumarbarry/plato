<script setup lang="ts">
defineProps<{ message?: string }>()
</script>

<template>
  <div
    class="flex min-h-48 items-center justify-center rounded-lg border bg-card p-8 text-sm text-muted-foreground"
  >
    {{ message || "Loading..." }}
  </div>
</template>
