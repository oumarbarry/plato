import 'package:app/api/api_client.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('mapApiError', () {
    test('full envelope: code + message from data', () {
      final e = mapApiError(400, {
        'statusMessage': 'Bad Request',
        'data': {'code': 'PIN_INVALID', 'message': 'Incorrect PIN'},
      });
      expect(e.status, 400);
      expect(e.code, 'PIN_INVALID');
      expect(e.message, 'Incorrect PIN');
    });

    test('statusMessage alone: used as code and message', () {
      final e = mapApiError(401, {'statusMessage': 'unauthorized'});
      expect(e.code, 'unauthorized');
      expect(e.message, 'unauthorized');
    });

    test('non-map body: UNKNOWN', () {
      final e = mapApiError(500, '<html>oops</html>');
      expect(e.status, 500);
      expect(e.code, 'UNKNOWN');
      expect(e.message, 'Unexpected error');
    });

    test('null status: 0', () {
      expect(mapApiError(null, null).status, 0);
    });
  });

  test('networkError message', () {
    expect(networkError.message, 'Unable to connect. Check your network.');
  });

  group('uuidV4', () {
    test('RFC-4122 v4 format', () {
      final id = uuidV4();
      expect(
        RegExp(
          r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
        ).hasMatch(id),
        isTrue,
        reason: id,
      );
    });

    test('unique', () {
      expect(uuidV4(), isNot(uuidV4()));
    });
  });
}
