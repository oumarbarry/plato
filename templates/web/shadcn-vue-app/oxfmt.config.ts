import { defineConfig } from "oxfmt"

export default defineConfig({
  semi: false,
  // agent skills are vendored content — never format them
  ignorePatterns: [".agents/**", ".claude/**"],
})
