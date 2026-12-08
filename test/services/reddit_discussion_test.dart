import 'package:flutter_test/flutter_test.dart';
import 'package:mangayomi/models/chapter.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/services/reddit_discussion.dart';

void main() {
  Manga series(ItemType type, String name, {String? sourceTitle}) => Manga(
    name: name,
    sourceTitle: sourceTitle,
    itemType: type,
    status: Status.unknown,
    author: '',
    artist: '',
    description: '',
    genre: const [],
    imageUrl: '',
    lang: '',
    link: '',
    source: '',
    sourceId: null,
  );

  test('anime search keeps the selected season and accepts all authors', () {
    final discussion = RedditDiscussion(
      series(ItemType.anime, 'Frieren'),
      Chapter(mangaId: null, name: 'S02E03', chapterNumber: 3),
    );
    final url = discussion.searchUrl(
      RedditDiscussionSearch.community,
      aliases: ['Sousou no Frieren', '葬送のフリーレン'],
    );
    final query = url.queryParameters['q']!;
    expect(discussion.entryLabel, 'Season 2 · Episode 3');
    expect(url.host, 'www.reddit.com');
    expect(url.path, '/r/anime/search/');
    expect(query, contains('title:"episode 3"'));
    expect(query, contains('title:"s02e03"'));
    expect(query, contains('title:"season 2"'));
    expect(query, contains('title:"sousou no frieren"'));
    expect(query, contains('title:"葬送のフリーレン"'));
    expect(query, isNot(contains('author:')));
  });

  test('manga query keeps a fractional chapter without requiring DISC', () {
    final discussion = RedditDiscussion(
      series(ItemType.manga, 'Yotsuba&!', sourceTitle: 'Yotsubato! / よつばと！'),
      Chapter(mangaId: null, name: 'Ch. 42.5'),
    );
    final url = discussion.searchUrl(RedditDiscussionSearch.community);
    final query = url.queryParameters['q']!;
    expect(discussion.entryLabel, 'Chapter 42.5');
    expect(url.path, '/r/manga/search/');
    expect(query, contains('title:"chapter 42.5"'));
    expect(query, contains('title:"ch 42.5"'));
    expect(query, isNot(contains('title:"chapter 42"')));
    expect(query, contains('title:"yotsubato"'));
    expect(query, isNot(contains('[DISC]')));
  });

  test('broader and series search allow nonstandard titles and numbers', () {
    final discussion = RedditDiscussion(
      series(ItemType.anime, 'Sample 2nd Season'),
      Chapter(mangaId: null, name: 'Episode 4'),
    );
    final broader = discussion.searchUrl(RedditDiscussionSearch.allReddit);
    final titleOnly = discussion.searchUrl(RedditDiscussionSearch.series);
    expect(broader.path, '/search/');
    expect(broader.queryParameters['q'], contains('Episode 4'));
    expect(broader.queryParameters['q'], isNot(contains('title:')));
    expect(broader.queryParameters, isNot(contains('restrict_sr')));
    expect(titleOnly.queryParameters['q'], isNot(contains('Episode 4')));
  });

  test('an unnumbered special uses its name instead of episode zero', () {
    final discussion = RedditDiscussion(
      series(ItemType.anime, 'Sample'),
      Chapter(mangaId: null, name: 'Holiday Special', chapterNumber: -2),
    );
    final query = discussion
        .searchUrl(RedditDiscussionSearch.community)
        .queryParameters['q'];
    expect(discussion.entryLabel, 'Holiday Special');
    expect(query, contains('title:"holiday special"'));
    expect(query, isNot(contains('episode 0')));
  });
}
