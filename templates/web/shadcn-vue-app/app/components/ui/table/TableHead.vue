<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "~/utils/cn"

const props = defineProps<{
  class?: HTMLAttributes["class"]
}>()
</script>

<template>
  <th
    data-slot="table-head"
    :class="
      cn(
        'bg-muted/60 text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap first:rounded-tl-[11px] last:rounded-tr-[11px] has-[[role=checkbox]]:pr-0 *:[[role=checkbox]]:translate-y-0.5',
        props.class,
      )
    "
  >
    <slot />
  </th>
</template>
