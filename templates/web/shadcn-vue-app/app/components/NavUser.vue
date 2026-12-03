<script setup lang="ts">
import { ChevronsUpDown, LogOut } from "@lucide/vue"
import { signOut, useSession } from "~/utils/auth-client"

const session = useSession()
const user = computed(() => session.value?.data?.user)

const initials = computed(() => {
  const name = user.value?.name ?? "?"
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
})

async function handleSignOut() {
  await signOut()
  await navigateTo("/login")
}
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton size="lg" class="data-[state=open]:bg-sidebar-accent">
            <Avatar class="size-8 rounded-lg">
              <AvatarImage v-if="user?.image" :src="user.image" :alt="user?.name ?? ''" />
              <AvatarFallback class="rounded-lg bg-muted font-semibold">{{
                initials
              }}</AvatarFallback>
            </Avatar>
            <div
              class="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden"
            >
              <span class="truncate font-semibold">{{ user?.name ?? "User" }}</span>
              <span class="truncate text-xs text-muted-foreground">{{ user?.email }}</span>
            </div>
            <ChevronsUpDown class="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent class="w-56" side="right" align="end">
          <DropdownMenuLabel class="font-normal">
            <p class="text-sm font-medium">{{ user?.name }}</p>
            <p class="text-xs text-muted-foreground">{{ user?.email }}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem @select="handleSignOut">
            <LogOut class="mr-2 size-4" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
