import 'dart:convert';

import 'package:crypto/crypto.dart';
import 'package:flutter/foundation.dart';
import 'package:hive/hive.dart';
import 'package:mangayomi/services/hoshidicts/hoshidicts_backend.dart';
import 'package:mangayomi/services/mining/dictionary_profile.dart';
import 'package:mangayomi/services/mining/jiten_reader_service.dart';
import 'package:mangayomi/services/mining/mining_preferences.dart';
import 'package:mangayomi/services/mining/renshuu_service.dart';

class RenshuuColoring extends ChangeNotifier {
  RenshuuColoring._();

  static final instance = RenshuuColoring._();
  static const _store = RenshuuSettingsStore();
  static const _boxName = 'renshuu_coloring';
  Future<void>? _loading;
  Future<void>? _refreshing;
  Set<JitenSurface> _surfaces = {};
  Map<String, int>? _vocabulary;
  DateTime? _lastRefresh;
  int _threshold = 70;
  int _accountRevision = 0;

  final _ranges = <String, Future<List<JitenWord>>>{};

  int get threshold => _threshold;
  DateTime? get lastRefresh => _lastRefresh;
  bool selectedFor(JitenSurface surface) => _surfaces.contains(surface);
  bool enabledFor(JitenSurface surface) =>
      _vocabulary != null &&
      selectedFor(surface) &&
      !JitenReaderSettings.instance.enabledFor(surface);

  Future<Box<dynamic>> _box() => Hive.isBoxOpen(_boxName)
      ? Future.value(Hive.box<dynamic>(_boxName))
      : Hive.openBox<dynamic>(_boxName);

  Future<void> initialize() => _loading ??= _load();

  Future<void> _load() async {
    try {
      await accountChanged();
    } catch (_) {
      // Lookup remains available when the local vocabulary cache is unavailable.
    }
  }

  String _fingerprint(String token) =>
      sha256.convert(utf8.encode(token)).toString();

  Future<void> accountChanged() async {
    final revision = ++_accountRevision;
    _vocabulary = null;
    _lastRefresh = null;
    _ranges.clear();
    final settings = await _store.read();
    if (revision != _accountRevision) return;
    if (settings == null) {
      if (Hive.isBoxOpen(_boxName)) {
        await Hive.box<dynamic>(_boxName).delete('vocabulary');
      }
      if (revision == _accountRevision) notifyListeners();
      return;
    }
    final box = await _box();
    if (revision != _accountRevision) return;
    final stored = box.get('settings');
    if (stored case {
      'surfaces': final List surfaces,
      'threshold': final int threshold,
    }) {
      _surfaces = JitenSurface.values
          .where((surface) => surfaces.contains(surface.name))
          .toSet();
      _threshold = threshold.clamp(1, 100);
    }
    final snapshot = box.get('vocabulary');
    if (snapshot
        case {
          'account': final String account,
          'updated': final int updated,
          'words': final Map words,
        }
        when account == _fingerprint(settings.token)) {
      _vocabulary = Map<String, int>.from(words);
      _lastRefresh = DateTime.fromMillisecondsSinceEpoch(updated);
    }
    notifyListeners();
  }

  Future<void> setEnabled(JitenSurface surface, bool enabled) async {
    final surfaces = {..._surfaces};
    if (enabled) {
      surfaces.add(surface);
    } else {
      surfaces.remove(surface);
    }
    await _saveSettings(surfaces, _threshold);
  }

  Future<void> setThreshold(int value) =>
      _saveSettings(_surfaces, value.clamp(1, 100));

  Future<void> _saveSettings(Set<JitenSurface> surfaces, int threshold) async {
    await (await _box()).put('settings', {
      'surfaces': surfaces.map((surface) => surface.name).toList(),
      'threshold': threshold,
    });
    _surfaces = surfaces;
    _threshold = threshold;
    _changed();
  }

  Future<void> refresh() =>
      _refreshing ??= _refresh().whenComplete(() => _refreshing = null);

  Future<void> _refresh() async {
    await initialize();
    final settings = await _store.read();
    if (settings == null) {
      throw const RenshuuException('Connect Renshuu first.');
    }
    final revision = _accountRevision;
    final words = await RenshuuService(token: settings.token).vocabulary();
    final now = DateTime.now();
    final box = await _box();
    if (revision != _accountRevision ||
        (await _store.read())?.token != settings.token) {
      return;
    }
    await box.put('vocabulary', {
      'account': _fingerprint(settings.token),
      'updated': now.millisecondsSinceEpoch,
      'words': words,
    });
    if (revision != _accountRevision ||
        (await _store.read())?.token != settings.token) {
      return;
    }
    _vocabulary = words;
    _lastRefresh = now;
    _changed();
  }

  void _changed() {
    _ranges.clear();
    notifyListeners();
  }

  Future<List<JitenWord>> ranges(String text) async {
    final vocabulary = _vocabulary;
    if (vocabulary == null || text.isEmpty) return const [];
    final pending =
        _ranges.remove(text) ?? _parse(text, vocabulary, _threshold);
    _ranges[text] = pending;
    if (_ranges.length > 256) _ranges.remove(_ranges.keys.first);
    try {
      return await pending;
    } catch (_) {
      if (identical(_ranges[text], pending)) _ranges.remove(text);
      return const [];
    }
  }

  Future<List<JitenWord>> _parse(
    String text,
    Map<String, int> vocabulary,
    int threshold,
  ) async {
    final active = await MiningPreferences.getActiveDictionaryProfile();
    final profile = active.languageCode == 'ja'
        ? active
        : (await MiningPreferences.getDictionaryProfiles())
                  .where((profile) => profile.languageCode == 'ja')
                  .firstOrNull ??
              const DictionaryProfile(id: '', name: 'Japanese');
    return renshuuUnknownRanges(
      text,
      vocabulary: vocabulary,
      threshold: threshold,
      lookup: (query) async {
        final results = await HoshidictsLookupBackend.instance.lookup(
          query,
          profile: profile,
          language: 'ja',
          scanLength: 20,
          maxResults: 8,
        );
        return [
          for (final result in results)
            (
              surface: result.matched,
              spelling: result.term.expression,
              reading: result.term.reading,
            ),
        ];
      },
    );
  }
}

typedef RenshuuTermMatch = ({String surface, String spelling, String reading});

final _japaneseRun = RegExp(
  r'[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー]+',
  unicode: true,
);

/// Walk dictionary matches in text order. Offsets stay in UTF-16 for Flutter
/// and the EPUB DOM. The dictionary supplies the lemma for inflected words.
Future<List<JitenWord>> renshuuUnknownRanges(
  String text, {
  required Map<String, int> vocabulary,
  required int threshold,
  required Future<List<RenshuuTermMatch>> Function(String) lookup,
}) async {
  final unknown = <JitenWord>[];
  for (final run in _japaneseRun.allMatches(text)) {
    for (var start = run.start; start < run.end;) {
      final window = String.fromCharCodes(
        text.substring(start, run.end).runes.take(20),
      );
      final matches = await lookup(window);
      RenshuuTermMatch? match;
      for (final candidate in matches) {
        if (candidate.surface.length > (match?.surface.length ?? 0) &&
            window.startsWith(candidate.surface)) {
          match = candidate;
        }
      }
      if (match == null) {
        start += window.runes.first > 0xffff ? 2 : 1;
        continue;
      }
      final end = start + match.surface.length;
      final key = renshuuVocabularyKey(match.spelling, match.reading);
      if ((vocabulary[key] ?? 0) < threshold) {
        unknown.add(JitenWord(start, end, const {0}));
      }
      start = end;
    }
  }
  return unknown;
}
