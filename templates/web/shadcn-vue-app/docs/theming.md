# Theming — one file, token roles only

The entire visual identity lives in **`app/assets/css/tailwind.css`** (Tailwind v4, CSS-first
config — there is no `tailwind.config.ts`). The template ships shadcn's neutral palette;
branding a project = replacing token **values** in `:root` / `.dark`, never touching
components.

## The rules

1. **Components use ROLES, never hexes.** `bg-primary`, `text-muted-foreground`,
   `border-destructive/20`… If a component needs a color that has no role, add a token
   first (define `--my-role` in `:root`/`.dark` + `--color-my-role: var(--my-role)` in
   `@theme inline`), then use `bg-my-role`.
2. **Both modes or nothing.** Every token changed in `:root` gets a `.dark` counterpart.
   Dark mode uses the bare `.dark` class (`colorMode.classSuffix: ""` — don't change it).
3. **Status colors are semantic**: `--success`, `--info`, `--warning`, `--destructive`
   (used by `StatusBadge`). Map the brand's palette onto them; don't invent per-feature
   colors.
4. **Charts read `--chart-1..5`**, sidebar reads `--sidebar-*` — a rebrand covers those
   too or they'll stay neutral.
5. **Radius** is one knob: `--radius` (the `--radius-sm..xl` scale derives from it).
6. **Font**: swap the family in `nuxt.config.ts` (`fonts.families`, served by @nuxt/fonts)
   AND in `--font-sans` here. No `@import url(...)` of Google Fonts in CSS.

## Method for a rebrand (what a project agent does)

1. Collect the brand hexes (or generate a palette per the design brief).
2. Rewrite `:root` and `.dark` values in `app/assets/css/tailwind.css` — keep every
   variable name identical.
3. Check contrast: `--primary-foreground` on `--primary` must hold AA (a light brand color
   usually wants ink/dark foreground, not white).
4. Run the app in both modes and eyeball popover/card/border/muted surfaces.

## What a full brand pass looks like

A full brand pass over these exact tokens typically has: exact brand hexes documented per
role, semantic money/info/waiting colors, a gradient sidebar rail via
`[data-sidebar="sidebar"]`, custom shadows, larger base font with `tabular-nums`. All of it
fits in the one tokens file without touching a single component.
