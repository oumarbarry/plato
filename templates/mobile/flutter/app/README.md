# app: Flutter starter template

Starting template for Flutter mobile apps. Placeholder org: `com.example`.

## Starting a new project

1. Copy this folder under the project's name.
2. Rename: `name:` in `pubspec.yaml`, `title` in `lib/app.dart`, the bundle id
   / applicationId (`com.example.app`) in `ios/` and `android/` (or recreate
   the platforms: `flutter create --org com.example .`, with your own org).
3. Brand: the whole design system lives in `lib/core/theme.dart` (colors,
   type, spacing, radii, shadows, buttons). Screens only consume these
   tokens, so rebranding = editing that single file.
   Icon + splash: `flutter_launcher_icons` and `flutter_native_splash`.
4. Wire up the API: `--dart-define=API_BASE_URL=…`, typed endpoints in
   `lib/api/api_client.dart`, the project's auth flow ending with
   `session.signIn(token)`.

Without `API_BASE_URL`, the app runs in **dev mode**: fake session, no
network. The UI gets built before the backend.

## Architecture

```
lib/
  main.dart                 # bootstrap (orientation, status bar, ProviderScope)
  app.dart                  # GoRouter + auth gate (redirect) + MaterialApp.router
  core/theme.dart           # design system as tokens: THE brand file
  api/
    api_client.dart         # Dio + typed ApiException + uuidV4 (idempotency)
    models.dart             # API models (hand-written fromJson, no codegen)
    session_controller.dart # TokenStore (secure storage) + SessionController
  features/<feature>/       # one folder per feature: screens + controller
test/                       # one test per non-trivial logic file
```

Conventions:

- **State**: Riverpod (`AsyncNotifier` + providers). No `setState` for shared
  state.
- **Navigation**: go_router, auth gate centralized in the `redirect` of
  `app.dart`, explicit transitions via the `slide()` helper.
- **API**: one typed method per endpoint on the `Api` class, errors mapped to
  `ApiException`. Branch on `e.code`, never on the message.
  Sensitive writes → `Idempotency-Key: uuidV4()` header.
- **401 errors**: `Api.onUnauthorized` → local wipe → the redirect sends the
  user back to `/welcome`. Nothing else to do in screens.
- **Design**: never a hardcoded `Color(0x…)` or `TextStyle` in a screen;
  everything goes through `AppColors` / `AppText` / `AppSpacing` / `AppRadius` /
  `AppButtons`.

## Build

- **Flutter** 3.44+ (Dart 3.12+).
- **iOS/macOS: Swift Package Manager only, no CocoaPods.**
  No `Podfile` here and we don't want one: prefer SPM-capable plugins. SPM is
  a machine-wide flag (`flutter config --enable-swift-package-manager`);
  enable it in CI too.

```sh
flutter run                                            # dev mode, no backend
flutter run --dart-define=API_BASE_URL=https://api…    # wired up
flutter test && flutter analyze                        # before any commit
```

## Agent tooling

- Agent skills: a library of Flutter/Dart/design skills (architecture, tests,
  layouts, riverpod, navigation, theming...), installed per project. See
  "Agent skills" below for the list and install commands.
- `.mcp.json` (dart MCP, XcodeBuildMCP, better-auth).
- On the first design work, `impeccable` will generate the project's own
  `PRODUCT.md` / `DESIGN.md` / `.impeccable/design.json` (deliberately absent
  from the template).

## Agent skills

