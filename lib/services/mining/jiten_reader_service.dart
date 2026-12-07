import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

enum JitenSurface { epub, manga, anime }

/// Keep the account key in Dart and limit its use to Jiten Reader endpoints.
class JitenReaderSettings extends ChangeNotifier {
  JitenReaderSettings._();

  static final instance = JitenReaderSettings._();
  static const _storage = FlutterSecureStorage();
  static const _storageKey = 'mangatan.jiten_reader.v1';

  Future<void>? _loading;
  String? _apiKey;
  Set<JitenSurface> _surfaces = {};
  bool _highlightIPlusOne = false;
  final vocabularyRevision = ValueNotifier(0);
  final _parsed = <String, Future<List<List<JitenWord>>>>{};

  bool get connected => _apiKey != null;
  bool get enabled => enabledFor(JitenSurface.epub);
  bool enabledFor(JitenSurface surface) =>
      connected && _surfaces.contains(surface);
  bool get highlightIPlusOne => _highlightIPlusOne;

  Future<void> initialize() => _loading ??= _load();

  Future<void> _load() async {
    try {
      final raw = await _storage.read(key: _storageKey);
      if (raw == null) return;
      if (jsonDecode(raw)
          case {'apiKey': final String token} && final Map data) {
        _apiKey = token.isNotEmpty ? token : null;
        final surfaces = data['surfaces'];
        _surfaces = surfaces is List
            ? JitenSurface.values
                  .where((surface) => surfaces.contains(surface.name))
                  .toSet()
            : {if (data['enabled'] == true) JitenSurface.epub};
        _highlightIPlusOne = data['highlightIPlusOne'] == true;
        notifyListeners();
      }
    } catch (_) {
      // Secure storage can be unavailable on some platforms. The default
      // dictionary works without it.
    }
  }

  Future<void> connect(String token) async {
    final key = token.trim();
    if (key.isEmpty || RegExp(r'\s').hasMatch(key)) {
      throw const JitenReaderException('Enter your Jiten API key.');
    }
    final result = await _request(key, const _JitenRequest('/api/reader/ping'));
    if (result['status'] != 200) {
      throw JitenReaderException(switch (result['status']) {
        401 || 403 => 'Jiten rejected the API key.',
        429 => 'Jiten is rate limiting requests. Try again shortly.',
        _ => 'Jiten could not verify the key. Try again shortly.',
      });
    }
    await _save(key, _surfaces, _highlightIPlusOne);
  }

  Future<void> setEnabled(
    bool value, {
    JitenSurface surface = JitenSurface.epub,
  }) {
    final surfaces = {..._surfaces};
    if (value && connected) {
      surfaces.add(surface);
    } else {
      surfaces.remove(surface);
    }
    return _save(_apiKey, surfaces, _highlightIPlusOne);
  }

  Future<void> setHighlightIPlusOne(bool value) =>
      _save(_apiKey, _surfaces, value);

  Future<void> disconnect() => _save(null, {}, _highlightIPlusOne);

  Future<void> _save(
    String? key,
    Set<JitenSurface> surfaces,
    bool highlight,
  ) async {
    await _storage.write(
      key: _storageKey,
      value: jsonEncode({
        'apiKey': key ?? '',
        'surfaces': surfaces.map((surface) => surface.name).toList(),
        'highlightIPlusOne': highlight,
      }),
    );
    if (_apiKey != key) _parsed.clear();
    _apiKey = key;
    _surfaces = surfaces;
    _highlightIPlusOne = highlight;
    notifyListeners();
  }

  Future<Map<String, Object?>> handleReaderRequest(
    Object? data, {
    JitenSurface surface = JitenSurface.epub,
  }) async {
    final key = _apiKey;
    if (!enabledFor(surface) || key == null) {
      return _error(401, 'Connect Jiten in Settings.');
    }
    final request = _JitenRequest.fromBridge(data);
    if (request == null) {
      return _error(400, 'Unsupported Jiten Reader request.');
    }
    final response = await _request(key, request);
    if (request.changesVocabulary &&
        response['status'] == 200 &&
        key == _apiKey &&
        _parsed.isNotEmpty) {
      _parsed.clear();
      vocabularyRevision.value++;
    }
    return response;
  }

  Future<List<List<JitenWord>>> parse(
    JitenSurface surface,
    List<String> text,
  ) async {
    final key = _apiKey;
    if (key == null || !enabledFor(surface) || text.isEmpty) {
      return List.generate(text.length, (_) => const []);
    }
    final body = jsonEncode({'text': text});
    final pending = _parsed.remove(body) ?? _parse(key, text, body);
    _parsed[body] = pending;
    while (_parsed.length > 96) {
      _parsed.remove(_parsed.keys.first);
    }
    try {
      return await pending;
    } catch (_) {
      if (identical(_parsed[body], pending)) _parsed.remove(body);
      rethrow;
    }
  }

