<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { reactiveOmit } from "@vueuse/core"
import { Primitive } from "reka-ui"
import { cn } from "~/utils/cn"

const props = withDefaults(defineProps<{ class?: HTMLAttributes["class"]; as?: string }>(), {
  as: "a",
})
const delegatedProps = reactiveOmit(props, "class")
</script>

<template>
  <Primitive
    data-slot="breadcrumb-link"
    v-bind="delegatedProps"
    :class="cn('hover:text-foreground transition-colors', props.class)"
  >
    <slot />
  </Primitive>
</template>
