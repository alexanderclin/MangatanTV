import 'dart:async';

import 'package:go_router/go_router.dart';
import 'package:mangayomi/models/chapter.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/modules/widgets/tv_menu.dart';
import 'package:mangayomi/repositories/track_repository.dart';
import 'package:mangayomi/services/anilist_discovery.dart';
import 'package:mangayomi/services/discovery/title_match.dart';
import 'package:mangayomi/services/external_browser.dart';
import 'package:mangayomi/services/reddit_discussion.dart';
import 'package:mangayomi/utils/platform_utils.dart';
import 'package:material_ui/material_ui.dart';

const redditDiscussionLabel = 'Reddit discussion';

Future<void> openRedditDiscussionMenu(
  BuildContext context,
  Manga manga,
  Chapter chapter,
) async {
  final discussion = RedditDiscussion(manga, chapter);
  final labels = [
    'Search r/${discussion.community}',
    'Broader search across Reddit',
    'Search by series title',
  ];
  final heading = '$redditDiscussionLabel · ${discussion.entryLabel}';
  final search = isTv
      ? await showTvMenu(
          context,
          title: heading,
          options: [for (final label in labels) TvMenuOption(label)],
        )
      : await showDialog<int>(
          context: context,
          builder: (context) => SimpleDialog(
            title: Text(heading),
            children: [
              for (final (index, label) in labels.indexed)
                SimpleDialogOption(
                  onPressed: () => Navigator.pop(context, index),
                  child: Text(label),
                ),
            ],
          ),
        );
  if (search == null || !context.mounted) return;

  final tracks = trackRepository.getAllByMangaId(manga.id);
  final localAliases = tracks.map((track) => track.title).whereType<String>();
  final lookup = discussion.sourceTitle.isNotEmpty
      ? discussion.sourceTitle
      : discussion.title;
  final catalogAliases = await _catalogAliases(manga.itemType, lookup);
  if (!context.mounted) return;
  final url = discussion.searchUrl(
    RedditDiscussionSearch.values[search],
    aliases: [...localAliases, ...catalogAliases],
  );
  if (!isTv && await ExternalBrowser.open(url.toString())) return;
  if (!context.mounted) return;
  await context.push<void>(
    '/mangawebview',
    extra: {'url': url.toString(), 'title': heading},
  );
}

Future<List<String?>> _catalogAliases(ItemType type, String title) async {
  if (title.isEmpty) return const [];
  try {
    final results = await fetchDiscoveryPage(
      itemType: type,
      search: title,
      sort: const ['SEARCH_MATCH'],
      perPage: 5,
    ).timeout(const Duration(seconds: 3));
    final key = normalizeTitle(title);
    final matches = results.where((result) {
      return [
        result.romaji,
        result.english,
        result.native,
      ].whereType<String>().any((name) => normalizeTitle(name) == key);
    }).toList();
    if (matches.length != 1) return const [];
    final result = matches.single;
    return [result.romaji, result.english, result.native];
  } catch (_) {
    // The local series title is enough to open a search during an outage.
    return const [];
  }
}
