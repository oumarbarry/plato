# Data fetching — Pinia Colada

Server state goes through **[Pinia Colada](https://pinia-colada.esm.dev/)** (`@pinia/colada`,
v1) — a headless, TanStack-Query-style data layer built on Pinia, wired via
`@pinia/colada-nuxt`. `useQuery`, `useMutation`, `useQueryCache`, `defineQuery`,
`defineMutation` are **auto-imported**.

Living exemplar in this repo: `app/composables/useUsers.ts` consumed by
`app/pages/admin/users.vue` and `app/pages/admin/index.vue` (two pages, one cache).

## Three kinds of state — don't mix them

| State                                      | Tool                                      | Example                            |
| ------------------------------------------ | ----------------------------------------- | ---------------------------------- |
| **Server state** (anything from `/api/**`) | **Pinia Colada** `useQuery`/`useMutation` | user list, dashboard stats         |
| **Client UI state** (not from the server)  | a plain **Pinia store** (`defineStore`)   | sidebar open, filters, wizard step |
| **Auth session**                           | **Better Auth** `useSession`              | current user, role                 |

Never fetch `/api/**` data into a plain Pinia store by hand — that reinvents Colada's cache,
dedup, SSR hydration, and invalidation. Colada _is_ the server-state store.

## Reads — `useQuery`

```ts
// app/composables/useThings.ts — organize queries as defineQuery composables
export const useThings = defineQuery(() => {
  const query = useQuery({
    key: ["things"],
    query: () => $fetch("/api/things"), // typed from the route handler automatically
  })
  return { ...query, things: query.data }
})
```

### `status` vs `asyncStatus` — two independent axes

- **`status`** = what the cache holds: `"pending"` (no data yet) · `"success"` · `"error"`.
- **`asyncStatus`** = is a fetch running _right now_: `"idle"` · `"loading"`.

A background refetch shows `status: "success"` (old data still on screen) **and**
`asyncStatus: "loading"`. Use `status` for the empty/error/first-load branch, `asyncStatus`
for a subtle "refreshing" indicator.

### Parameterized / dependent queries — key must be a function

```ts
const route = useRoute()
const { data } = useQuery({
  key: () => ["things", route.params.id as string], // reactive → switches cache entry + refetches
  query: () => $fetch(`/api/things/${route.params.id}`),
  enabled: computed(() => !!route.params.id),
})
```

> **Gotcha:** a reactive key must be a **function** `() => [...]`. A bare array
> `["x", id.value]` is snapshotted once and never updates. `enabled` likewise wants a
> `Ref`/`computed`, not a plain bool.

## Caching policy

The server never caches API responses by default (`nuxt.config.ts`: `/api/** →
cache-control: no-store`). Colada's cache is a **client-side UX layer** (instant render,
dedup) — not your source of truth:

- **Defaults fit:** `staleTime: 5000`, `gcTime: 5min`, refetch on mount/focus/reconnect.
  Don't override globally.
- **The real freshness guarantee is invalidation, not `staleTime`.** After any write,
  invalidate the affected queries.
- A view that must always be current sets `staleTime: 0` on that one query.

## Writes — `useMutation` + invalidate

```ts
export const useCreateThing = defineMutation(() => {
  const cache = useQueryCache()
  const { mutateAsync, ...rest } = useMutation({
    mutation: (input: CreateThingInput) => $fetch("/api/things", { method: "POST", body: input }),
    // onSettled runs on success AND error — the safe place to resync
    onSettled: () => cache.invalidateQueries({ key: ["things"] }),
  })
  return { ...rest, create: mutateAsync }
})
```

- **Invalidate by prefix.** `{ key: ["things"] }` marks the list **and** every
  `["things", id, …]` entry stale. `{ exact: true }` hits one entry only.
- **`mutate(vars)`** is fire-and-forget (errors land in `error`); **`mutateAsync(vars)`**
  returns a promise you `await`/try-catch (e.g. to keep a dialog open on failure).
- Optimistic updates only for cosmetic fields: `onMutate` snapshot → `setQueryData` → roll
  back in `onError` → `invalidateQueries` in `onSettled`. When correctness matters, wait for
  the server.

## Where it lives & key conventions

- **Query/mutation composables** → `app/composables/` as `defineQuery`/`defineMutation`
  (globally-shared singletons). Components call them; they never inline `$fetch` for cached
  server data.
- **Query keys** are arrays, hierarchical by prefix so invalidation cascades: `["things"]` ·
  `["things", id]` · `["things", id, "children"]`. Collocate reused keys in a
  `const KEYS = {...}`.
- **DTO / input types** belong in `shared/` so the route, the form, and the query share one
  type. Prefer auto-typed `$fetch` where you don't need a named type.

## Auth, SSR, errors

- The Better Auth session cookie rides same-origin `$fetch('/api/**')` automatically. A
  401/403 surfaces as a `FetchError` in `error`; the global middleware handles redirects.
- `/admin/**` is `ssr: false`, so Colada queries there run client-side on mount. On public
  SSR pages, `useQuery` prefetches server-side and hydrates automatically — no `await`, no
  `<ClientOnly>`.
- **Errors** are `FetchError` from `ofetch`: `error.statusCode` and `error.data` (the parsed
  Nitro error body).

## `useQuery` vs `useFetch`/`useAsyncData`

Default to **Pinia Colada** for server state. Reach for Nuxt's `useFetch`/`useAsyncData`
only for a one-off SSR page load with no caching/mutation/sharing needs. **Don't migrate**
Better Auth's `useSession(useFetch)` in the middleware — that's its cookie-forwarding path.

## v0 → v1 gotchas

- Global options nest under `queryOptions` / `mutationOptions`.
- The query function option is **`query:`** (not `fn:`); keys/fns are **`key`/`query`**.
- Initial load = `status === "pending"`; background fetch = `asyncStatus === "loading"`.
- `refresh()` respects `staleTime`; `refetch()` always fetches. Retry is an opt-in plugin.
- Don't destructure reactivity away — keep refs.