  Future<List<JitenDictionaryEntry>> search(
    JitenSurface surface,
    String selection,
  ) async {
    final key = _apiKey;
    if (key == null || !enabledFor(surface)) {
      throw const JitenReaderException('Connect Jiten in Settings.');
    }
    final query = selection.trim();
    if (query.isEmpty || query.length > 200) return const [];
    final response = await _request(
      key,
      _JitenRequest(
        '/api/vocabulary/search',
        query: {'query': query, 'limit': '25'},
      ),
    );
    if (response['status'] != 200) {
      throw const JitenReaderException('Could not search Jiten.');
    }
    final data = jsonDecode(response['body'] as String);
    if (data case {'results': final List results}) {
      final entries = <(int, int), JitenDictionaryEntry>{};
      final dictionary = data['dictionaryResults'];
      for (final result in [
        ...results,
        if (dictionary is List) ...dictionary,
      ]) {
        final entry = JitenDictionaryEntry._decode(result);
        if (entry != null) {
          entries.putIfAbsent((entry.wordId, entry.readingIndex), () => entry);
        }
      }
      return [
        ...entries.values.where((entry) => entry.spelling == query),
        ...entries.values.where((entry) => entry.spelling != query),
      ];
    }
    throw const JitenReaderException('Jiten returned invalid search results.');
  }

  Future<List<JitenParseMatch>> parseSelection(
    JitenSurface surface,
    String selection,
  ) async {
    final key = _apiKey;
    if (key == null || !enabledFor(surface)) {
      throw const JitenReaderException('Connect Jiten in Settings.');
    }
    if (selection.isEmpty || selection.length > 200) return const [];
    final response = await _request(
      key,
      _JitenRequest(
        '/api/vocabulary/parse-normalised',
        query: {'text': selection},
      ),
    );
    if (response['status'] != 200) {
      throw const JitenReaderException('Could not parse this text with Jiten.');
    }
    final data = jsonDecode(response['body'] as String);
    if (data case {
      'normalisedText': final String normalised,
      'words': final List words,
    }) {
      final positioned =
          normalised == selection &&
          words
                  .map((word) => word is Map ? word['originalText'] : null)
                  .join() ==
              selection;
      final matches =
          <
            ({
              (int, int) id,
              String text,
              int offset,
              List<String> conjugations,
            })
          >[];
      var offset = 0;
      for (final word in words) {
        if (word case {
          'wordId': final int id,
          'readingIndex': final int reading,
          'originalText': final String text,
        }) {
          if (id > 0 && reading >= 0 && text.isNotEmpty) {
            matches.add((
              id: (id, reading),
              text: text,
              offset: offset,
              conjugations: JitenDictionaryEntry._strings(word['conjugations'])
                  .where((form) => !form.startsWith('('))
                  .toList(),
            ));
          }
          offset += text.length;
        }
      }
      final ids = matches.map((match) => match.id).toSet().take(25).toList();
      final entries = <(int, int), JitenDictionaryEntry>{};
      for (var start = 0; start < ids.length; start += 6) {
        final batch = ids.skip(start).take(6);
        final lookups = await Future.wait(
          batch.map((id) => _parsedDictionaryEntry(key, id)),
        );
        for (final entry in lookups.whereType<JitenDictionaryEntry>()) {
          entries[(entry.wordId, entry.readingIndex)] = entry;
        }
      }
      return [
        for (final match in matches)
          if (entries[match.id] case final entry?)
            (
              entry: entry,
              surface: match.text,
              range: positioned
                  ? (start: match.offset, end: match.offset + match.text.length)
                  : null,
              conjugations: match.conjugations,
            ),
      ];
    }
    throw const JitenReaderException('Jiten returned invalid parse results.');
  }

