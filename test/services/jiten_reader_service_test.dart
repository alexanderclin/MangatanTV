import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mangayomi/services/mining/jiten_reader_service.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('opt-in mode keeps the Jiten key on the native API bridge', () async {
    FlutterSecureStorage.setMockInitialValues({});
    final settings = JitenReaderSettings.instance;
    final requests = <http.Request>[];

    await http.runWithClient(
      () async {
        await settings.initialize();
        expect(settings.enabled, isFalse);
        await settings.connect('test-key');
        expect(settings.connected, isTrue);
        expect(
          requests.single.url.toString(),
          'https://api.jiten.moe/api/reader/ping',
        );
        expect(
          (await settings.handleReaderRequest({
            'method': 'POST',
            'path': '/api/reader/parse',
          }))['status'],
          401,
        );

        await settings.setEnabled(true);
        expect(settings.enabledFor(JitenSurface.manga), isFalse);
        await settings.setEnabled(true, surface: JitenSurface.manga);
        expect(settings.enabledFor(JitenSurface.manga), isTrue);
        expect(settings.enabledFor(JitenSurface.anime), isFalse);
        for (final path in [
          'https://example.com/api/reader/parse',
          '/api/reader/parse?redirect=https://example.com',
          '/api/user/delete-account',
        ]) {
          expect(
            (await settings.handleReaderRequest({
              'method': 'POST',
              'path': path,
            }))['status'],
            400,
          );
        }
        expect(requests, hasLength(1));

        final answer = await settings.handleReaderRequest({
          'method': 'POST',
          'path': '/api/reader/parse',
          'body': jsonEncode({
            'text': ['猫'],
          }),
        });
        expect(answer['status'], 200);
        expect(answer.toString(), isNot(contains('test-key')));
        expect(requests.last.headers['authorization'], 'ApiKey test-key');
        expect(requests.last.followRedirects, isFalse);
        expect(jsonDecode(requests.last.body), {
          'text': ['猫'],
        });

        final words = await settings.parse(JitenSurface.manga, ['🤍猫を見た']);
        expect(words.single.map((word) => (word.start, word.end, word.isNew)), [
          (2, 3, true),
          (4, 6, false),
        ]);
        final count = requests.length;
        await settings.parse(JitenSurface.manga, ['🤍猫を見た']);
        expect(await settings.parse(JitenSurface.anime, ['猫']), [
          <JitenWord>[],
        ]);
        expect(requests, hasLength(count));

        final revision = settings.vocabularyRevision.value;
        await settings.handleReaderRequest({
          'method': 'POST',
          'path': '/api/srs/review',
          'body': '{}',
        }, surface: JitenSurface.manga);
        expect(settings.vocabularyRevision.value, revision + 1);
        await settings.parse(JitenSurface.manga, ['🤍猫を見た']);
        expect(requests, hasLength(count + 2));

        final entries = await settings.search(JitenSurface.manga, ' 生物 ');
        expect(requests.last.method, 'GET');
        expect(requests.last.url.queryParameters, {
          'query': '生物',
          'limit': '25',
        });
        expect(entries.map((entry) => (entry.wordId, entry.readingIndex)), [
          (11, 0),
          (12, 2),
          (10, 0),
        ]);
        expect(entries.first.reading, 'せいぶつ');
        expect(entries.first.meanings.map((sense) => sense.glosses), [
          ['organism'],
          ['biology'],
        ]);
        expect(entries[1].toReaderCard()['readingIndex'], 2);
        await expectLater(
          settings.search(JitenSurface.anime, '生物'),
          throwsA(isA<JitenReaderException>()),
        );
        final romaji = await settings.parseSelection(
          JitenSurface.manga,
          'okita',
        );
        expect(romaji.single.surface, 'おきた');
        expect(romaji.single.range, isNull);
        expect(romaji.single.conjugations, ['past']);
        expect(romaji.single.entry.spelling, '起きる');
        expect(romaji.single.entry.reading, 'おきる');
        expect(romaji.single.entry.toReaderCard()['readingIndex'], 1);
        expect(romaji.single.entry.meanings.single.glosses, ['to wake up']);
        final japanese = await settings.parseSelection(
          JitenSurface.manga,
          '。おきた',
        );
        expect(japanese.single.range, (start: 1, end: 4));

        await settings.disconnect();
        expect(settings.enabled, isFalse);
        expect(settings.connected, isFalse);
      },
      () => MockClient((request) async {
        requests.add(request);
        if (request.url.path == '/api/vocabulary/parse-normalised') {
          expect(request.method, 'GET');
          final punctuation = request.url.queryParameters['text'] == '。おきた';
          return http.Response(
            jsonEncode({
              'normalisedText': punctuation ? '。おきた' : 'おきた',
              'words': [
                if (punctuation)
                  {'wordId': 0, 'readingIndex': 0, 'originalText': '。'},
                {
                  'wordId': 1223640,
                  'readingIndex': 1,
                  'originalText': 'おきた',
                  'conjugations': ['past', '(unstressed infinitive)'],
                },
              ],
            }),
            200,
            headers: {'content-type': 'application/json; charset=utf-8'},
          );
        }
        if (request.url.path == '/api/vocabulary/1223640/1/info') {
          return http.Response(
            jsonEncode({
              'wordId': 1223640,
              'mainReading': {'readingIndex': 1, 'text': 'おきる'},
              'alternativeReadings': [
                {'readingType': 0, 'text': '起きる'},
              ],
              'definitions': [
                {
                  'meanings': ['to wake up'],
                  'pos': ['v1'],
                },
              ],
            }),
            200,
            headers: {'content-type': 'application/json; charset=utf-8'},
          );
        }
        if (request.url.path == '/api/vocabulary/search') {
          return http.Response(
            jsonEncode({
              'results': [
                {'wordId': 10, 'readingIndex': 0, 'text': '生き物'},
                {
                  'wordId': 11,
                  'readingIndex': 0,
                  'text': '生物',
                  'rubyText': '生[せい]物[ぶつ]',
                  'senses': [
                    {
                      'meanings': ['organism'],
                    },
                    {
                      'meanings': ['biology'],
                    },
                  ],
                },
              ],
              'dictionaryResults': [
                {'wordId': 11, 'readingIndex': 0, 'text': '生物'},
                {'wordId': 12, 'readingIndex': 2, 'text': '生物'},
              ],
            }),
            200,
            headers: {'content-type': 'application/json; charset=utf-8'},
          );
        }
        if (request.url.path == '/api/reader/parse' &&
            request.body.contains('🤍')) {
          return http.Response(
            jsonEncode({
              'tokens': [
                [
                  {'start': 2, 'end': 3, 'wordId': 1, 'readingIndex': 0},
                  {'start': 4, 'end': 6, 'wordId': 2, 'readingIndex': 0},
                  {'start': 99, 'end': 100, 'wordId': 1, 'readingIndex': 0},
                ],
              ],
              'vocabulary': [
                {
                  'wordId': 1,
                  'readingIndex': 0,
                  'knownState': [0],
                },
                {
                  'wordId': 2,
                  'readingIndex': 0,
                  'knownState': [1],
                },
              ],
            }),
            200,
            headers: {'content-type': 'application/json; charset=utf-8'},
          );
        }
        return http.Response('{}', 200);
      }),
    );
  });

  test('detects text that Jiten can parse', () {
    expect(hasJitenText('The cat returns.'), isFalse);
    expect(hasJitenText('猫が帰ってきた。'), isTrue);
    expect(hasJitenText('風'), isTrue);
  });
}
