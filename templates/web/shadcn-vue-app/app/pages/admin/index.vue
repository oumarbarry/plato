<script setup lang="ts">
import { ShieldCheck, UserCheck, UserPlus, Users } from "@lucide/vue"
import { VisArea, VisAxis, VisLine, VisXYContainer } from "@unovis/vue"

// Dashboard exemplar: stat cards + chart + recent rows, all derived from ONE
// Pinia Colada query (shared cache with /admin/users — no duplicate fetch).
definePageMeta({ layout: "admin" })
useBreadcrumbs([{ label: "Dashboard" }])

const { users, status, error, refetch } = useUsers()

const stats = computed(() => {
  const all = users.value ?? []
  const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
  return [
    { label: "Total users", icon: Users, value: all.length },
    { label: "Active", icon: UserCheck, value: all.filter((u) => u.active).length },
    { label: "Admins", icon: ShieldCheck, value: all.filter((u) => u.role === "admin").length },
    {
      label: "New (30 days)",
      icon: UserPlus,
      value: all.filter((u) => new Date(u.createdAt).getTime() > monthAgo).length,
    },
  ]
})

// Sign-ups per month over the last 6 months (real data from the same query).
type MonthPoint = { month: string; count: number }
const signupsByMonth = computed<MonthPoint[]>(() => {
  const points: MonthPoint[] = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
    points.push({
      month: d.toLocaleDateString("en", { month: "short" }),
      count: (users.value ?? []).filter((u) => {
        const t = new Date(u.createdAt).getTime()
        return t >= d.getTime() && t < next.getTime()
      }).length,
    })
  }
  return points
})

const recentUsers = computed(() => (users.value ?? []).slice(-5).reverse())
</script>

<template>
  <div>
    <PageHeader title="Dashboard" description="What's happening in your app" />

    <LoadingState v-if="status === 'pending'" message="Loading dashboard..." />
    <ErrorState v-else-if="status === 'error'" :message="error?.message" @retry="refetch" />

    <div v-else class="space-y-6">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card v-for="stat in stats" :key="stat.label">
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardDescription class="text-xs font-semibold uppercase tracking-wide">
              {{ stat.label }}
            </CardDescription>
            <component :is="stat.icon" class="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p class="text-3xl font-semibold tabular-nums">{{ stat.value }}</p>
          </CardContent>
        </Card>
      </div>

      <div class="grid gap-4 lg:grid-cols-5">
        <Card class="lg:col-span-3">
          <CardHeader>
            <CardTitle class="text-base">Sign-ups</CardTitle>
            <CardDescription>New users per month, last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              :config="{ count: { label: 'Sign-ups', color: 'var(--chart-1)' } }"
              class="h-64 w-full"
            >
              <VisXYContainer :data="signupsByMonth" :margin="{ top: 8, right: 8 }">
                <VisArea
                  :x="(_d: MonthPoint, i: number) => i"
                  :y="(d: MonthPoint) => d.count"
                  color="var(--color-count)"
                  :opacity="0.15"
                />
                <VisLine
                  :x="(_d: MonthPoint, i: number) => i"
                  :y="(d: MonthPoint) => d.count"
                  color="var(--color-count)"
                  :line-width="2"
                />
                <VisAxis
                  type="x"
                  :num-ticks="signupsByMonth.length"
                  :tick-format="(i: number) => signupsByMonth[i]?.month ?? ''"
                />
                <VisAxis type="y" :num-ticks="4" />
              </VisXYContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card class="lg:col-span-2">
          <CardHeader>
            <CardTitle class="text-base">Recent users</CardTitle>
            <CardDescription>Latest sign-ups</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              v-if="!recentUsers.length"
              title="No users yet"
              description="Seed an admin with `just seed`."
            />
            <ul v-else class="space-y-3">
              <li v-for="u in recentUsers" :key="u.id" class="flex items-center gap-3">
                <Avatar class="size-8">
                  <AvatarFallback class="text-xs">{{
                    u.name.slice(0, 2).toUpperCase()
                  }}</AvatarFallback>
                </Avatar>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium">{{ u.name }}</p>
                  <p class="truncate text-xs text-muted-foreground">{{ u.email }}</p>
                </div>
                <StatusBadge :status="u.active ? 'active' : 'disabled'" />
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
