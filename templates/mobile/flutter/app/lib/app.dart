import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import 'api/session_controller.dart';
import 'core/theme.dart';
import 'features/home/home_screen.dart';
import 'features/onboarding/onboarding_screens.dart';

// Explicit, controlled slide for every route, so we never depend on the
// per-platform quirks of PageTransitionsTheme. The incoming page slides in
// from the right edge (easeOutCubic ~300ms) over the page below.
// fromLeft: true reverses the direction (a screen that "lives" to the left of
// its parent).
// One helper, one curve. Tweak per route only if a screen needs it.
CustomTransitionPage<void> slide(
  GoRouterState state,
  Widget child, {
  bool fromLeft = false,
}) {
  final dx = fromLeft ? -1.0 : 1.0;
  return CustomTransitionPage<void>(
    key: state.pageKey,
    child: child,
    transitionDuration: const Duration(milliseconds: 300),
    reverseTransitionDuration: const Duration(milliseconds: 240),
    transitionsBuilder: (context, animation, secondaryAnimation, child) {
      return SlideTransition(
        position: Tween<Offset>(
          begin: Offset(dx, 0),
          end: Offset.zero,
        ).animate(CurvedAnimation(
          parent: animation,
          curve: Curves.easeOutCubic,
          reverseCurve: Curves.easeInCubic,
        )),
        child: child,
      );
    },
  );
}

/// Auth gate. Signed out: onboarding; otherwise the app. The splash stays
/// up until session restore has resolved. Add the project's mandatory steps
/// here (PIN, KYC...).
String? _redirect(Ref ref, GoRouterState state) {
  final session = ref.read(sessionProvider);
  final loc = state.matchedLocation;
  const onb = {'/splash', '/welcome'};

  if (session.isLoading) return loc == '/splash' ? null : '/splash';
  if (session.value == null) return loc == '/welcome' ? null : '/welcome';
  return onb.contains(loc) ? '/' : null;
}

final routerProvider = Provider<GoRouter>((ref) {
  final refresh = ValueNotifier(0);
  ref.onDispose(refresh.dispose);
  // Any session change (restore resolved, sign-in, sign-out) re-evaluates
  // the redirect for the current location.
  ref.listen(sessionProvider, (previous, next) => refresh.value++);

  return GoRouter(
    initialLocation: '/splash',
    refreshListenable: refresh,
    redirect: (context, state) => _redirect(ref, state),
    routes: [
      // Splash is the initial route: nothing to animate on entry.
      GoRoute(path: '/splash', builder: (context, state) => const SplashScreen()),
      GoRoute(
        path: '/welcome',
        pageBuilder: (context, state) => slide(state, const WelcomeScreen()),
      ),
      GoRoute(
        path: '/',
        pageBuilder: (context, state) => slide(state, const HomeScreen()),
      ),
    ],
  );
});

class App extends ConsumerWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp.router(
      title: 'app',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      routerConfig: ref.watch(routerProvider),
    );
  }
}
