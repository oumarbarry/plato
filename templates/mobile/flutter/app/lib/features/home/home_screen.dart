import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../api/session_controller.dart';
import '../../core/theme.dart';

class HomeScreen extends ConsumerWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final me = ref.watch(sessionProvider).value;

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: AppSpacing.screenH,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: AppSpacing.xxl),
              Text('Hello ${me?.name ?? ''}', style: AppText.title),
              const SizedBox(height: AppSpacing.sm),
              const Text(
                'Project starting point: build here.',
                style: AppText.bodySm,
              ),
              const Spacer(),
              TextButton(
                onPressed: () =>
                    ref.read(sessionProvider.notifier).signOut(),
                child: const Text('Sign out'),
              ),
              const SizedBox(height: AppSpacing.xxl),
            ],
          ),
        ),
      ),
    );
  }
}
