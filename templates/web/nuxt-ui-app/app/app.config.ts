export default defineAppConfig({
  ui: {
    // Per-project branding lives here: pick the Nuxt UI color names for the
    // product (see .agents/skills/nuxt-ui + app/assets/css/main.css tokens).
    colors: {
      primary: "blue",
      neutral: "slate",
    },
    button: {
      slots: {
        base: "font-medium transition-all duration-200 active:scale-[0.98]",
      },
    },
  },
})
