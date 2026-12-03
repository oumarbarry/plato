<script setup lang="ts">
import { useForm } from "@tanstack/vue-form"
import { UserPlus } from "@lucide/vue"
import { toast } from "vue-sonner"
import { createUserSchema } from "~~/shared/schemas/user"
import type { Role } from "~~/shared/types/auth"
import { useSession } from "~/utils/auth-client"

// CRUD exemplar page: Pinia Colada query+mutations (useUsers), TanStack form
// in a Dialog validated by the SAME Zod schema the route parses, shadcn Table.
definePageMeta({ layout: "admin" })
useBreadcrumbs([{ label: "Dashboard", to: "/admin" }, { label: "Users" }])

const session = useSession()
const myId = computed(() => session.value?.data?.user?.id)

const { users, status, error, refetch, asyncStatus } = useUsers()
const { create } = useCreateUser()
const { updateRole } = useUpdateUserRole()
const { toggleActive } = useToggleUserActive()

const createOpen = ref(false)
const busyId = ref("")

const form = useForm({
  defaultValues: { name: "", email: "", password: "", role: "user" as Role },
  validators: { onChange: createUserSchema },
  onSubmit: async ({ value }) => {
    try {
      await create(value)
      toast.success(`User ${value.name} created`)
      createOpen.value = false
      form.reset()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create user")
    }
  },
})

async function onRoleChange(id: string, role: Role) {
  busyId.value = id
  try {
    await updateRole({ id, role })
    toast.success("Role updated")
  } catch (err) {
    toast.error(err instanceof Error ? err.message : "Failed to update role")
  } finally {
    busyId.value = ""
  }
}

async function onToggleActive(id: string) {
  busyId.value = id
  try {
    await toggleActive({ id })
  } catch (err) {
    toast.error(err instanceof Error ? err.message : "Failed to update user")
  } finally {
    busyId.value = ""
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value))
}
</script>

<template>
  <div>
    <PageHeader title="Users" description="Manage accounts, roles and access">
      <template #actions>
        <span v-if="asyncStatus === 'loading'" class="text-xs text-muted-foreground"
          >Refreshing…</span
        >
        <Button @click="createOpen = true"> <UserPlus class="mr-1 size-4" /> New user </Button>
      </template>
    </PageHeader>

    <Dialog v-model:open="createOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
          <DialogDescription>They can sign in immediately with this password.</DialogDescription>
        </DialogHeader>
        <form
          class="space-y-4"
          @submit="
            (e) => {
              e.preventDefault()
              form.handleSubmit()
            }
          "
        >
          <form.Field name="name">
            <template #default="{ field, state }">
              <div class="space-y-1.5">
                <Label :for="field.name">Name</Label>
                <Input
                  :id="field.name"
                  :model-value="field.state.value"
                  @update:model-value="(v) => field.handleChange(v as string)"
                  @blur="field.handleBlur"
                />
                <p
                  v-if="state.meta.isTouched && state.meta.errors.length"
                  class="text-sm text-destructive"
                >
                  {{
                    state.meta.errors
                      .map((er) => (typeof er === "string" ? er : er?.message))
                      .join(", ")
                  }}
                </p>
              </div>
            </template>
          </form.Field>

          <form.Field name="email">
            <template #default="{ field, state }">
              <div class="space-y-1.5">
                <Label :for="field.name">Email</Label>
                <Input
                  :id="field.name"
                  type="email"
                  :model-value="field.state.value"
                  @update:model-value="(v) => field.handleChange(v as string)"
                  @blur="field.handleBlur"
                />
                <p
                  v-if="state.meta.isTouched && state.meta.errors.length"
                  class="text-sm text-destructive"
                >
                  {{
                    state.meta.errors
                      .map((er) => (typeof er === "string" ? er : er?.message))
                      .join(", ")
                  }}
                </p>
              </div>
            </template>
          </form.Field>

          <form.Field name="password">
            <template #default="{ field, state }">
              <div class="space-y-1.5">
                <Label :for="field.name">Password</Label>
                <Input
                  :id="field.name"
                  type="password"
                  autocomplete="new-password"
                  :model-value="field.state.value"
                  @update:model-value="(v) => field.handleChange(v as string)"
                  @blur="field.handleBlur"
                />
                <p
                  v-if="state.meta.isTouched && state.meta.errors.length"
                  class="text-sm text-destructive"
                >
                  {{
                    state.meta.errors
                      .map((er) => (typeof er === "string" ? er : er?.message))
                      .join(", ")
                  }}
                </p>
              </div>
            </template>
          </form.Field>

          <form.Field name="role">
            <template #default="{ field }">
              <div class="space-y-1.5">
                <Label :for="field.name">Role</Label>
                <Select
                  :model-value="field.state.value"
                  @update:model-value="(v) => field.handleChange(v as Role)"
                >
                  <SelectTrigger :id="field.name" class="w-full">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </template>
          </form.Field>

          <DialogFooter>
            <form.Subscribe>
              <template #default="{ canSubmit, isSubmitting }">
                <Button type="submit" :disabled="!canSubmit" class="w-full">
                  {{ isSubmitting ? "Creating…" : "Create user" }}
                </Button>
              </template>
            </form.Subscribe>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>

    <LoadingState v-if="status === 'pending'" message="Loading users..." />
    <ErrorState v-else-if="status === 'error'" :message="error?.message" @retry="refetch" />
    <EmptyState
      v-else-if="!users?.length"
      title="No users yet"
      description="Create the first account or run `just seed`."
    />
    <div v-else class="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead class="text-right" />
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="user in users" :key="user.id">
            <TableCell class="font-medium">{{ user.name }}</TableCell>
            <TableCell>{{ user.email }}</TableCell>
            <TableCell>
              <Select
                :model-value="user.role"
                :disabled="busyId === user.id || user.id === myId"
                @update:model-value="(v) => onRoleChange(user.id, v as Role)"
              >
                <SelectTrigger class="h-8 w-28 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </TableCell>
            <TableCell>
              <StatusBadge :status="user.active ? 'active' : 'disabled'" />
            </TableCell>
            <TableCell class="text-muted-foreground">{{ formatDate(user.createdAt) }}</TableCell>
            <TableCell class="text-right">
              <Button
                variant="outline"
                size="sm"
                :disabled="busyId === user.id || user.id === myId"
                @click="onToggleActive(user.id)"
              >
                {{ user.active ? "Deactivate" : "Activate" }}
              </Button>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
