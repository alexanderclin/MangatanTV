import 'dart:convert';
import 'dart:io';

/// The catalog maintained by the Yomitan project.
const recommendedDictionariesUrl =
    'https://raw.githubusercontent.com/yomidevs/yomitan/master/ext/data/recommended-dictionaries.json';

class RecommendedDictionary {
  const RecommendedDictionary({
    required this.name,
    required this.description,
    required this.category,
    required this.downloadUrl,
  });

  final String name;
  final String description;
  final String category;
  final Uri downloadUrl;
}

List<RecommendedDictionary> recommendedDictionariesToInstall(
  Iterable<RecommendedDictionary> recommendations,
  Iterable<String> installedNames,
) {
  final seen = installedNames.map((name) => name.trim().toLowerCase()).toSet();
  return [
    for (final dictionary in recommendations)
      if (seen.add(dictionary.name.trim().toLowerCase())) dictionary,
  ];
}

List<RecommendedDictionary> parseRecommendedDictionaries(
  String json,
  String language,
) {
  final catalog = jsonDecode(json);
  if (catalog is! Map) {
    throw const FormatException('Invalid dictionary catalog');
  }
  final categories = catalog[language];
  if (categories is! Map) return const [];
  final dictionaries = <RecommendedDictionary>[];
  for (final entry in categories.entries) {
    if (entry.value is! List) continue;
    for (final item in entry.value as List) {
      if (item is! Map) continue;
      final url = Uri.tryParse(item['downloadUrl']?.toString() ?? '');
      final name = item['name']?.toString() ?? '';
      if (name.isEmpty || url == null || url.scheme != 'https') continue;
      dictionaries.add(
        RecommendedDictionary(
          name: name,
          description: item['description']?.toString() ?? '',
          category: entry.key.toString(),
          downloadUrl: url,
        ),
      );
    }
  }
  return dictionaries;
}

Future<List<RecommendedDictionary>> loadRecommendedDictionaries(
  String language,
) async {
  final client = HttpClient();
  try {
    final request = await client.getUrl(Uri.parse(recommendedDictionariesUrl));
    final response = await request.close();
    if (response.statusCode != HttpStatus.ok) {
      throw HttpException('Catalog returned ${response.statusCode}');
    }
    return parseRecommendedDictionaries(
      await utf8.decoder.bind(response).join(),
      language,
    );
  } finally {
    client.close();
  }
}

Future<File> downloadRecommendedDictionary(
  RecommendedDictionary dictionary,
) async {
  final client = HttpClient();
  final directory = await Directory.systemTemp.createTemp(
    'mangatan-dictionary-',
  );
  final file = File('${directory.path}${Platform.pathSeparator}dictionary.zip');
  try {
    final request = await client.getUrl(dictionary.downloadUrl);
    final response = await request.close();
    if (response.statusCode != HttpStatus.ok) {
      throw HttpException('Download returned ${response.statusCode}');
    }
    await response.pipe(file.openWrite());
    return file;
  } catch (_) {
    await directory.delete(recursive: true);
    rethrow;
  } finally {
    client.close();
  }
}
