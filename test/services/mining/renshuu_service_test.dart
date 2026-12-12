import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mangayomi/services/mining/renshuu_coloring.dart';
import 'package:mangayomi/services/mining/renshuu_service.dart';

void main() {
  test(
    'downloads all studied vocabulary pages with mastery and alternate forms',
    () async {
      final pages = <int>[];
      final service = RenshuuService(
        token: 'example',
        client: MockClient((request) async {
          expect(request.url.path, '/v1/list/all/vocab');
          final page = int.parse(request.url.queryParameters['pg']!);
          pages.add(page);
          return http.Response.bytes(
            utf8.encode(
              jsonEncode({
                'contents': {
                  'pg': page,
                  'total_pg': 2,
                  'terms': [
                    if (page == 1)
                      {
                        'kanji_full': '食べる',
                        'hiragana_full': 'たべる',
                        'user_data': {'mastery_avg_perc': 90},
                        'aforms': [
                          {'term': '喰べる'},
                        ],
                      }
                    else
                      {
                        'kanji_full': '橋',
                        'hiragana_full': 'はし',
                        'user_data': {'mastery_avg_perc': 40},
                      },
                  ],
                },
              }),
            ),
            200,
          );
        }),
      );
      expect(await service.vocabulary(), {
        renshuuVocabularyKey('食べる', 'たべる'): 90,
        renshuuVocabularyKey('喰べる', 'たべる'): 90,
        renshuuVocabularyKey('橋', 'はし'): 40,
      });
      expect(pages, [1, 2]);
    },
  );

  test('a failed page does not return a partial vocabulary snapshot', () async {
    final service = RenshuuService(
      token: 'example',
      client: MockClient(
        (request) async => request.url.queryParameters['pg'] == '1'
            ? http.Response(
                '{"contents":{"pg":1,"total_pg":2,"terms":[]}}',
                200,
              )
            : http.Response('{}', 429),
      ),
    );
    await expectLater(service.vocabulary(), throwsA(isA<RenshuuException>()));
  });

  test(
    'matches inflected words by lemma without conflating homophones',
    () async {
      final ranges = await renshuuUnknownRanges(
        '🌅起きた。橋、箸。',
        vocabulary: {
          renshuuVocabularyKey('起きる', 'おきる'): 90,
          renshuuVocabularyKey('橋', 'はし'): 50,
        },
        threshold: 50,
        lookup: (text) async => switch (text) {
          '起きた' => [(surface: '起きた', spelling: '起きる', reading: 'おきる')],
          '橋' => [(surface: '橋', spelling: '橋', reading: 'はし')],
          '箸' => [(surface: '箸', spelling: '箸', reading: 'はし')],
          _ => [],
        },
      );
      expect((ranges.single.start, ranges.single.end), (8, 9));
      expect(ranges.single.isNew, isTrue);
    },
  );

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