  Future<JitenDictionaryEntry?> _parsedDictionaryEntry(
    String key,
    (int, int) id,
  ) async {
    final (wordId, readingIndex) = id;
    final response = await _request(
      key,
      _JitenRequest(
        '/api/vocabulary/$wordId/$readingIndex/info',
        query: const {},
      ),
    );
    if (response['status'] == 404) return null;
    if (response['status'] != 200) {
      throw const JitenReaderException('Could not load the parsed entries.');
    }
    final data = jsonDecode(response['body'] as String);
    if (data
        case {
          'wordId': final int foundId,
          'mainReading': {
            'readingIndex': final int foundReading,
            'text': final String ruby,
          },
        }
        when foundId == wordId && foundReading == readingIndex) {
      final alternatives = data['alternativeReadings'];
      final kanji = alternatives is List
          ? alternatives
                .whereType<Map>()
                .where(
                  (reading) =>
                      reading['readingType'] == 0 && reading['text'] is String,
                )
                .firstOrNull
          : null;
      final spelling = kanji?['text'] as String?;
      final definitions = data['definitions'];
      return JitenDictionaryEntry._decode({
        'wordId': wordId,
        'readingIndex': readingIndex,
        'text': spelling ?? ruby.replaceAll(RegExp(r'\[[^\]]*\]'), ''),
        'rubyText': ruby,
        'frequencyRank': (data['mainReading'] as Map)['frequencyRank'],
        'partsOfSpeech': data['partsOfSpeech'],
        'senses': [
          if (definitions is List)
            for (final sense in definitions.whereType<Map>())
              if (sense['restrictedToReadingIndices'] is! List ||
                  (sense['restrictedToReadingIndices'] as List).contains(
                    readingIndex,
                  ))
                {'meanings': sense['meanings'], 'partsOfSpeech': sense['pos']},
        ],
      });
    }
    return null;
  }

  Future<List<List<JitenWord>>> _parse(
    String key,
    List<String> text,
    String body,
  ) async {
    final response = await _request(
      key,
      _JitenRequest('/api/reader/parse', body: body),
    );
    if (response['status'] != 200) {
      throw const JitenReaderException('Jiten could not look up this text.');
    }
    return decodeJitenWords(text, jsonDecode(response['body'] as String));
  }
}

typedef JitenParseMatch = ({
  JitenDictionaryEntry entry,
  String surface,
  ({int start, int end})? range,
  List<String> conjugations,
});

class JitenDictionaryEntry {
  const JitenDictionaryEntry._(
    this.wordId,
    this.readingIndex,
    this.spelling,
    this.ruby,
    this.frequencyRank,
    this.partsOfSpeech,
    this.meanings,
  );

  final int wordId;
  final int readingIndex;
  final String spelling;
  final String ruby;
  final int frequencyRank;
  final List<String> partsOfSpeech;
  final List<({List<String> glosses, List<String> partsOfSpeech})> meanings;

  String get reading => ruby.replaceAllMapped(
    RegExp(r'[\p{Script=Han}々]+\[([^\]]+)\]', unicode: true),
    (match) => match[1]!,
  );

  Map<String, Object> toReaderCard() => {
    'wordId': wordId,
    'readingIndex': readingIndex,
    'spelling': spelling,
    'reading': reading,
    'wordWithReading': ruby,
    'frequencyRank': frequencyRank,
    'partsOfSpeech': partsOfSpeech,
    'meanings': [
      for (final sense in meanings)
        {'glosses': sense.glosses, 'partsOfSpeech': sense.partsOfSpeech},
    ],
  };

  static JitenDictionaryEntry? _decode(Object? value) {
    if (value
        case {
          'wordId': final int id,
          'readingIndex': final int reading,
          'text': final String spelling,
        }
        when id > 0 && reading >= 0 && spelling.isNotEmpty) {
      final parts = _strings(value['partsOfSpeech']);
      final senses = value['senses'];
      final meanings = [
        if (senses is List)
          for (final sense in senses)
            if (sense case {'meanings': final List glosses})
              (
                glosses: _strings(glosses),
                partsOfSpeech: _strings(sense['partsOfSpeech']),
              ),
      ].where((sense) => sense.glosses.isNotEmpty).toList();
      final glosses = _strings(value['meanings']);
      if (meanings.isEmpty && glosses.isNotEmpty) {
        meanings.add((glosses: glosses, partsOfSpeech: parts));
      }
      final ruby = value['rubyText'];
      final rank = value['frequencyRank'];
      return JitenDictionaryEntry._(
        id,
        reading,
        spelling,
        ruby is String && ruby.isNotEmpty ? ruby : spelling,
        rank is int ? rank : 0,
        parts,
        meanings,
      );
    }
    return null;
  }

  static List<String> _strings(Object? value) =>
      value is List ? value.whereType<String>().toList() : const [];
}

bool hasJitenText(String text) => _japanese.hasMatch(text);
final _japanese = RegExp(r'[\u3040-\u30ff\p{Script=Han}]', unicode: true);

class JitenWord {
  const JitenWord(this.start, this.end, this.states);

  final int start;
  final int end;
  final Set<int> states;

  bool get isNew => states.contains(0) && !states.contains(6);
  bool get isDue => states.contains(4);
  bool get isYoung => states.contains(1);
}

