import { provideSSRWidth } from "@vueuse/core"

// Deterministic viewport width during SSR so responsive components
// (e.g. the sidebar's mobile detection) render without hydration mismatch.
export default defineNuxtPlugin((nuxtApp) => {
  provideSSRWidth(1024, nuxtApp.vueApp)
})
