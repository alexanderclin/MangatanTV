import 'dart:async';
import 'dart:convert';

import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;

enum RenshuuDestinationType { list, schedule }

class RenshuuDestination {
  const RenshuuDestination(this.type, this.id, this.name);

  final RenshuuDestinationType type;
  final int id;
  final String name;

  String get queryKey => switch (type) {
    RenshuuDestinationType.list => 'list_id',
    RenshuuDestinationType.schedule => 'sched_id',
  };
}

class RenshuuExportSettings {
  const RenshuuExportSettings(this.token, this.destination);

  final String token;
  final RenshuuDestination? destination;
}

class RenshuuSettingsStore {
  const RenshuuSettingsStore();
  static const _storage = FlutterSecureStorage();
  static const _key = 'mangatan.renshuu.word_export.v1';

  Future<RenshuuExportSettings?> read() async {
    final raw = await _storage.read(key: _key);
    if (raw == null) return null;
    try {
      final data = jsonDecode(raw);
      if (data case {'token': final String token, 'id': null}
          when token.isNotEmpty) {
        return RenshuuExportSettings(token, null);
      }
      if (data case {
        'token': final String token,
        'id': final int id,
        'name': final String name,
        'type': final String type,
      }) {
        if (token.isEmpty || id <= 0) return null;
        return RenshuuExportSettings(
          token,
          RenshuuDestination(
            RenshuuDestinationType.values.byName(type),
            id,
            name,
          ),
        );
      }
    } on FormatException {
      return null;
    } on ArgumentError {
      return null;
    }
    return null;
  }

  Future<void> write(RenshuuExportSettings settings) => _storage.write(
    key: _key,
    value: jsonEncode({
      'token': settings.token,
      'id': settings.destination?.id,
      'name': settings.destination?.name,
      'type': settings.destination?.type.name,
    }),
  );

  Future<void> clear() => _storage.delete(key: _key);
}

class RenshuuWord {
  const RenshuuWord(this.id, this.expression, this.reading, this.definition);

  final int id;
  final String expression;
  final String reading;
  final String definition;

  String get label => switch ((expression, reading)) {
    ('', _) => reading,
    (_, '') => expression,
    _ when expression == reading => expression,
    _ => '$expression ($reading)',
  };
}

enum RenshuuAddResult { added, alreadyPresent }

class RenshuuException implements Exception {
  const RenshuuException(this.message);
  final String message;

  @override
  String toString() => message;
}

class RenshuuService {
  RenshuuService({required String token, http.Client? client})
    : _token = token,
      _client = client;

  final String _token;
  final http.Client? _client;

  Future<http.Response> _request(
    String path, {
    String method = 'GET',
    Map<String, String>? query,
  }) async {
    final client = _client ?? http.Client();
    try {
      final request =
          http.Request(method, Uri.https('api.renshuu.org', '/v1$path', query))
            ..followRedirects = false
            ..headers.addAll({
              'Accept': 'application/json',
              'Authorization': 'Bearer $_token',
            });
      final response = await client
          .send(request)
          .then(http.Response.fromStream)
          .timeout(const Duration(seconds: 15));
      switch (response.statusCode) {
        case 401 || 403:
          throw const RenshuuException(
            'Check your Renshuu API token in settings.',
          );
        case 429:
          throw const RenshuuException(
            'Your Renshuu API allowance has been reached.',
          );
      }
      return response;
    } on http.ClientException {
      throw const RenshuuException('Could not reach Renshuu.');
    } on TimeoutException {
      throw const RenshuuException('Renshuu took too long to respond.');
    } finally {
      if (_client == null) client.close();
    }
  }

  Future<Map<String, Object?>> _get(
    String path, {
    Map<String, String>? query,
  }) async {
    final response = await _request(path, query: query);
    if (response.statusCode != 200) {
      throw RenshuuException('Renshuu returned HTTP ${response.statusCode}.');
    }
    try {
      final parsed = jsonDecode(utf8.decode(response.bodyBytes));
      if (parsed is Map<String, Object?>) return parsed;
    } on FormatException {
      // Report invalid remote data without showing a raw response.
    }
    throw const RenshuuException('Could not read the response from Renshuu.');
  }

  Future<List<RenshuuWord>> search(String expression) async {
    final data = await _get('/word/search', query: {'value': expression});
    return [
      for (final entry in _mapList(data['words']))
        if (entry case {'id': final int id} when id > 0)
          RenshuuWord(
            id,
            _text(entry['kanji_full']),
            _text(entry['hiragana_full']),
            (entry['def'] is List
                ? (entry['def'] as List).whereType<String>().take(2).join(', ')
                : ''),
          ),
    ];
  }

