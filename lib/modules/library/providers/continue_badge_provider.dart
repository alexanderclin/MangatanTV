import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/models/settings.dart';
import 'package:mangayomi/repositories/settings_repository.dart';

typedef ContinueBadges = ({bool language, bool source});

final continueBadgesProvider =
    NotifierProvider.family<ContinueBadgeSettings, ContinueBadges, ItemType>(
      ContinueBadgeSettings.new,
    );

class ContinueBadgeSettings extends Notifier<ContinueBadges> {
  ContinueBadgeSettings(this.itemType);

  final ItemType itemType;

  @override
  ContinueBadges build() => switch (itemType) {
    ItemType.manga => (
      language:
          settingsRepository.fieldOrNull(
            (s) => s.mangaContinueShowLanguageProperty(),
          ) ??
          false,
      source:
          settingsRepository.fieldOrNull(
            (s) => s.mangaContinueShowSourceProperty(),
          ) ??
          false,
    ),
    ItemType.novel => (
      language:
          settingsRepository.fieldOrNull(
            (s) => s.novelContinueShowLanguageProperty(),
          ) ??
          false,
      source:
          settingsRepository.fieldOrNull(
            (s) => s.novelContinueShowSourceProperty(),
          ) ??
          false,
    ),
    ItemType.anime => (language: false, source: false),
  };

  void setLanguage(bool value) {
    state = (language: value, source: state.source);
    settingsRepository.update((s) {
      switch (itemType) {
        case ItemType.manga:
          s.mangaContinueShowLanguage = value;
        case ItemType.novel:
          s.novelContinueShowLanguage = value;
        case ItemType.anime:
          break;
      }
    });
  }

  void setSource(bool value) {
    state = (language: state.language, source: value);
    settingsRepository.update((s) {
      switch (itemType) {
        case ItemType.manga:
          s.mangaContinueShowSource = value;
        case ItemType.novel:
          s.novelContinueShowSource = value;
        case ItemType.anime:
          break;
      }
    });
  }
}
