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
  final RenshuuDestination destination;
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
      'id': settings.destination.id,
      'name': settings.destination.name,
      'type': settings.destination.type.name,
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

/// Prefer exact matches while keeping homophones available for confirmation.
List<RenshuuWord> renshuuWordMatches(
  List<RenshuuWord> results,
  String expression,
  String reading,
) {
  String kana(String text) => String.fromCharCodes(
    text.runes.map(
      (code) => code >= 0x30A1 && code <= 0x30F6 ? code - 0x60 : code,
    ),
  );

  final written = kana(expression.trim());
  final spoken = kana(reading.trim());
  final exact = results.where((word) {
    final wordReading = kana(word.reading);
    return kana(word.expression) == written ||
        wordReading == written ||
        (spoken.isNotEmpty && wordReading == spoken);
  }).toList();
  return exact.isEmpty ? results : exact;
}
