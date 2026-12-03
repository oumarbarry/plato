<script setup lang="ts">
import { useForm } from "@tanstack/vue-form"
import { toast } from "vue-sonner"
import { z } from "zod"
import { signIn } from "~/utils/auth-client"

// Form exemplar (docs/forms.md): TanStack Vue Form + Zod bound to raw
// shadcn-vue primitives. Auth schema stays inline — Better Auth owns the
// endpoint; client-side validation here is UX only.
definePageMeta({ layout: "auth" })

const appName = useRuntimeConfig().public.appName
const route = useRoute()

const schema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(8, "At least 8 characters"),
})

const form = useForm({
  defaultValues: { email: "", password: "" },
  validators: { onChange: schema },
  onSubmit: async ({ value }) => {
    const { error } = await signIn.email({ email: value.email, password: value.password })
    if (error) {
      toast.error(error.message ?? "Sign in failed")
      return
    }
    const redirect = route.query.redirect
    const target =
      typeof redirect === "string" && redirect.startsWith("/") && !redirect.startsWith("//")
        ? redirect
        : "/admin"
    await navigateTo(target)
  },
})
</script>

<template>
  <Card class="w-full max-w-sm">
    <CardHeader>
      <CardTitle>{{ appName }}</CardTitle>
      <CardDescription>Sign in to the console</CardDescription>
    </CardHeader>
    <CardContent>
      <form
        class="space-y-4"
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
                type="email"
                autocomplete="email"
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
                autocomplete="current-password"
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

        <form.Subscribe>
          <template #default="{ canSubmit, isSubmitting }">
            <Button type="submit" class="w-full" :disabled="!canSubmit">
              {{ isSubmitting ? "Signing in…" : "Sign in" }}
            </Button>
          </template>
        </form.Subscribe>
      </form>
    </CardContent>
  </Card>
</template>
