import 'package:flutter_test/flutter_test.dart';
import 'package:mangayomi/modules/anime/widgets/tv_subtitle_lookup.dart';
import 'package:mangayomi/services/mining/dictionary_profile.dart';
import 'package:mangayomi/services/mining/mining_models.dart';

void main() {
  test('text lookup survives unavailable video capture', () async {
    const profile = DictionaryProfile(id: 'japanese', name: 'Japanese');
    final result = await prepareTvSubtitleLookupContext(
      profile: Future.value(profile),
      miningContext: () => Future.error(StateError('capture unavailable')),
      subtitleText: '笹を食べる',
    );

    expect(result.$1, profile);
    expect(result.$2.sentence, '笹を食べる');
    expect(result.$2.mediaType, MiningMediaType.anime);
  });

  test('text lookup uses default profile when profile settings fail', () async {
    final result = await prepareTvSubtitleLookupContext(
      profile: Future.error(StateError('profile unavailable')),
      miningContext: () async => const MiningContext(sentence: '笹'),
      subtitleText: '笹',
    );

    expect(result.$1.id, 'mangatan-default');
    expect(result.$2.sentence, '笹');
  });
}
