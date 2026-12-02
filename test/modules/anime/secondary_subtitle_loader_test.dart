import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:mangayomi/modules/anime/utils/secondary_subtitle_loader.dart';
import 'package:mangayomi/modules/anime/widgets/subtitle_cue_list.dart';
import 'package:media_kit/media_kit.dart';

void main() {
  const subtitle = 'WEBVTT\n\n00:00:02.000 --> 00:00:04.000\nHello.\n';

  test('a translation track is timed independently', () async {
    final cues = await loadSecondarySubtitleCues(
      SubtitleTrack.data(subtitle, title: 'English'),
    );
    expect(cues.single.text, 'Hello.');
    expect(
      activeSubtitleCueIndex(
        cues: cues,
        playbackPosition: const Duration(milliseconds: 2200),
        subtitleDelayMs: 500,
      ),
      -1,
    );
    expect(
      activeSubtitleCueIndex(
        cues: cues,
        playbackPosition: const Duration(milliseconds: 2700),
        subtitleDelayMs: 500,
      ),
      0,
    );
  });

  test('reads a file URI containing spaces', () async {
    final directory = await Directory.systemTemp.createTemp(
      'secondary-subtitle',
    );
    addTearDown(() => directory.delete(recursive: true));
    final file = await File('${directory.path}/english track.vtt')
        .writeAsString(subtitle);
    final cues = await loadSecondarySubtitleCues(
      SubtitleTrack.uri(file.uri.toString()),
    );
    expect(cues.single.start, const Duration(seconds: 2));
  });
}
