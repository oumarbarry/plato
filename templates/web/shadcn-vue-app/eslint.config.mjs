// @ts-check
import withNuxt from "./.nuxt/eslint.config.mjs"
import vitest from "@vitest/eslint-plugin"

export default withNuxt(
  // agent skills are vendored content — never lint them
  { ignores: [".agents/**", ".claude/**"] },
  {
    // match oxfmt's output: it self-closes void elements (<input />)
    rules: {
      "vue/html-self-closing": [
        "warn",
        { html: { void: "always", normal: "always", component: "always" } },
      ],
    },
  },
  {
    // shadcn-vue vendored components — generated code, don't fight it
    files: ["app/components/ui/**"],
    rules: {
      "vue/require-default-prop": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    // Machine-enforce the Vitest test conventions (docs/testing.md · vitest.dev
    // /guide/learn/writing-tests-with-ai) so review doesn't have to.
    files: ["**/*.test.ts", "test/**"],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      // tests mock true boundaries with `any` by convention
      "@typescript-eslint/no-explicit-any": "off",
      // a committed it.only silently disables the rest of the file — block it
      "vitest/no-focused-tests": "error",
      // every test must assert something (catches the lazy no-expect "test")
      "vitest/expect-expect": "error",
      "vitest/no-identical-title": "error",
    },
  },
)
