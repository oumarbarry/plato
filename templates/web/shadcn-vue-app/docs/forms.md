# Forms — TanStack Vue Form

All form handling uses **[TanStack Vue Form](https://tanstack.com/form/latest/docs/framework/vue/overview)**
(`@tanstack/vue-form`, v1) + **Zod** (v4). Headless, type-safe to the field name, Zod native
via Standard Schema (no adapter).

> **One form library.** `vee-validate` and shadcn-vue's vee-validate-based `ui/form`
> wrappers (`<FormField>`, `<FormItem>`, …) are banned. **Do not reintroduce them or run
> `shadcn-vue add form`.** Bind TanStack fields to the raw shadcn-vue primitives:
> `<Input>`, `<Label>`, `<Button>`, `<Checkbox>`, `<Select>`, …

Living exemplars in this repo:

- `app/pages/login.vue` — inline schema (Better Auth owns the endpoint; client validation is UX only)
- `app/pages/admin/users.vue` — **shared schema** (`shared/schemas/user.ts`) validated in
  the form AND parsed in the route (`server/api/admin/users/index.post.ts`)
- `app/pages/admin/settings.vue` — password change via `authClient.changePassword`

## The core pattern

`useForm({ defaultValues, validators, onSubmit })` returns a reactive `form` object used as
components: `<form.Field>` (one per input, scoped slot `{ field, state }`) and
`<form.Subscribe>` (read form-wide state without re-rendering the whole form).

```vue
<script setup lang="ts">
import { useForm } from "@tanstack/vue-form"
import { z } from "zod"

const schema = z.object({ email: z.email("Invalid email") })

const form = useForm({
  defaultValues: { email: "" },
  validators: { onChange: schema },
  onSubmit: async ({ value }) => {
    /* call the mutation / auth client */
  },
})
</script>

<template>
  <form
    @submit="
      (e) => {
        e.preventDefault()
        form.handleSubmit()
      }
    "
  >
    <form.Field name="email">
      <template #default="{ field, state }">
        <div class="space-y-1.5">
          <Label :for="field.name">Email</Label>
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
              state.meta.errors.map((er) => (typeof er === "string" ? er : er?.message)).join(", ")
            }}
          </p>
        </div>
      </template>
    </form.Field>

    <form.Subscribe>
      <template #default="{ canSubmit, isSubmitting }">
        <Button type="submit" :disabled="!canSubmit">{{ isSubmitting ? "…" : "Save" }}</Button>
      </template>
    </form.Subscribe>
  </form>
</template>
```

## Binding to shadcn-vue inputs

shadcn-vue inputs are `v-model` components. TanStack fields are controlled, so bind
explicitly rather than with `v-model`:

```
:model-value="field.state.value"
@update:model-value="(v) => field.handleChange(v as string)"
@blur="field.handleBlur"
```

- **The `as` cast is required.** `<Input>` emits `string | number` → cast to the field's
  type; `<Checkbox>` emits `boolean | "indeterminate"` → cast to `boolean`; `<Select>`
  values → cast to your union type. Without it `vue-tsc` fails.
- **`@blur="field.handleBlur"`** marks the field touched and fires `onBlur` validators.
- `<Label :for="field.name">` + `:id="field.name"` wires label/control for a11y.

## Validation

- **Form-level** (`validators: { onChange: schema }`) — one Zod object for the whole form.
  Default choice.
- **Field-level** — for a single field or async rules:

```vue
<form.Field
  name="email"
  :validators="{
    onChangeAsyncDebounceMs: 400,
    onChangeAsync: async ({ value }) => ((await emailTaken(value)) ? 'Already used' : undefined),
  }"
>
```

Error display:

- Zod errors surface as **issue objects** (`{ message, … }`) in `field.state.meta.errors` —
  render `er?.message`, never a bare `errors.join(", ")` (prints `[object Object]`).
- **Guard with `state.meta.isTouched`** so errors don't show before the user touches the field.

## Where schemas live

- **Domain forms**: put the Zod schema in **`shared/schemas/`** and import it in _both_ the
  form and the Nitro route. One schema, validated twice (client UX + server trust boundary).
  Secrets/DB access never go in `shared/` — schemas are fine.
- **Auth forms** (login, password): Better Auth owns the endpoint and server validation, so
  the schema stays inline in the page.

## When to extract a field wrapper

The label/input/error block repeats ~10 lines per field. That's accepted while forms are
few. Once a project has many forms and the repetition is real, extract ONE wrapper component
that takes a TanStack `field` and renders Label + slot + error. Build it when its shape is
known, not before.

## Gotchas

- **Don't destructure `form`** — you lose reactivity. Always `form.Field`, `form.Subscribe`,
  `form.handleSubmit`.
- **Components are auto-imported** (shadcn-nuxt) — no `import { Input }`. Only `useForm`,
  `z`, and util imports are needed.
- **SSR** — `useForm` is client-only reactive state; no plugin needed. Wrap in
  `<ClientOnly>` only if `defaultValues` come from async server data and you hit a
  hydration mismatch.
- With Zod `.transform()`, `onSubmit` gets the **input** type — call `schema.parse(value)`
  if you need the transformed output.