This template was built with the agent skills below. They are not redistributed
here (each one has its own upstream and license): install the ones you want.
Commands use the [skills](https://github.com/vercel-labs/skills) CLI, which installs
into `.agents/skills/` (and links them for Claude Code). Run them from the project root.

| Source | Skills | Install |
| ------ | ------ | ------- |
| [android/skills](https://github.com/android/skills) | `android-cli` | `npx skills add android/skills --skill android-cli` |
| [anthropics/skills](https://github.com/anthropics/skills) | `canvas-design`, `frontend-design` | `npx skills add anthropics/skills --skill canvas-design --skill frontend-design` |
| [arvindrk/extract-design-system](https://github.com/arvindrk/extract-design-system) | `extract-design-system` | `npx skills add arvindrk/extract-design-system --skill extract-design-system` |
| [dart-lang/skills](https://github.com/dart-lang/skills) | `dart-add-unit-test`, `dart-collect-coverage`, `dart-fix-runtime-errors`, `dart-generate-test-mocks`, `dart-migrate-to-checks-package`, `dart-resolve-package-conflicts`, `dart-run-static-analysis`, `dart-use-pattern-matching` | `npx skills add dart-lang/skills --skill dart-add-unit-test --skill dart-collect-coverage --skill dart-fix-runtime-errors --skill dart-generate-test-mocks --skill dart-migrate-to-checks-package --skill dart-resolve-package-conflicts --skill dart-run-static-analysis --skill dart-use-pattern-matching` |
| [dhruvanbhalara/skills](https://github.com/dhruvanbhalara/skills) | `flutter-dio` | `npx skills add dhruvanbhalara/skills --skill flutter-dio` |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | `animation-vocabulary`, `emil-design-eng`, `review-animations` | `npx skills add emilkowalski/skills --skill animation-vocabulary --skill emil-design-eng --skill review-animations` |
| [EvanBacon/serve-sim](https://github.com/EvanBacon/serve-sim) | `serve-sim` | `npx skills add EvanBacon/serve-sim --skill serve-sim` |
| [flutter/agent-plugins](https://github.com/flutter/agent-plugins) | `flutter-add-integration-test`, `flutter-add-widget-preview`, `flutter-add-widget-test`, `flutter-animating-apps`, `flutter-apply-architecture-best-practices`, `flutter-architecting-apps`, `flutter-build-responsive-layout`, `flutter-building-forms`, `flutter-building-layouts`, `flutter-building-plugins`, `flutter-caching-data`, `flutter-embedding-native-views`, `flutter-fix-layout-issues`, `flutter-handling-concurrency`, `flutter-implement-json-serialization`, `flutter-implementing-navigation-and-routing`, `flutter-improving-accessibility`, `flutter-interoperating-with-native-apis`, `flutter-localizing-apps`, `flutter-reducing-app-size`, `flutter-setup-declarative-routing`, `flutter-setup-localization`, `flutter-testing-apps`, `flutter-theming-apps`, `flutter-use-http-package`, `flutter-working-with-databases` | `npx skills add flutter/agent-plugins --skill flutter-add-integration-test --skill flutter-add-widget-preview --skill flutter-add-widget-test --skill flutter-animating-apps --skill flutter-apply-architecture-best-practices --skill flutter-architecting-apps --skill flutter-build-responsive-layout --skill flutter-building-forms --skill flutter-building-layouts --skill flutter-building-plugins --skill flutter-caching-data --skill flutter-embedding-native-views --skill flutter-fix-layout-issues --skill flutter-handling-concurrency --skill flutter-implement-json-serialization --skill flutter-implementing-navigation-and-routing --skill flutter-improving-accessibility --skill flutter-interoperating-with-native-apis --skill flutter-localizing-apps --skill flutter-reducing-app-size --skill flutter-setup-declarative-routing --skill flutter-setup-localization --skill flutter-testing-apps --skill flutter-theming-apps --skill flutter-use-http-package --skill flutter-working-with-databases` |
| [hamen/material-3-skill](https://github.com/hamen/material-3-skill) | `material-3` | `npx skills add hamen/material-3-skill --skill material-3` |
| [Jeffallan/claude-skills](https://github.com/Jeffallan/claude-skills) | `flutter-expert` | `npx skills add Jeffallan/claude-skills --skill flutter-expert` |
| [juparave/dotfiles](https://github.com/juparave/dotfiles) | `flutter-riverpod-expert` | `npx skills add juparave/dotfiles --skill flutter-riverpod-expert` |
| [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `design-taste-frontend`, `high-end-visual-design` | `npx skills add Leonxlnx/taste-skill --skill design-taste-frontend --skill high-end-visual-design` |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `ui-ux-pro-max` | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max` |
| [sleekdotdesign/agent-skills](https://github.com/sleekdotdesign/agent-skills) | `sleek-design-mobile-apps` | `npx skills add sleekdotdesign/agent-skills --skill sleek-design-mobile-apps` |
