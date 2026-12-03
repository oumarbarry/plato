import 'package:app/api/session_controller.dart';
import 'package:app/app.dart';
import 'package:app/features/home/home_screen.dart';
import 'package:app/features/onboarding/onboarding_screens.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

class FakeTokenStore implements TokenStore {
  FakeTokenStore([this.token]);
  String? token;

  @override
  Future<String?> read() async => token;
  @override
  Future<void> write(String t) async => token = t;
  @override
  Future<void> clear() async => token = null;
}

Widget appWith(TokenStore store) => ProviderScope(
  overrides: [tokenStoreProvider.overrideWithValue(store)],
  child: const App(),
);

void main() {
  testWidgets('signed out: splash then welcome', (tester) async {
    await tester.pumpWidget(appWith(FakeTokenStore()));
    expect(find.byType(SplashScreen), findsOneWidget);
    await tester.pumpAndSettle();
    expect(find.byType(WelcomeScreen), findsOneWidget);
    expect(find.text('Welcome'), findsOneWidget);
    expect(find.text('Get started'), findsOneWidget);
  });

  testWidgets('token present: restore then home', (tester) async {
    await tester.pumpWidget(appWith(FakeTokenStore('t')));
    await tester.pumpAndSettle();
    expect(find.byType(HomeScreen), findsOneWidget);
    expect(find.text('Hello Dev'), findsOneWidget);
    expect(find.text('Sign out'), findsOneWidget);
  });
}
