<script setup lang="ts">
import type { NuxtError } from "#app"
import { en } from "@nuxt/ui/locale"

const props = defineProps<{
  error: NuxtError
}>()

const is404 = computed(() => props.error.status === 404)
const title = computed(() => (is404.value ? "Page not found" : "Something went wrong"))

useSeoMeta({
  title,
  description: computed(() =>
    is404.value
      ? "Sorry, this page does not exist."
      : "Sorry, something went wrong. Please try again in a moment.",
  ),
})

useHead({
  htmlAttrs: {
    lang: "en",
  },
})
</script>

<template>
  <UApp :locale="en">
    <UError :error="error" />
  </UApp>
</template>
