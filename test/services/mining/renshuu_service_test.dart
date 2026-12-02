import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mangayomi/services/mining/renshuu_service.dart';

void main() {
  test('uses one search and one write and preserves homophones', () async {
    final requests = <http.Request>[];
    final service = RenshuuService(
      token: 'example',
      client: MockClient((request) async {
        requests.add(request);
        expect(request.headers['Authorization'], 'Bearer example');
        expect(request.url.host, 'api.renshuu.org');
        if (request.method == 'PUT') return http.Response('{}', 409);
        return http.Response.bytes(
          utf8.encode(
            jsonEncode({
              'words': [
                {
                  'id': 1,
                  'kanji_full': '橋',
                  'hiragana_full': 'はし',
                  'def': ['bridge'],
                },
                {
                  'id': 2,
                  'kanji_full': '箸',
                  'hiragana_full': 'はし',
                  'def': ['chopsticks'],
                },
                {'id': 3, 'kanji_full': '橋本', 'hiragana_full': 'はしもと'},
              ],
            }),
          ),
          200,
        );
      }),
    );
    final words = renshuuWordMatches(await service.search('はし'), 'はし', 'はし');
    expect(words.map((word) => word.id), [1, 2]);
    expect(words.first.definition, 'bridge');
    expect(
      await service.addWord(
        words.first,
        const RenshuuDestination(
          RenshuuDestinationType.schedule,
          9,
          'Vocabulary',
        ),
      ),
      RenshuuAddResult.alreadyPresent,
    );
    expect(requests.map((request) => request.url.path), [
      '/v1/word/search',
      '/v1/word/1',
    ]);
    expect(requests.last.url.queryParameters, {'sched_id': '9'});
  });

  test('shows a missing destination when the write returns 404', () async {
    final service = RenshuuService(
      token: 'example',
      client: MockClient((request) async {
        expect(request.url.queryParameters, {'list_id': '12'});
        return http.Response('{}', 404);
      }),
    );
    await expectLater(
      service.addWord(
        const RenshuuWord(1, '橋', 'はし', 'bridge'),
        const RenshuuDestination(RenshuuDestinationType.list, 12, 'Vocabulary'),
      ),
      throwsA(
        isA<RenshuuException>().having(
          (error) => error.message,
          'message',
          contains('destination is missing'),
        ),
      ),
    );
  });
}
