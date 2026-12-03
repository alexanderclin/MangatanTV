import 'package:flutter_test/flutter_test.dart';
import 'package:media_kit/media_kit.dart';
import 'package:mangayomi/modules/anime/subtitle_track_options.dart';

void main() {
  test('Jimaku files appear once after mpv loads a native track for them', () {
    final jimaku = SubtitleTrack.uri(
      '/tmp/episode.srt',
      title: 'episode.srt',
      language: 'ja',
    );
    final otherJimaku = SubtitleTrack.uri(
      '/tmp/alternate.srt',
      title: 'alternate.srt',
      language: 'ja',
    );
    final nativeJimaku = SubtitleTrack('7', 'episode.srt', 'ja');
    final embedded = SubtitleTrack('2', 'English', 'en');
    final nativeIds = {jimaku.id: nativeJimaku.id};

    final options = distinctSubtitleTracks(
      nativeTracks: [embedded, nativeJimaku],
      sourceTracks: const [],
      jimakuTracks: [jimaku, otherJimaku],
      nativeExternalIds: nativeIds,
    );

    expect(options, [embedded, jimaku, otherJimaku]);
    expect(isSubtitleTrackSelected(jimaku, nativeJimaku, nativeIds), isTrue);
    expect(subtitleTrackForTap(jimaku, nativeJimaku, nativeIds).id, 'no');
    expect(
      subtitleTrackForTap(otherJimaku, nativeJimaku, nativeIds),
      otherJimaku,
    );
  });

  test('Off remains selected when subtitles are disabled', () {
    final off = SubtitleTrack.no();
    expect(isSubtitleTrackSelected(off, SubtitleTrack.auto(), {}), isTrue);
    expect(subtitleTrackForTap(off, off, {}).id, 'no');
  });
}
