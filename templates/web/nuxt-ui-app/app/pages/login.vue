<script setup lang="ts">
import * as z from "zod"
import type { FormSubmitEvent } from "@nuxt/ui"
import { authClient } from "~/lib/auth-client"

definePageMeta({
  layout: "auth",
})

const route = useRoute()
const toast = useToast()

const redirect = computed(() => {
  const r = route.query.redirect
  return typeof r === "string" && r.startsWith("/") && !r.startsWith("//") ? r : "/"
})

const mode = ref<"signin" | "signup">("signin")
const loading = ref(false)

const schema = z.object({
  name: z.string().optional(),
  email: z.email("Invalid email"),
  password: z.string().min(8, "At least 8 characters"),
})
type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  name: "",
  email: "",
  password: "",
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  const { email, password, name } = event.data
  const { error } =
    mode.value === "signin"
      ? await authClient.signIn.email({ email, password })
      : await authClient.signUp.email({ email, password, name: name || email.split("@")[0]! })
  loading.value = false
  if (error) {
    toast.add({ title: "Sign-in failed", description: error.message, color: "error" })
    return
  }
  await navigateTo(redirect.value)
}

// Better Auth handles the POST + browser redirect to the provider. Only
// returns here on error. Uncomment along with the provider in
// server/utils/auth.ts socialProviders.
// async function signInWithGoogle() {
//   const { error } = await authClient.signIn.social({
//     provider: "google",
//     callbackURL: redirect.value,
//   })
//   if (error) toast.add({ title: "Sign-in failed", description: error.message, color: "error" })
// }
</script>

<template>
  <UCard class="w-full max-w-sm">
    <div class="mb-6 text-center">
      <h1 class="text-highlighted text-2xl font-bold tracking-tight">
        {{ mode === "signin" ? "Sign in" : "Create an account" }}
      </h1>
      <p v-if="route.query.disabled" class="text-error mt-2 text-sm">This account has been disabled.</p>
    </div>

    <UForm :schema="schema" :state="state" class="space-y-4" @submit="onSubmit">
      <UFormField v-if="mode === 'signup'" label="Name" name="name">
        <UInput v-model="state.name" class="w-full" autocomplete="name" />
      </UFormField>

      <UFormField label="Email" name="email">
        <UInput v-model="state.email" type="email" class="w-full" autocomplete="email" />
      </UFormField>

      <UFormField label="Password" name="password">
        <UInput
          v-model="state.password"
          type="password"
          class="w-full"
          :autocomplete="mode === 'signin' ? 'current-password' : 'new-password'"
        />
      </UFormField>

      <UButton
        type="submit"
        block
        :loading="loading"
        :label="mode === 'signin' ? 'Sign in' : 'Create account'"
      />
    </UForm>

    <p class="text-muted mt-4 text-center text-sm">
      {{ mode === "signin" ? "No account yet?" : "Already have an account?" }}
      <UButton
        variant="link"
        :padded="false"
        :label="mode === 'signin' ? 'Create an account' : 'Sign in'"
        @click="mode = mode === 'signin' ? 'signup' : 'signin'"
      />
    </p>
  </UCard>
</template>
