import 'dart:convert';
import 'dart:typed_data';

import 'package:archive/archive.dart';
import 'package:http/http.dart' as http;
import 'package:mangayomi/eval/interface.dart';
import 'package:mangayomi/eval/model/filter.dart';
import 'package:mangayomi/eval/model/m_chapter.dart';
import 'package:mangayomi/eval/model/m_manga.dart';
import 'package:mangayomi/eval/model/m_pages.dart';
import 'package:mangayomi/eval/model/source_preference.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/models/page.dart';
import 'package:mangayomi/models/source.dart';
import 'package:mangayomi/models/video.dart';
import 'package:mangayomi/src/rust/api/epub.dart';

import 'filters.dart';
import 'runtime.dart';

sealed class ManaNovelDocument {
  const ManaNovelDocument();
}

class ManaEpub extends ManaNovelDocument {
  const ManaEpub(this.bytes);
  final Uint8List bytes;
}

class ManaHtml extends ManaNovelDocument {
  const ManaHtml(this.encodedHtml);
  final String encodedHtml;
}

class ManaExtensionService implements ExtensionService {
  ManaExtensionService(this.source, {http.Client? client})
    : _runtime = ManaRuntime(source, client: client);

  @override
  Source source;
  final ManaRuntime _runtime;

  Future<void> validatePackage() async => _runtime.metadata;

  Future<FilterList> fetchFilterList() async {
    final info = await _runtime.metadata;
    final form = info['hasSearchForm'] == true
        ? await _runtime.call('getSearchForm', [])
        : null;
    final sort = info['hasSortOptions'] == true
        ? await _runtime.call('getSortOptions', [])
        : null;
    return manaFilterList(form, sort);
  }

  @override
  String get sourceBaseUrl => source.baseUrl ?? '';

  @override
  bool get supportsLatest => source.supportLatest == true;

  @override
  Map<String, String> getHeaders() => {
    if (sourceBaseUrl.isNotEmpty)
      'Referer': '${sourceBaseUrl.replaceFirst(RegExp(r'/+$'), '')}/',
  };

  @override
  void dispose() => _runtime.dispose();

  @override
  Future<MPages> getPopular(int page) async {
    if (await _runtime.call('hasMethod', ['getSectionsForPage']) == true) {
      final home = await _home(page, latest: false);
      if (home.list.isNotEmpty) return home;
    }
    return search('', page, []);
  }

  @override
  Future<MPages> getLatestUpdates(int page) => _home(page, latest: true);

  Future<MPages> _home(int page, {required bool latest}) async {
    if (page != 1) return MPages(list: []);
    const link = {'id': 'home'};
    final sections = _maps(await _runtime.call('getSectionsForPage', [link]));
    final update = RegExp(r'latest|recent|updat|new', caseSensitive: false);
    final popular = RegExp(r'popular|trend|feature', caseSensitive: false);
    bool matches(Map section, RegExp expression) =>
        expression.hasMatch('${section['id']} ${section['title']}');
    final selected = latest
        ? sections.where((section) => matches(section, update))
        : [
            ...sections.where((section) => matches(section, popular)),
            ...sections.where((section) => !matches(section, popular)),
          ];
    for (final section in selected) {
      if (section['id'] is! String) continue;
      final loaded = section['items'] is List
          ? section
          : await _runtime.call('resolvePageSection', [link, section['id']]);
      if (loaded is! Map) continue;
      final entries = await _highlights(loaded['items']);
      if (entries.isNotEmpty) return MPages(list: entries);
    }
    return MPages(list: []);
  }

  @override
  Future<MPages> search(String query, int page, List<dynamic> filters) async {
    final result = await _runtime.call('search', [
      manaSearchRequest(query, page, filters),
    ]);
    if (result is! Map) return MPages(list: []);
    return MPages(
      list: await _highlights(result['results']),
      hasNextPage: result['isLastPage'] == false,
    );
  }

  Future<List<MManga>> _highlights(Object? value) async {
    final transport = (await _runtime.metadata)['hasCoverTransport'] == true;
    return [
      for (final entry in _maps(value))
        if (entry case {'id': final String id, 'title': final String title}
            when entry['noninteractive'] != true && entry['link'] == null)
          MManga(
            name: title,
            link: _reference('content', id, webUrl: entry['webUrl']),
            imageUrl: _cover(entry['cover'], transport),
          ),
    ];
  }

