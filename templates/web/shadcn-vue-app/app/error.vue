<script setup lang="ts">
import type { NuxtError } from "#app"

const props = defineProps<{
  error: NuxtError
}>()

const is404 = computed(() => props.error.status === 404)
const title = computed(() => (is404.value ? "Page not found" : "Something went wrong"))

useHead({ title: computed(() => `${props.error.status} — ${title.value}`) })
</script>

<template>
  <div class="flex h-screen items-center justify-center bg-background text-foreground">
    <div class="w-full max-w-sm rounded-lg border bg-card p-6 text-center shadow-sm">
      <p class="text-5xl font-semibold tabular-nums">{{ error.status }}</p>
      <h1 class="mt-3 text-lg font-medium">{{ title }}</h1>
      <p class="mt-1 text-sm text-muted-foreground">
        {{
          is404
            ? "This page does not exist."
            : error.message || "An unexpected error occurred. Try again in a moment."
        }}
      </p>
      <button
        class="mt-6 h-10 w-full rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
        @click="clearError({ redirect: '/' })"
      >
        Back home
      </button>
    </div>
  </div>
</template>
