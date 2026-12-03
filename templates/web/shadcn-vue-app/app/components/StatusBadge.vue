<script setup lang="ts">
// Generic status → semantic-color badge. Extend the maps per project
// (they key on your domain's status strings).
const props = defineProps<{
  status?: string | null
}>()

const label = computed(() => (props.status || "-").replaceAll("_", " "))
const className = computed(() => {
  switch (props.status) {
    case "active":
    case "completed":
    case "success":
    case "ok":
      return "border-success/20 bg-success/10 text-success"
    case "pending":
    case "processing":
    case "waiting":
      return "border-warning/20 bg-warning/10 text-warning"
    case "failed":
    case "error":
      return "border-destructive/20 bg-destructive/10 text-destructive"
    default:
      return "border-border bg-muted text-muted-foreground"
  }
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize',
      className,
    ]"
  >
    {{ label }}
  </span>
</template>
