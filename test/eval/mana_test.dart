import 'dart:convert';
import 'dart:ffi';
import 'dart:io';

import 'package:archive/archive.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:mangayomi/eval/mana/catalog.dart';
import 'package:mangayomi/eval/mana/crypto.dart';
import 'package:mangayomi/eval/mana/filters.dart';
import 'package:mangayomi/eval/mana/service.dart';
import 'package:mangayomi/eval/model/filter.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/models/source.dart';

const _fixture = r'''
class Target {
  info = { id: "fixture" };
  http = new HttpClient().setBaseURL("https://fixture.example");

  async getSectionsForPage() {
    return [{ id: "popular" }, { id: "latest", items: this.highlights() }];
  }
  async resolvePageSection(link, id) { return { items: this.highlights() }; }
  highlights() {
    return [{ id: "series/a+b", title: "Fixture", cover: "/cover.jpg" }];
  }
  async search(request) {
    await ObjectStore.set("last-page", request.page);
    const page = await ObjectStore.number("last-page");
    const response = await this.http.post("/search", Body.json({
      query: request.query, page,
    }));
    return response.requireOk().json();
  }
  async getContent(content) {
    if (content !== "series/a+b") throw Error("Content identifier was changed");
    return { title: "Fixture", cover: "/cover.jpg", status: 2 };
  }
  async getChapters(content) {
    return [
      { chapterId: "chapter#one", index: 0, number: 1, language: "en_US" },
      { chapterId: "chapter/two", index: 1, number: 2, language: "en_US" },
      { chapterId: "other", index: 2, number: 3, language: "ja_JP" },
    ];
  }
  async getChapterData(content, chapter) {
    if (content !== "series/a+b") throw Error("Content identifier was changed");
    if (chapter === "ebook") return { document: await this.http.get("/epub") };
    if (chapter === "chapter#one") {
      return { document: await this.http.get("/novel") };
    }
    if (chapter === "chapter/two") return { pages: [{ url: "/page.jpg#key=test" }] };
    throw Error("Chapter identifier was changed");
  }
  getPageTransport() {
    return new HttpClient().addRequestInterceptor((request) => {
      request.headers.set("X-Image-Key", request.fragmentParams.key);
      return request;
    });
  }
}
''';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('Mana catalogs keep stable IDs and resolve published package paths', () {
    final uri = Uri.parse('https://fixture.example/repository/sources.json');
    final catalog = {
      'repositoryName': 'Mana test',
      'sources': [
        {
          'id': 'fixture',
          'version': '1.0.1',
          'name': 'Fixture',
          'environment': 'source',
          'website': 'https://example.org/',
          'path': 'Fixture Source',
          'thumbnail': 'Fixture.png',
          'supportedLanguages': ['en_US', 'en_GB', 'ja_JP'],
          'intents': 8,
        },
        {
          'id': 'tracker',
          'version': '1.0.0',
          'name': 'Tracker',
          'path': 'Tracker',
          'environment': 'tracker',
        },
      ],
    };
    final parsed = readManaCatalog(uri, catalog)!;
    expect(parsed.name, 'Mana test');
    expect(parsed.sources, hasLength(4));
    expect(parsed.sources.first.sourceCodeLanguage, SourceCodeLanguage.mana);
    expect(
      parsed.sources.first.sourceCodeUrl,
      'https://fixture.example/repository/sources/Fixture%20Source.mana',
    );
    expect(
      parsed.sources.first.iconUrl,
      'https://fixture.example/repository/assets/Fixture.png',
    );
    expect(parsed.sources.first.supportLatest, isTrue);
    expect(parsed.sources.map((source) => source.itemType).toSet(), {
      ItemType.manga,
      ItemType.novel,
    });
    expect(
      readManaCatalog(uri, catalog)!.sources.map((source) => source.id),
      parsed.sources.map((source) => source.id),
    );
    expect(
      readManaCatalog(uri, {
        'sources': [
          {'id': 'aidoku', 'downloadURL': 'sample.aix'},
        ],
      }),
      isNull,
    );
  });

  test('supports the Mana PBKDF2 SHA-1 wire format', () {
    final key = deriveManaKey({
      'algorithm': 5,
      'password': base64Encode(utf8.encode('password')),
      'salt': base64Encode(utf8.encode('salt')),
      'iterations': 2,
      'hash': 0,
      'length': 20,
    });
    expect(
      base64Decode(key)
          .map((byte) => byte.toRadixString(16).padLeft(2, '0'))
          .join(),
      'ea6c014dc72d6f8ccd1ed92ace1d41f0d8de8957',
    );
  });

  test(
    'round-trips Mana sort and include/exclude filters through stored state',
    () {
      final filters = manaFilterList(
        {
          'sections': [
            {
              'field': {
                'type': 3,
                'id': 'genres',
                'title': 'Genres',
                'options': [
                  {'id': 'adventure', 'title': 'Adventure'},
                  {'id': 'horror', 'title': 'Horror'},
                ],
              },
            },
          ],
        },
        [
          {'id': 'recent', 'title': 'Recent', 'isDefault': true},
        ],
      );
      final saved = FilterList.fromJson(filters.toJson());
      final choices = (saved.filters.last as GroupFilter).state;
      (choices[0] as TriStateFilter).state = 1;
      (choices[1] as TriStateFilter).state = 2;
      expect(manaSearchRequest('series', 2, saved.filters), {
        'query': 'series',
        'page': 2,
        'sort': {'id': 'recent', 'ascending': false},
        'filters': {
          'genres': {
            'included': ['adventure'],
            'excluded': ['horror'],
          },
        },
      });
    },
  );

  test(
    'runs Mana browsing, search, chapter and image APIs through QuickJS',
    () async {
      FlutterSecureStorage.setMockInitialValues({});
      final epub = ZipEncoder().encodeBytes(
        Archive()..addFile(
          ArchiveFile.string('META-INF/container.xml', '<container/>'),
        ),
      );
      final service = ManaExtensionService(
        Source(
          id: 531,
          sourceCode: _fixture,
          baseUrl: 'https://fixture.example',
          additionalParams: '{"id":"fixture"}',
          lang: 'en',
          supportLatest: true,
        )..sourceCodeLanguage = SourceCodeLanguage.mana,
        client: MockClient((request) async {
          switch (request.url.path) {
            case '/search':
              expect(request.method, 'POST');
              expect(jsonDecode(request.body), {'query': 'title', 'page': 2});
              return http.Response(
                jsonEncode({
                  'results': [
                    {
                      'id': 'series/a+b',
                      'title': 'Fixture',
                      'cover': '/cover.jpg',
                    },
                  ],
                  'isLastPage': false,
                }),
                200,
              );
            case '/novel':
              return http.Response(
                '<one> & two',
                200,
                headers: {'content-type': 'text/plain'},
              );
            case '/epub':
              return http.Response.bytes(
                epub,
                200,
                headers: {'content-type': 'application/octet-stream'},
              );
            case '/page.jpg':
              expect(request.url.hasFragment, isFalse);
              expect(request.headers['x-image-key'], 'test');
              return http.Response.bytes([1, 2, 3], 200);
            default:
              throw StateError('Unexpected fixture request ${request.url}');
          }
        }),
      );
      addTearDown(service.dispose);
      await service.validatePackage();
      expect((await service.getPopular(1)).list.single.name, 'Fixture');
      expect((await service.getLatestUpdates(1)).list.single.name, 'Fixture');
      final search = await service.search('title', 2, []);
      expect(search.hasNextPage, isTrue);
      final result = await service.getDetail(search.list.single.link!);
      expect(result.status, Status.completed);
      expect(result.chapters!.map((chapter) => chapter.chapterNumber), [2, 1]);
      final page = (await service.getPageList(result.chapters!.first.url!))
          .single;
      final image = Uri.parse(page.url);
      expect(image.scheme, 'mana-image');
      expect(
        await service.fetchImage(image.queryParameters['url']!, cover: false),
        [1, 2, 3],
      );
      final html = await service.getHtmlContent(
        'Fixture',
        result.chapters!.last.url!,
      );
      expect(jsonDecode(html), '<p>&lt;one&gt; &amp; two</p>');
      final novel = await service.getNovelDocument(
        Uri.parse(result.chapters!.last.url!)
            .replace(
              queryParameters: {'content': 'series/a+b', 'chapter': 'ebook'},
            )
            .toString(),
      );
      expect(novel, isA<ManaEpub>());
      expect((novel as ManaEpub).bytes, epub);
    },
    skip:
        !Platform.isWindows &&
            !Platform.isAndroid &&
            !DynamicLibrary.process().providesSymbol('jsNewRuntime')
        ? 'QuickJS is not loaded into the test process'
        : null,
  );
}
