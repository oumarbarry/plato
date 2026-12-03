import 'package:app/api/session_controller.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

class FakeTokenStore implements TokenStore {
  String? token;

  @override
  Future<String?> read() async => token;
  @override
  Future<void> write(String t) async => token = t;
  @override
  Future<void> clear() async => token = null;
}

// These tests run in "dev mode" (empty API_BASE_URL): the session is fake,
// no network calls. What is checked is the token/state plumbing.
void main() {
  late FakeTokenStore store;
  late ProviderContainer container;

  setUp(() {
    store = FakeTokenStore();
    container = ProviderContainer(
      overrides: [tokenStoreProvider.overrideWithValue(store)],
    );
    addTearDown(container.dispose);
  });

  test('no token: signed out', () async {
    expect(await container.read(sessionProvider.future), isNull);
  });

  test('token present: session restored', () async {
    store.token = 't';
    expect(await container.read(sessionProvider.future), isNotNull);
  });

  test('signIn persists the token and opens the session', () async {
    await container.read(sessionProvider.future);
    await container.read(sessionProvider.notifier).signIn('tok');
    expect(store.token, 'tok');
    expect(container.read(sessionProvider).value, isNotNull);
  });

  test('signOut wipes the token and closes the session', () async {
    store.token = 't';
    await container.read(sessionProvider.future);
    await container.read(sessionProvider.notifier).signOut();
    expect(store.token, isNull);
    expect(container.read(sessionProvider).value, isNull);
  });
}
