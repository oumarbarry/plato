<script setup lang="ts">
// Public-surface layout (landing, marketing, docs pages).
const appName = useRuntimeConfig().public.appName
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <header
      class="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div class="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4">
        <NuxtLink to="/" class="flex items-center gap-2 font-semibold">
          <span
            class="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground"
          >
            {{ appName.charAt(0) }}
          </span>
          {{ appName }}
        </NuxtLink>
        <nav class="flex items-center gap-1">
          <ThemeToggle />
          <Button variant="ghost" as-child>
            <NuxtLink to="/login">Sign in</NuxtLink>
          </Button>
          <Button as-child>
            <NuxtLink to="/admin">Console</NuxtLink>
          </Button>
        </nav>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t">
      <div
        class="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between"
      >
        <p>© {{ new Date().getFullYear() }} {{ appName }}</p>
        <p>Built with Nuxt · shadcn-vue</p>
      </div>
    </footer>
  </div>
</template>
