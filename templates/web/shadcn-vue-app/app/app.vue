<script setup lang="ts">
import "vue-sonner/style.css"
import { Toaster } from "@/components/ui/sonner"

useHead({ title: useRuntimeConfig().public.appName })
</script>
<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Toaster />
  </div>
</template>
