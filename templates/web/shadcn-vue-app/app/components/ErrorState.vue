<script setup lang="ts">
defineProps<{ message?: string }>()
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="rounded-lg border border-destructive/20 bg-destructive/5 p-6">
    <p class="text-sm font-medium text-destructive">
      {{ message || "Something went wrong" }}
    </p>
    <Button variant="outline" size="sm" class="mt-3" @click="emit('retry')">Retry</Button>
  </div>
</template>
