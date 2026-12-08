import 'package:mangayomi/models/chapter.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/services/discovery/title_match.dart';
import 'package:mangayomi/utils/chapter_recognition.dart';

enum RedditDiscussionSearch { community, allReddit, series }

class RedditDiscussion {
  RedditDiscussion(Manga manga, Chapter chapter)
    : isAnime = manga.itemType == ItemType.anime,
      title = manga.name?.trim() ?? '',
      sourceTitle = manga.sourceTitle?.trim() ?? '',
      entryName = chapter.name?.trim() ?? '' {
    final (parsedSeason, parsedNumber) = ChapterRecognition()
        .rawSeasonAndNumber(title, entryName);
    final sourceNumber = normalizeSourceChapterNumber(chapter.chapterNumber);
    number = sourceNumber != null && sourceNumber >= 0
        ? sourceNumber
        : parsedNumber;
    final sourceSeason = manga.seasonNumber;
    season = !isAnime
        ? null
        : parsedSeason > 0
        ? parsedSeason
        : sourceSeason != null &&
              sourceSeason.isFinite &&
              sourceSeason > 0 &&
              sourceSeason == sourceSeason.truncateToDouble()
        ? sourceSeason.toInt()
        : _seasonInTitle(sourceTitle) ?? _seasonInTitle(title);
  }

  final bool isAnime;
  final String title;
  final String sourceTitle;
  final String entryName;
  late final double? number;
  late final int? season;

  String get community => isAnime ? 'anime' : 'manga';
  String get _unit => isAnime ? 'Episode' : 'Chapter';
  String? get _numberText => number == null || !number!.isFinite || number! < 0
      ? null
      : formatChapterNumberForDisplay(number!);

  String get entryLabel {
    final number = _numberText;
    final prefix = season == null ? '' : 'Season $season · ';
    return '$prefix${number != null
        ? '$_unit $number'
        : entryName.isEmpty
        ? _unit
        : entryName}';
  }

  Uri searchUrl(
    RedditDiscussionSearch search, {
    Iterable<String?> aliases = const [],
  }) {
    final titles = <String>{};
    for (final name in [title, sourceTitle, ...aliases.whereType<String>()]) {
      for (final variant in name.split(RegExp(r'\s+/\s+'))) {
        final normalized = normalizeTitle(variant);
        if (normalized.isNotEmpty) titles.add(normalized);
      }
    }
    final number = _numberText;
    final query = switch (search) {
      RedditDiscussionSearch.community => _communityQuery(titles, number),
      RedditDiscussionSearch.allReddit => [
        titles.firstOrNull ?? '',
        if (season != null) 'season $season',
        if (number != null) '$_unit $number' else normalizeTitle(entryName),
        'discussion',
      ].where((word) => word.isNotEmpty).join(' '),
      RedditDiscussionSearch.series => [
        if (titles.isNotEmpty) _titleTerms(titles),
        'discussion',
      ].join(' AND '),
    };
    return Uri.https(
      'www.reddit.com',
      search == RedditDiscussionSearch.community
          ? '/r/$community/search/'
          : '/search/',
      {
        'q': query,
        'type': 'posts',
        'sort': 'relevance',
        if (search == RedditDiscussionSearch.community) 'restrict_sr': '1',
      },
    );
  }

  String _communityQuery(Set<String> titles, String? number) {
    final numberTerms = <String>{};
    final seasonTerms = <String>{};
    if (number != null) {
      for (final label in isAnime ? ['episode', 'ep'] : ['chapter', 'ch']) {
        numberTerms.add('$label $number');
        if (number.length == 1) numberTerms.add('$label 0$number');
      }
      if (season case final int seasonNumber) {
        if (!number.contains('.')) {
          final paddedSeason = seasonNumber.toString().padLeft(2, '0');
          final padded = number.padLeft(2, '0');
          final compact = {
            's${paddedSeason}e$padded',
            's${seasonNumber}e$number',
          };
          numberTerms.addAll(compact);
          seasonTerms.addAll(compact);
        }
        if (seasonNumber > 1) {
          seasonTerms.addAll([
            'season $seasonNumber',
            's$seasonNumber',
            '${_ordinal(seasonNumber)} season',
            'dai $seasonNumber ki',
            '第$seasonNumber期',
          ]);
        } else {
          seasonTerms.clear();
        }
      }
    } else if (normalizeTitle(entryName).isNotEmpty) {
      numberTerms.add(normalizeTitle(entryName));
    }
    // Reddit ranks posts from every author, including fan threads that do not
    // use the bot's title template or the [DISC] tag.
    return [
      if (titles.isNotEmpty) _titleTerms(titles),
      if (numberTerms.isNotEmpty) _titleTerms(numberTerms),
      if (seasonTerms.isNotEmpty) _titleTerms(seasonTerms),
      if (numberTerms.isEmpty) 'discussion',
    ].join(' AND ');
  }
}

String _titleTerms(Set<String> terms) => terms.length == 1
    ? 'title:"${terms.single}"'
    : '(${terms.map((term) => 'title:"$term"').join(' OR ')})';

int? _seasonInTitle(String title) {
  final normalized = normalizeTitle(title);
  final match =
      RegExp(r'\b(?:season |s)(\d+)$').firstMatch(normalized) ??
      RegExp(r'\b(\d+)(?:st|nd|rd|th) season$').firstMatch(normalized);
  return int.tryParse(match?.group(1) ?? '');
}

String _ordinal(int number) {
  final suffix = number % 100 >= 11 && number % 100 <= 13
      ? 'th'
      : switch (number % 10) {
          1 => 'st',
          2 => 'nd',
          3 => 'rd',
          _ => 'th',
        };
  return '$number$suffix';
}
