import 'package:media_kit/media_kit.dart';

const bitmapSubtitleCodecs = <String>{
  'hdmv_pgs_subtitle',
  'dvd_subtitle',
  'dvb_subtitle',
  'xsub',
};

/// media_kit stores primary and secondary mpv text in the same list.
/// The secondary text has its own layer, so it must not enter the primary one.
List<String> primarySubtitleLines(List<String> lines) =>
    lines.isEmpty ? const [] : [lines.first];

bool isBitmapSubtitleCodec(String? codec) {
  return bitmapSubtitleCodecs.contains(codec?.trim().toLowerCase());
}

Future<String?> activeSubtitleCodec(Player player) async {
  final fallback = player.state.track.subtitle.codec;
  final platform = player.platform;
  if (platform is! NativePlayer) return fallback;
  try {
    final codec = await platform.getProperty('current-tracks/sub/codec');
    if (codec.trim().isNotEmpty) return codec.trim();
  } catch (_) {}
  return fallback;
}

Future<bool> updateNativeSubtitleVisibility(
  Player player, {
  bool visible = true,
}) async {
  final bitmap = isBitmapSubtitleCodec(await activeSubtitleCodec(player));
  final platform = player.platform;
  if (platform is NativePlayer) {
    await platform.setProperty(
      'sub-visibility',
      bitmap && visible ? 'yes' : 'no',
    );
  }
  return bitmap;
}
