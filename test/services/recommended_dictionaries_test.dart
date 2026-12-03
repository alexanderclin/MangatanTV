import 'package:flutter_test/flutter_test.dart';
import 'package:mangayomi/services/hoshidicts/recommended_dictionaries.dart';

void main() {
  test('parses the selected language and safe download links', () {
    const catalog = '''{
      "ja": {
        "terms": [
          {"name": "Japanese terms", "description": "Definitions", "downloadUrl": "https://example.org/terms.zip"},
          {"name": "Insecure", "downloadUrl": "http://example.org/dictionary.zip"}
        ],
        "frequency": [{"name": "Frequency", "downloadUrl": "https://example.org/frequency.zip"}]
      },
      "en": {"terms": [{"name": "English", "downloadUrl": "https://example.org/english.zip"}]}
    }''';

    final dictionaries = parseRecommendedDictionaries(catalog, 'ja');
    expect(dictionaries.map((item) => item.name), [
      'Japanese terms',
      'Frequency',
    ]);
    expect(dictionaries.first.category, 'terms');
    expect(dictionaries.first.description, 'Definitions');
    expect(parseRecommendedDictionaries(catalog, 'fr'), isEmpty);

    expect(
      recommendedDictionariesToInstall(dictionaries, [
        ' japanese TERMS ',
      ]).map((item) => item.name),
      ['Frequency'],
    );
  });
}