  @override
  Future<MManga> getDetail(String url) async {
    final id = _content(url);
    final result = await _runtime.call('getContent', [id]);
    if (result is! Map) {
      throw const FormatException('This Mana title is unavailable.');
    }
    final chapters =
        result['chapters'] ?? await _runtime.call('getChapters', [id]);
    final ordered = _maps(chapters).toList()
      ..sort((a, b) => _index(b).compareTo(_index(a)));
    final transport = (await _runtime.metadata)['hasCoverTransport'] == true;
    final sourceLanguage = source.lang;
    final matching = ordered.where((chapter) {
      final language = chapter['language'];
      return language is String &&
          language.split(RegExp('[-_]')).first.toLowerCase() == sourceLanguage;
    }).toList();
    return MManga(
      name: result['title']?.toString(),
      link: _reference('content', id, webUrl: result['webUrl'] ?? _webUrl(url)),
      description: result['summary']?.toString(),
      imageUrl: _cover(result['cover'], transport),
      status: switch (result['status']) {
        1 || 'ONGOING' => Status.ongoing,
        2 || 'COMPLETED' => Status.completed,
        4 || 'HIATUS' => Status.onHiatus,
        3 || 'CANCELLED' || 'CANCELED' => Status.canceled,
        _ => Status.unknown,
      },
      genre: [
        for (final tag in _maps(result['tags']))
          if (tag['title'] case final String title) title,
      ],
      chapters: [
        for (final chapter in matching.isEmpty ? ordered : matching)
          if (chapter['chapterId'] case final String chapterId)
            MChapter(
              name:
                  chapter['title']?.toString() ??
                  'Chapter ${chapter['number'] ?? ''}',
              url: _reference(
                'chapter',
                id,
                chapter: chapterId,
                webUrl: chapter['webUrl'],
              ),
              chapterNumber: (chapter['number'] as num?)?.toDouble(),
              dateUpload: DateTime.tryParse(chapter['date']?.toString() ?? '')
                  ?.millisecondsSinceEpoch
                  .toString(),
              scanlator: _map(chapter['provider'])?['name']?.toString(),
              thumbnailUrl: _cover(chapter['thumbnail'], transport),
            ),
      ],
    );
  }

  Future<Map> _chapter(String url) async {
    final id = _content(url);
    final chapterId = Uri.parse(url).queryParameters['chapter'];
    if (chapterId == null) {
      throw const FormatException('Invalid Mana chapter link.');
    }
    final result = await _runtime.call('getChapterData', [id, chapterId]);
    if (result is! Map) {
      throw const FormatException('This Mana chapter is unavailable.');
    }
    return result;
  }

  @override
  Future<List<PageUrl>> getPageList(String url) async {
    final chapter = await _chapter(url);
    final transport = (await _runtime.metadata)['hasPageTransport'] == true;
    final pages = [
      for (final page in _maps(chapter['pages']))
        if (page['raw'] case final String data when data.isNotEmpty)
          PageUrl(_dataImage(data))
        else if (page['url'] case final String url when url.isNotEmpty)
          PageUrl(
            _imageUrl(url, cover: false, transport: transport),
            headers: getHeaders(),
          ),
    ];
    if (pages.isNotEmpty) return pages;
    if (_map(chapter['document']) case {'data': final String data}) {
      final archive = ZipDecoder().decodeBytes(base64Decode(data));
      final files =
          archive.files
              .where(
                (file) =>
                    file.isFile &&
                    RegExp(
                      r'\.(jpe?g|png|webp|gif|avif)$',
                      caseSensitive: false,
                    ).hasMatch(file.name),
              )
              .toList()
            ..sort((a, b) => _sortImage(a.name).compareTo(_sortImage(b.name)));
      var bytes = 0;
      return [
        for (final file in files)
          if ((bytes += file.size) <= 64 * 1024 * 1024)
            PageUrl(_dataImage(base64Encode(file.content))),
      ];
    }
    return pages;
  }

