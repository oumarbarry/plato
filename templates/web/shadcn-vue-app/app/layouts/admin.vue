<script setup lang="ts">
// Admin-surface layout: collapsible sidebar + breadcrumb header.
// Pages set their trail via useBreadcrumbs([...]).
const crumbs = useBreadcrumbs()
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset>
      <header class="flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4" />
        <Breadcrumb v-if="crumbs.length">
          <BreadcrumbList>
            <template v-for="(crumb, i) in crumbs" :key="i">
              <BreadcrumbItem :class="i < crumbs.length - 1 ? 'hidden md:block' : ''">
                <BreadcrumbLink v-if="crumb.to && i < crumbs.length - 1" as-child>
                  <NuxtLink :to="crumb.to">{{ crumb.label }}</NuxtLink>
                </BreadcrumbLink>
                <BreadcrumbPage v-else>{{ crumb.label }}</BreadcrumbPage>
              </BreadcrumbItem>
              <BreadcrumbSeparator v-if="i < crumbs.length - 1" class="hidden md:block" />
            </template>
          </BreadcrumbList>
        </Breadcrumb>
        <div class="ml-auto">
          <ThemeToggle />
        </div>
      </header>
      <main class="flex-1 p-4 md:p-6">
        <slot />
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>
