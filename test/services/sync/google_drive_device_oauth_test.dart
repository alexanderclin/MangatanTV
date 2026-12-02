import 'dart:async';
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mangayomi/services/sync/google_drive_oauth.dart';

void main() {
  const deviceConfig = ChimahonGoogleDeviceOAuthConfig(
    clientId: 'example-device-client',
    clientSecret: 'example-device-secret',
  );

  http.Response deviceCode() => http.Response(
    jsonEncode({
      'device_code': 'opaque-device-value',
      'user_code': 'ABCD-EFGH',
      'verification_url': 'https://www.google.com/device',
      'expires_in': 120,
      'interval': 5,
    }),
    200,
  );

  Map<String, String> fields(http.Request request) =>
      Uri.splitQueryString(request.body);

  test(
    'polls pending sign-in with backoff and refreshes with the device client',
    () async {
      var clock = DateTime.utc(2026);
      final waits = <int>[];
      var polls = 0;
      final oauth = GoogleDriveOAuthClient(
        deviceConfig: deviceConfig,
        clock: () => clock,
        wait: (delay) async {
          waits.add(delay.inSeconds);
          clock = clock.add(delay);
        },
        client: MockClient((request) async {
          final body = fields(request);
          expect(body['client_id'], deviceConfig.clientId);
          if (request.url.path == '/device/code') {
            expect(
              body['scope'],
              contains(ChimahonGoogleOAuthConfig.driveAppDataScope),
            );
            return deviceCode();
          }
          expect(body['client_secret'], deviceConfig.clientSecret);
          if (body['grant_type'] == 'refresh_token') {
            expect(body['refresh_token'], 'new-refresh-token');
            return http.Response('{"access_token":"refreshed"}', 200);
          }
          expect(body['device_code'], 'opaque-device-value');
          polls++;
          if (polls == 1)
            return http.Response('{"error":"authorization_pending"}', 428);
          if (polls == 2) return http.Response('{"error":"slow_down"}', 403);
          return http.Response(
            '{"access_token":"access","refresh_token":"new-refresh-token"}',
            200,
          );
        }),
      );
      final tokens = await oauth.signIn(
        onDeviceAuthorization: (authorization) {
          expect(authorization.userCode, 'ABCD-EFGH');
          expect(authorization.verificationUri.host, 'www.google.com');
        },
      );
      expect(waits, [5, 5, 10]);
      expect(tokens.accessToken, 'access');
      expect(
        (await oauth.refresh(tokens.refreshToken)).accessToken,
        'refreshed',
      );
    },
  );

  test('cancelling the dialog prevents further polling', () async {
    final cancellation = Completer<void>();
    final oauth = GoogleDriveOAuthClient(
      deviceConfig: deviceConfig,
      wait: (_) => Completer<void>().future,
      client: MockClient((request) async {
        expect(request.url.path, '/device/code');
        return deviceCode();
      }),
    );
    await expectLater(
      oauth.signIn(
        onDeviceAuthorization: (_) => cancellation.complete(),
        cancellation: cancellation.future,
      ),
      throwsA(
        isA<GoogleDriveOAuthException>().having(
          (error) => error.code,
          'code',
          'cancelled',
        ),
      ),
    );
  });
}