  Future<ManaNovelDocument> getNovelDocument(String url) async {
    final chapter = await _chapter(url);
    final document = _map(chapter['document']);
    if (document?['data'] case final String data) {
      final bytes = base64Decode(data);
      final type = (document?['type'] as String?)
          ?.split(';')
          .first
          .trim()
          .toLowerCase();
      if (type == 'application/epub+zip' || _hasEpubContainer(bytes)) {
        return ManaEpub(bytes);
      }
      if (type == 'text/html' || type == 'application/xhtml+xml') {
        return ManaHtml(jsonEncode(utf8.decode(bytes, allowMalformed: true)));
      }
      if (type?.startsWith('text/') == true) {
        final lines = utf8.decode(bytes, allowMalformed: true).split('\n');
        return ManaHtml(
          jsonEncode(
            lines
                .map((line) => '<p>${const HtmlEscape().convert(line)}</p>')
                .join(),
          ),
        );
      }
    }
    throw const FormatException(
      'This Mana chapter does not contain a supported novel document.',
    );
  }

  static bool _hasEpubContainer(Uint8List bytes) {
    if (bytes.length < 4 ||
        bytes[0] != 0x50 ||
        bytes[1] != 0x4b ||
        bytes[2] != 0x03 ||
        bytes[3] != 0x04) {
      return false;
    }
    try {
      return ZipDecoder()
              .decodeBytes(bytes)
              .findFile('META-INF/container.xml') !=
          null;
    } on Exception {
      return false;
    }
  }

  @override
  Future<String> getHtmlContent(String name, String url) async {
    final document = await getNovelDocument(url);
    switch (document) {
      case ManaHtml(:final encodedHtml):
        return encodedHtml;
      case ManaEpub(:final bytes):
        final book = await parseEpubFromBytes(epubBytes: bytes, fullData: true);
        return jsonEncode(
          book.chapters.map((chapter) => chapter.content).join(),
        );
    }
  }

  Future<Uint8List> fetchImage(String url, {required bool cover}) async {
    final result = await _runtime.call('image', [url, cover ? 1 : 2]);
    if (result is! String || result.isEmpty) {
      throw const FormatException('The Mana source returned an empty image.');
    }
    return base64Decode(result);
  }

  String? _cover(Object? url, bool transport) => url is String && url.isNotEmpty
      ? _imageUrl(url, cover: true, transport: transport)
      : null;

  String _imageUrl(String url, {required bool cover, required bool transport}) {
    final resolved =
        Uri.tryParse(sourceBaseUrl)?.resolve(url) ?? Uri.parse(url);
    if (!transport || !{'http', 'https'}.contains(resolved.scheme)) {
      return resolved.toString();
    }
    return Uri(
      scheme: 'mana-image',
      host: cover ? 'cover' : 'page',
      queryParameters: {'source': '${source.id}', 'url': resolved.toString()},
    ).toString();
  }

  @override
  Future<String> cleanHtmlContent(String html) async => html;

  @override
  Future<List<Video>> getVideoList(String url) async => [];

  @override
  FilterList getFilterList() => source.getFilterList() ?? FilterList([]);

  @override
  List<SourcePreference> getSourcePreferences() => [];

  static String _reference(
    String host,
    String content, {
    String? chapter,
    Object? webUrl,
  }) => Uri(
    scheme: 'mana',
    host: host,
    queryParameters: {
      'content': content,
      'chapter': ?chapter,
      if (webUrl is String && webUrl.isNotEmpty) 'url': webUrl,
    },
  ).toString();

  static String _content(String url) {
    final uri = Uri.tryParse(url);
    if (uri case Uri(scheme: 'mana', queryParameters: {'content': final id})) {
      return id;
    }
    throw const FormatException('Invalid Mana title link.');
  }

  static String? _webUrl(String url) =>
      Uri.tryParse(url)?.queryParameters['url'];
  static Map? _map(Object? value) => value is Map ? value : null;
  static Iterable<Map> _maps(Object? value) =>
      value is List ? value.whereType<Map>() : const [];
  static num _index(Map chapter) =>
      chapter['index'] as num? ?? chapter['number'] as num? ?? 0;
  static String _dataImage(String base64) => 'data:image/*;base64,$base64';
  static String _sortImage(String name) => name.replaceAllMapped(
    RegExp(r'\d+'),
    (match) => match[0]!.padLeft(12, '0'),
  );
}
