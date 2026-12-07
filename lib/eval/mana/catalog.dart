import 'dart:convert';

import 'package:crypto/crypto.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/models/source.dart';

class ManaCatalog {
  const ManaCatalog(this.name, this.sources);

  final String name;
  final List<Source> sources;
}

ManaCatalog? readManaCatalog(Uri index, Map<String, dynamic> json) {
  final rawSources = json['sources'];
  if (rawSources is! List ||
      (json['repositoryName'] is! String &&
          !rawSources.whereType<Map>().any(
            (entry) => entry['path'] is String && entry['intents'] is int,
          ))) {
    return null;
  }
  final sources = <int, Source>{};
  for (final entry in rawSources.whereType<Map>()) {
    if (entry['environment'] == 'tracker') continue;
    if (entry
        case {
          'id': final String id,
          'name': final String name,
          'version': final String version,
          'path': final String path,
        }
        when id.isNotEmpty &&
            name.isNotEmpty &&
            path.isNotEmpty &&
            RegExp(r'^\d+\.\d+\.\d+').hasMatch(version)) {
      final resource = path.endsWith('.mana')
          ? path
          : 'sources/${Uri.encodeComponent(path)}.mana';
      final package = _httpUri(index, resource);
      if (package == null) continue;
      final base = _httpUri(index, entry['website']) ?? index;
      final thumbnail = entry['thumbnail'];
      final icon =
          thumbnail is String && Uri.tryParse(thumbnail)?.hasScheme == true
          ? _httpUri(index, thumbnail)
          : _httpUri(
              index,
              thumbnail is String && thumbnail.isNotEmpty
                  ? 'assets/${Uri.encodeComponent(thumbnail)}'
                  : null,
            );
      final rawLanguages = entry['supportedLanguages'];
      final locales = rawLanguages is List
          ? rawLanguages.whereType<String>().where((lang) => lang.isNotEmpty)
          : const <String>[];
      final languages = locales.isEmpty ? ['all'] : locales;
      final kinds = switch (entry['contentType']) {
        'novel' || 'NOVEL' => [ItemType.novel],
        'manga' || 'MANGA' => [ItemType.manga],
        // Mana source indexes do not require a media type. Let the repository
        // tab determine which reader should open the source.
        _ => [ItemType.manga, ItemType.novel],
      };
      for (final kind in kinds) {
        for (final locale in languages) {
          final lang = locale.split(RegExp('[-_]')).first.toLowerCase();
          final localId = _sourceId(id, lang, kind);
          final intents = entry['intents'];
          sources.putIfAbsent(
            localId,
            () => Source(
              id: localId,
              name: name,
              baseUrl: base.toString(),
              iconUrl: icon?.toString() ?? '',
              sourceCodeUrl: package.toString(),
              itemType: kind,
              lang: lang,
              isManga: kind == ItemType.manga,
              isNsfw: entry['rating'] == 2,
              notes: entry['description']?.toString(),
              version: version,
              versionLast: version,
              additionalParams: jsonEncode({'locale': locale, 'id': id}),
              supportLatest: intents is int && intents & (1 << 3) != 0,
            )..sourceCodeLanguage = SourceCodeLanguage.mana,
          );
        }
      }
    }
  }
  return ManaCatalog(
    json['repositoryName'] is String
        ? json['repositoryName'] as String
        : 'Mana Sources',
    sources.values.toList(),
  );
}

int _sourceId(String id, String language, ItemType kind) {
  final digest = sha256.convert(utf8.encode('mana/${kind.name}/$id/$language'));
  return digest.bytes.take(6).fold(0, (value, byte) => (value << 8) | byte);
}

Uri? _httpUri(Uri index, Object? candidate) {
  if (candidate is! String || candidate.trim().isEmpty) return null;
  final relative = Uri.tryParse(candidate);
  if (relative == null) return null;
  final uri = index.resolveUri(relative);
  return (uri.scheme == 'https' || uri.scheme == 'http') && uri.host.isNotEmpty
      ? uri
      : null;
}
