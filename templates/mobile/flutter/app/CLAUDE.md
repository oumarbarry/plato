# app (Flutter starter template)

This folder is a TEMPLATE. If you are working on a copy that is meant to become
a new project, run the customization checklist below first.
Also read the README: it defines the architecture and conventions.

## Customization checklist (new project from the template)

Do this first, before any feature. `<name>` = project name in lowercase.

1. **Dart identity**: `name: <name>` in `pubspec.yaml`, then replace every
   `package:app/` import with `package:<name>/` (lib/ and test/).
2. **Bundle id / applicationId**: `com.example.app` → `<your.org>.<name>`.
   Most reliable: delete `ios/` and `android/` then
   `flutter create --org com.example --project-name <name> --platforms ios,android .`
   (replace `com.example` with your org)
   Otherwise, by hand in:
   - `android/app/build.gradle.kts` (namespace + applicationId)
   - `android/app/src/main/kotlin/com/example/app/MainActivity.kt` (package + folder path)
   - `ios/Runner.xcodeproj/project.pbxproj` (PRODUCT_BUNDLE_IDENTIFIER, x3 configs)
3. **Display name**: `android:label` in
   `android/app/src/main/AndroidManifest.xml`, `CFBundleDisplayName` in
   `ios/Runner/Info.plist`, `title:` in `lib/app.dart`.
4. **Brand**: palette + type in `lib/core/theme.dart` (the only brand file),
   splash placeholder text in
   `lib/features/onboarding/onboarding_screens.dart`. Native icon + splash:
   add `flutter_launcher_icons` / `flutter_native_splash`.
5. **API**: the project's endpoints in `lib/api/api_client.dart`, an auth flow
   that ends with `session.signIn(token)`. Without `API_BASE_URL`
   (dart-define), the app runs in dev mode with a fake session.
6. **Docs**: rewrite this CLAUDE.md and the README for the project (delete
   this checklist), update `description:` in the pubspec.
7. Verify: `flutter analyze && flutter test`, then `flutter run`.

## Hard rules (apply to the template and derived projects)

- State: Riverpod (`AsyncNotifier`). Navigation: go_router, auth gate in the
  `redirect` of `lib/app.dart`.
- API: one typed method per endpoint in `lib/api/api_client.dart`;
  branch errors on `ApiException.code`, never on the message.
  Sensitive writes → `Idempotency-Key: uuidV4()`.
- Design: zero hardcoded `Color(0x…)` / `TextStyle` in screens, only the
  tokens from `lib/core/theme.dart`. Rebranding = editing that single file.
- Features: one `lib/features/<feature>/` folder per feature
  (screens + controller). Hand-written `fromJson` models, no codegen.
- iOS = Swift Package Manager, never a Podfile. Prefer SPM-capable plugins;
  avoid adding a dependency when a few lines will do.
- Before any commit: `flutter analyze && flutter test`.
