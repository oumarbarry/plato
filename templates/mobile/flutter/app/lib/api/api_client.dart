import 'dart:math';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'models.dart';

/// Base URL, injected per environment:
///   flutter run --dart-define=API_BASE_URL=https://api.myproject.com
/// Empty by default: the app runs in "dev mode" without a backend (see
/// SessionController), handy for starting the UI before the API.
const kApiBaseUrl = String.fromEnvironment('API_BASE_URL');

/// Typed domain error. Branch on [code] (machine code from the backend error
/// envelope), never on the text of [message]. status 0 = transport.
class ApiException implements Exception {
  const ApiException(this.status, this.code, this.message);
  final int status;
  final String code;
  final String message;

  @override
  String toString() => 'ApiException($status $code: $message)';
}

/// Maps the backend error envelope
/// `{ statusMessage, data: { code, message, issues } }` to [ApiException].
/// Adapt if the project's backend uses a different envelope.
ApiException mapApiError(int? status, dynamic body) {
  if (body is Map) {
    final data = body['data'];
    final code =
        ((data is Map ? data['code'] : null) ??
                body['statusMessage'] ??
                'UNKNOWN')
            .toString();
    final message =
        ((data is Map ? data['message'] : null) ??
                body['statusMessage'] ??
                'Unexpected error')
            .toString();
    return ApiException(status ?? 0, code, message);
  }
  return ApiException(status ?? 0, 'UNKNOWN', 'Unexpected error');
}

const networkError = ApiException(
  0,
  'NETWORK',
  'Unable to connect. Check your network.',
);

/// RFC-4122 v4 id for the Idempotency-Key header on writes.
/// 10 lines beat a uuid dependency.
String uuidV4() {
  final r = Random.secure();
  final b = List<int>.generate(16, (_) => r.nextInt(256));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  final h = b.map((x) => x.toRadixString(16).padLeft(2, '0')).join();
  return '${h.substring(0, 8)}-${h.substring(8, 12)}-${h.substring(12, 16)}-'
      '${h.substring(16, 20)}-${h.substring(20)}';
}

/// The app's single API client. One typed method per endpoint, no repository
/// on top: Riverpod controllers call Api directly.
class Api {
  Api(this._dio) {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (o, h) {
          if (token != null) o.headers['authorization'] = 'Bearer $token';
          h.next(o);
        },
      ),
    );
  }

  final Dio _dio;

  /// Session bearer token, owned by SessionController.
  String? token;

  /// Fired when a call returns the `unauthorized` code (session revoked or
  /// expired). SessionController hooks it to a local wipe.
  void Function()? onUnauthorized;

  static Dio buildDio() => Dio(
    BaseOptions(
      baseUrl: kApiBaseUrl,
      contentType: 'application/json',
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 20),
    ),
  );

  Future<T> _call<T>(
    Future<Response<dynamic>> Function() run,
    T Function(dynamic data) parse,
  ) async {
    try {
      final res = await run();
      return parse(res.data);
    } on DioException catch (e) {
      final ex = e.response != null
          ? mapApiError(e.response!.statusCode, e.response!.data)
          : networkError;
      if (ex.code == 'unauthorized') onUnauthorized?.call();
      throw ex;
    }
  }

  // ── Endpoints ──────────────────────────────────────────────────────────────
  // Add the project's endpoints here, one typed method each, following the
  // pattern _call(() => _dio.get(...), (d) => Model.fromJson(d)).

  Future<Me> me() => _call(
    () => _dio.get('/api/v1/me'),
    (d) => Me.fromJson(d as Map<String, dynamic>),
  );

  Future<void> signOut() =>
      _call(() => _dio.post('/api/auth/sign-out'), (_) {});
}

final apiProvider = Provider<Api>((_) => Api(Api.buildDio()));
