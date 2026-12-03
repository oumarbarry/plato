import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'api_client.dart';
import 'models.dart';

/// A 3-method facade over secure storage so tests can fake it in
/// memory.
abstract class TokenStore {
  Future<String?> read();
  Future<void> write(String token);
  Future<void> clear();
}

class SecureTokenStore implements TokenStore {
  static const _key = 'session_token';
  final _storage = const FlutterSecureStorage();

  @override
  Future<String?> read() => _storage.read(key: _key);
  @override
  Future<void> write(String token) => _storage.write(key: _key, value: token);
  @override
  Future<void> clear() => _storage.delete(key: _key);
}

final tokenStoreProvider = Provider<TokenStore>((_) => SecureTokenStore());

/// Fake session when no backend is configured (empty API_BASE_URL).
const _devMe = Me(id: 'dev', name: 'Dev');

/// Session = the signed-in account's /me; null = signed out.
/// The router redirect (app.dart) watches this provider for the auth gate.
class SessionController extends AsyncNotifier<Me?> {
  @override
  Future<Me?> build() async {
    final api = ref.read(apiProvider);
    // Session revoked/expired anywhere: local wipe; the router redirect then
    // sends the user back to /welcome.
    api.onUnauthorized = _forceSignedOut;

    final token = await ref.read(tokenStoreProvider).read();
    if (token == null) return null;
    api.token = token;
    // No backend configured: fake session, the UI is built without
    // an API. Goes away as soon as API_BASE_URL is set.
    if (kApiBaseUrl.isEmpty) return _devMe;
    try {
      return await api.me();
    } on ApiException catch (e) {
      if (e.code == 'unauthorized') {
        api.token = null;
        await ref.read(tokenStoreProvider).clear();
      }
      // Non-401 (offline): signed-out UI now, token kept so the next launch
      // retries.
      return null;
    }
  }

  /// Call at the end of the project's auth flow (OTP, email, OAuth...)
  /// with the session token obtained.
  Future<void> signIn(String token) async {
    final api = ref.read(apiProvider);
    api.token = token;
    await ref.read(tokenStoreProvider).write(token);
    state = AsyncData(kApiBaseUrl.isEmpty ? _devMe : await api.me());
  }

  Future<void> refreshMe() async {
    state = AsyncData(await ref.read(apiProvider).me());
  }

  Future<void> signOut() async {
    if (kApiBaseUrl.isNotEmpty) {
      try {
        await ref.read(apiProvider).signOut();
      } on ApiException {
        // best effort: the local wipe is what matters
      }
    }
    await _forceSignedOut();
  }

  Future<void> _forceSignedOut() async {
    ref.read(apiProvider).token = null;
    await ref.read(tokenStoreProvider).clear();
    state = const AsyncData(null);
  }
}

final sessionProvider =
    AsyncNotifierProvider<SessionController, Me?>(SessionController.new);
