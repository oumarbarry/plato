import type { CreateUserInput } from "~~/shared/schemas/user"
import type { Role } from "~~/shared/types/auth"

// Server-state exemplar (docs/data-fetching.md): Pinia Colada composables are
// the only place that fetches /api/** — components call these, never $fetch.
// Keys are hierarchical arrays so invalidation cascades by prefix.
const KEYS = { users: ["users"] as const }

export const useUsers = defineQuery(() => {
  const query = useQuery({
    key: [...KEYS.users],
    query: () => $fetch("/api/admin/users"), // typed from the route handler
  })
  return { ...query, users: query.data }
})

export const useCreateUser = defineMutation(() => {
  const cache = useQueryCache()
  const { mutateAsync, ...rest } = useMutation({
    mutation: (input: CreateUserInput) =>
      $fetch("/api/admin/users", { method: "POST", body: input }),
    // onSettled runs on success AND error — the safe place to resync
    onSettled: () => cache.invalidateQueries({ key: [...KEYS.users] }),
  })
  return { ...rest, create: mutateAsync }
})

export const useUpdateUserRole = defineMutation(() => {
  const cache = useQueryCache()
  const { mutateAsync, ...rest } = useMutation({
    mutation: ({ id, role }: { id: string; role: Role }) =>
      $fetch(`/api/admin/users/${id}/role`, { method: "PATCH", body: { role } }),
    onSettled: () => cache.invalidateQueries({ key: [...KEYS.users] }),
  })
  return { ...rest, updateRole: mutateAsync }
})

export const useToggleUserActive = defineMutation(() => {
  const cache = useQueryCache()
  const { mutateAsync, ...rest } = useMutation({
    mutation: ({ id }: { id: string }) =>
      $fetch(`/api/admin/users/${id}/active`, { method: "PATCH" }),
    onSettled: () => cache.invalidateQueries({ key: [...KEYS.users] }),
  })
  return { ...rest, toggleActive: mutateAsync }
})
