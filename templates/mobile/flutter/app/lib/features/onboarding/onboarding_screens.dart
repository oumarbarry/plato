import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../api/session_controller.dart';
import '../../core/theme.dart';

/// Shown until session restore has resolved (see the redirect in app.dart).
/// Put the brand logo here.
class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      backgroundColor: AppColors.ink,
      body: Center(
        child: Text('app', style: TextStyle(
          color: AppColors.onInk,
          fontSize: 32,
          fontWeight: FontWeight.w800,
          letterSpacing: -0.5,
        )),
      ),
    );
  }
}

/// First signed-out screen. Each project replaces the button with its real
/// auth flow (OTP, email, OAuth...) ending in session.signIn(token).
class WelcomeScreen extends ConsumerWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: AppSpacing.screenH,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Spacer(),
              const Text('Welcome', style: AppText.headline),
              const SizedBox(height: AppSpacing.md),
              const Text(
                'Starter template: replace this screen with the '
                "project's onboarding.",
                style: AppText.bodySm,
              ),
              const Spacer(),
              ElevatedButton(
                // TODO: wire up the project's real auth flow; in dev mode
                // (empty API_BASE_URL) this fake token is enough to get in.
                onPressed: () =>
                    ref.read(sessionProvider.notifier).signIn('dev-token'),
                child: const Text('Get started'),
              ),
              const SizedBox(height: AppSpacing.xxl),
            ],
          ),
        ),
      ),
    );
  }
}
