<script setup lang="ts">
import { LayoutDashboard, Paintbrush, ShieldCheck } from "@lucide/vue"

// Public landing page — classic SSR. Replace the copy/sections per project;
// this page only proves the public surface and the design tokens.
const appName = useRuntimeConfig().public.appName

useSeoMeta({
  title: `${appName} — Nuxt 4 + shadcn-vue starter`,
  description:
    "Production-ready starter: Nuxt 4, shadcn-vue, Tailwind v4, Better Auth, Drizzle, Pinia Colada.",
})

const features = [
  {
    icon: LayoutDashboard,
    title: "Admin + landing, one app",
    description:
      "Public pages in classic SSR, the auth-gated admin as a client SPA — split by routeRules, not by repo.",
  },
  {
    icon: ShieldCheck,
    title: "Auth ready",
    description:
      "Better Auth with email/password, roles and user management wired end to end — seed an admin and sign in.",
  },
  {
    icon: Paintbrush,
    title: "Design system",
    description:
      "shadcn-vue components on Tailwind v4 tokens. Rebrand the whole app by editing one CSS file.",
  },
]
</script>

<template>
  <div>
    <section class="mx-auto w-full max-w-6xl px-4 py-24 text-center sm:py-32">
      <Badge variant="secondary" class="mb-4">Starter template</Badge>
      <h1 class="mx-auto max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">
        Ship the next app, not the next setup
      </h1>
      <p class="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
        Nuxt 4 · shadcn-vue · Tailwind v4 · Better Auth · Drizzle · Pinia Colada. Everything wired,
        tested and conventioned — start at the feature, not the plumbing.
      </p>
      <div class="mt-8 flex items-center justify-center gap-3">
        <Button size="lg" as-child>
          <NuxtLink to="/admin">Open the console</NuxtLink>
        </Button>
        <Button size="lg" variant="outline" as-child>
          <NuxtLink to="/login">Sign in</NuxtLink>
        </Button>
      </div>
    </section>

    <section class="border-t bg-muted/40">
      <div class="mx-auto grid w-full max-w-6xl gap-4 px-4 py-16 sm:grid-cols-3">
        <Card v-for="f in features" :key="f.title">
          <CardHeader>
            <component :is="f.icon" class="mb-2 size-6 text-primary" />
            <CardTitle class="text-base">{{ f.title }}</CardTitle>
          </CardHeader>
          <CardContent class="text-sm text-muted-foreground">
            {{ f.description }}
          </CardContent>
        </Card>
      </div>
    </section>
  </div>
</template>
