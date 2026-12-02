import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';

import 'package:http/http.dart' as http;
import 'package:mangayomi/modules/anime/widgets/subtitle_cue_list.dart';
import 'package:media_kit/media_kit.dart';

const _maxFileBytes = 8 * 1024 * 1024;

Future<List<AnimeSubtitleCue>> loadSecondarySubtitleCues(
  SubtitleTrack track, {
  Map<String, String> headers = const {},
}) async {
  if (track.data) {
    if (track.id.length > _maxFileBytes) {
      throw const FormatException('The subtitle is too large.');
    }
    return parseAnimeSubtitleContent(track.title ?? '', track.id);
  }
  final uri = Uri.tryParse(track.id);
  if (uri?.scheme == 'http' || uri?.scheme == 'https') {
    final client = http.Client();
    try {
      final response = await client
          .send(
            http.Request('GET', uri!)
              ..followRedirects = headers.isEmpty
              ..headers.addAll(headers),
          )
          .timeout(const Duration(seconds: 12));
      if (response.statusCode != HttpStatus.ok) {
        throw FormatException(
          'Subtitle server returned HTTP ${response.statusCode}.',
        );
      }
      final bytes = BytesBuilder(copy: false);
      await for (final chunk in response.stream.timeout(
        const Duration(seconds: 12),
      )) {
        if (bytes.length + chunk.length > _maxFileBytes) {
          throw const FormatException('The subtitle is too large.');
        }
        bytes.add(chunk);
      }
      return parseAnimeSubtitleContent(
        uri.path,
        utf8.decode(bytes.takeBytes()),
      );
    } finally {
      client.close();
    }
  }
  final file = File(uri?.scheme == 'file' ? uri!.toFilePath() : track.id);
  if (await file.length() > _maxFileBytes) {
    throw const FormatException('The subtitle is too large.');
  }
  return parseAnimeSubtitleContent(file.path, await file.readAsString());
}