  static String _text(Object? value) => value is String ? value.trim() : '';

  Future<void> verifyToken() async {
    await _get('/profile');
  }

  /// Reads the complete studied vocabulary before replacing a local snapshot.
  Future<Map<String, int>> vocabulary() async {
    final mastery = <String, int>{};
    for (var page = 1; ; page++) {
      final response = await _get('/list/all/vocab', query: {'pg': '$page'});
      if (response['contents']
          case {
            'terms': final List terms,
            'total_pg': final int total,
            'pg': final int returnedPage,
          }
          when returnedPage == page && total >= 0) {
        for (final term in terms.whereType<Map>()) {
          if (term['user_data'] case {'mastery_avg_perc': final int percent}
              when percent >= 0 && percent <= 100) {
            final reading = _text(term['hiragana_full']);
            final spelling = _text(term['kanji_full']);
            final forms = {
              spelling.isEmpty ? reading : spelling,
              if (term['aforms'] case final List alternatives)
                ...alternatives.whereType<Map>().map(
                  (form) => _text(form['term']),
                ),
            };
            for (final form in forms.where((form) => form.isNotEmpty)) {
              final key = renshuuVocabularyKey(form, reading);
              if (percent > (mastery[key] ?? -1)) mastery[key] = percent;
            }
          }
        }
        if (page >= total) return mastery;
        if (response['api_usage']
            case {
              'calls_today': final int used,
              'daily_allowance': final int limit,
            }
            when used >= limit) {
          throw const RenshuuException(
            'Your Renshuu API allowance has been reached.',
          );
        }
      } else {
        throw const RenshuuException('Could not read Renshuu vocabulary.');
      }
    }
  }

  Future<List<RenshuuDestination>> destinations() async {
    final responses = await Future.wait([_get('/lists'), _get('/schedule')]);
    return [
      for (final group in _mapList(responses.first['termtype_groups']))
        if (group['termtype'] == 'vocab')
          for (final bucket in _mapList(group['groups']))
            for (final list in _mapList(bucket['lists']))
              if (list case {
                'list_id': final int id,
                'title': final String title,
              })
                RenshuuDestination(RenshuuDestinationType.list, id, title),
      for (final schedule in _mapList(responses.last['schedules']))
        if (schedule case {
          'booktype': 'vocab',
          'id': final int id,
          'name': final String name,
        })
          RenshuuDestination(RenshuuDestinationType.schedule, id, name),
    ];
  }

  static Iterable<Map<String, Object?>> _mapList(Object? value) =>
      value is List ? value.whereType<Map<String, Object?>>() : const [];

  Future<RenshuuAddResult> addWord(
    RenshuuWord word,
    RenshuuDestination destination,
  ) async {
    final response = await _request(
      '/word/${word.id}',
      method: 'PUT',
      query: {destination.queryKey: destination.id.toString()},
    );
    return switch (response.statusCode) {
      200 => RenshuuAddResult.added,
      409 => RenshuuAddResult.alreadyPresent,
      404 => throw const RenshuuException(
        'The Renshuu destination is missing. Select a list or schedule again.',
      ),
      _ => throw RenshuuException(
        'Renshuu returned HTTP ${response.statusCode}.',
      ),
    };
  }
}

String _renshuuKana(String text) => String.fromCharCodes(
  text.runes.map(
    (code) => code >= 0x30A1 && code <= 0x30F6 ? code - 0x60 : code,
  ),
);

String renshuuVocabularyKey(String spelling, String reading) {
  final written = _renshuuKana(spelling.trim());
  final spoken = _renshuuKana(reading.trim());
  return '$written\t${spoken.isEmpty ? written : spoken}';
}

/// Prefer exact matches while keeping homophones available for confirmation.
List<RenshuuWord> renshuuWordMatches(
  List<RenshuuWord> results,
  String expression,
  String reading,
) {
  final written = _renshuuKana(expression.trim());
  final spoken = _renshuuKana(reading.trim());
  final exact = results.where((word) {
    final wordReading = _renshuuKana(word.reading);
    return _renshuuKana(word.expression) == written ||
        wordReading == written ||
        (spoken.isNotEmpty && wordReading == spoken);
  }).toList();
  return exact.isEmpty ? results : exact;
}
