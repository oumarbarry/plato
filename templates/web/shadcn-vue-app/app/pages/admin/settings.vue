<script setup lang="ts">
import { useForm } from "@tanstack/vue-form"
import { toast } from "vue-sonner"
import { z } from "zod"
import { authClient, useSession } from "~/utils/auth-client"

definePageMeta({ layout: "admin" })
useBreadcrumbs([{ label: "Dashboard", to: "/admin" }, { label: "Settings" }])

const session = useSession()
const user = computed(() => session.value?.data?.user)

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "At least 8 characters"),
})

const form = useForm({
  defaultValues: { currentPassword: "", newPassword: "" },
  validators: { onChange: passwordSchema },
  onSubmit: async ({ value }) => {
    const { error } = await authClient.changePassword({
      currentPassword: value.currentPassword,
      newPassword: value.newPassword,
      revokeOtherSessions: true,
    })
    if (error) {
      toast.error(error.message ?? "Failed to change password")
      return
    }
    toast.success("Password updated")
    form.reset()
  },
})
</script>

<template>
  <div>
    <PageHeader title="Settings" description="Your account" />

    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle class="text-base">Profile</CardTitle>
          <CardDescription>Session information</CardDescription>
        </CardHeader>
        <CardContent class="space-y-3 text-sm">
          <div class="flex justify-between gap-4">
            <span class="text-muted-foreground">Name</span>
            <span class="font-medium">{{ user?.name }}</span>
          </div>
          <Separator />
          <div class="flex justify-between gap-4">
            <span class="text-muted-foreground">Email</span>
            <span class="font-medium">{{ user?.email }}</span>
          </div>
          <Separator />
          <div class="flex justify-between gap-4">
            <span class="text-muted-foreground">Role</span>
            <StatusBadge :status="user?.role ?? '-'" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="text-base">Change password</CardTitle>
          <CardDescription>Other sessions are signed out on change</CardDescription>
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
            <form.Field name="currentPassword">
              <template #default="{ field, state }">
                <div class="space-y-1.5">
                  <Label :for="field.name">Current password</Label>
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

            <form.Field name="newPassword">
              <template #default="{ field, state }">
                <div class="space-y-1.5">
                  <Label :for="field.name">New password</Label>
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

            <form.Subscribe>
              <template #default="{ canSubmit, isSubmitting }">
                <Button type="submit" :disabled="!canSubmit">
                  {{ isSubmitting ? "Saving…" : "Update password" }}
                </Button>
              </template>
            </form.Subscribe>
          </form>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
