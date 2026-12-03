<script setup lang="ts">
// Landing page placeholder — replace per project.
const { siteName, siteDescription } = useRuntimeConfig().public
</script>

<template>
  <div>
    <UPageHero
      :title="siteName"
      :description="siteDescription"
      :links="[
        { label: 'Get started', to: '/login', trailingIcon: 'i-lucide-arrow-right', size: 'xl' },
        {
          label: 'Learn more',
          to: '#features',
          color: 'neutral',
          variant: 'subtle',
          size: 'xl',
        },
      ]"
    />

    <UPageSection
      id="features"
      title="Everything you need to start"
      description="Nuxt 4, Nuxt UI v4, Better Auth, Drizzle: wired up and ready."
      :features="[
        {
          icon: 'i-lucide-zap',
          title: 'Ready to use',
          description: 'Auth, database, admin and landing in a single app.',
        },
        {
          icon: 'i-lucide-shield-check',
          title: 'Secure',
          description: 'Better Auth sessions, routes protected on client and server.',
        },
        {
          icon: 'i-lucide-palette',
          title: 'Customizable',
          description: 'Branding centralized in app.config.ts and main.css.',
        },
      ]"
    />
  </div>
</template>