List<List<JitenWord>> decodeJitenWords(List<String> text, Object? response) {
  if (response
      case {'tokens': final List tokens, 'vocabulary': final List vocabulary}
      when tokens.length == text.length) {
    final states = <(int, int), Set<int>>{
      for (final word in vocabulary)
        if (word case {
          'wordId': final int id,
          'readingIndex': final int reading,
          'knownState': final List states,
        })
          (id, reading): states.whereType<int>().toSet(),
    };
    return List.generate(text.length, (index) {
      final line = tokens[index];
      if (line is! List) return const <JitenWord>[];
      return [
        for (final token in line)
          if (token
              case {
                'start': final int start,
                'end': final int end,
                'wordId': final int id,
                'readingIndex': final int reading,
              }
              when start >= 0 &&
                  end > start &&
                  end <= text[index].length &&
                  states.containsKey((id, reading)))
            JitenWord(start, end, states[(id, reading)]!),
      ]..sort((left, right) => left.start.compareTo(right.start));
    });
  }
  throw const JitenReaderException('Jiten returned an invalid parse response.');
}

class JitenReaderException implements Exception {
  const JitenReaderException(this.message);
  final String message;
}

class _JitenRequest {
  const _JitenRequest(this.path, {this.body, this.voice, this.query});

  final String path;
  final String? body;
  final String? voice;
  final Map<String, String>? query;

  bool get isAudio => voice != null;
  bool get isGet => isAudio || query != null;
  bool get changesVocabulary =>
      path == '/api/srs/review' ||
      path == '/api/srs/set-vocabulary-state' ||
      _wordList.hasMatch(path);

  static const _postPaths = {
    '/api/reader/parse',
    '/api/reader/lookup-vocabulary',
    '/api/srs/set-vocabulary-state',
    '/api/srs/review',
    '/api/srs/reader-study-decks',
    '/api/set-card-sentence',
  };
  static final _wordList = RegExp(r'^/api/srs/study-decks/[1-9]\d*/words$');
  static final _sentence = RegExp(
    r'^/api/user/example-sentences/[1-9]\d*/\d+$',
  );
  static final _audio = RegExp(
    r'^/api/tts/word/[1-9]\d*/\d+\?voice=(male|female)$',
  );

  static _JitenRequest? fromBridge(Object? data) {
    if (data case {'path': final String path, 'method': 'GET'}) {
      final match = _audio.firstMatch(path);
      if (match == null) return null;
      return _JitenRequest(path.split('?').first, voice: match.group(1));
    }
    if (data case {
      'path': final String path,
      'method': 'POST',
      'body': final body,
    }) {
      if (!(body == null || body is String && body.length <= 100000)) {
        return null;
      }
      if (_postPaths.contains(path) ||
          _wordList.hasMatch(path) ||
          _sentence.hasMatch(path)) {
        return _JitenRequest(path, body: body as String?);
      }
    }
    return null;
  }
}

Map<String, Object?> _error(int status, String message) => {
  'status': status,
  'body': jsonEncode({'error_message': message}),
  'headers': {'content-type': 'application/json'},
};

Future<Map<String, Object?>> _request(
  String apiKey,
  _JitenRequest request,
) async {
  final uri = Uri.https(
    'api.jiten.moe',
    request.path,
    request.isAudio ? {'voice': request.voice} : request.query,
  );
  final client = http.Client();
  try {
    final outgoing = http.Request(request.isGet ? 'GET' : 'POST', uri)
      ..followRedirects = false
      ..headers['authorization'] = 'ApiKey $apiKey'
      ..headers['accept'] = request.isAudio ? 'audio/*' : 'application/json';
    if (!request.isGet) outgoing.headers['content-type'] = 'application/json';
    if (request.body != null) outgoing.body = request.body!;
    final response = await client
        .send(outgoing)
        .timeout(const Duration(seconds: 15));
    if (response.isRedirect) return _error(502, 'Unexpected Jiten redirect.');
    final bytes = await response.stream.toBytes().timeout(
      const Duration(seconds: 30),
    );
    final retryAfter = response.headers['retry-after'];
    if (request.isAudio && response.statusCode == 200) {
      final contentType = response.headers['content-type']?.split(';').first;
      if (contentType == null || !contentType.startsWith('audio/')) {
        return _error(502, 'Jiten returned invalid audio.');
      }
      return {
        'status': 200,
        'contentType': contentType,
        'body': base64Encode(bytes),
      };
    }
    final status = response.statusCode;
    final body = utf8.decode(bytes, allowMalformed: true);
    return {
      'status': status == 204 ? 200 : status,
      'body': body.isEmpty ? '{}' : body,
      'headers': {
        'content-type': 'application/json',
        'retry-after': ?retryAfter,
      },
    };
  } on TimeoutException {
    return _error(504, 'Jiten took too long to respond.');
  } on Exception {
    return _error(502, 'Could not connect to Jiten.');
  } finally {
    client.close();
  }
}
