import 'package:media_kit/media_kit.dart';

List<SubtitleTrack> distinctSubtitleTracks({
  required Iterable<SubtitleTrack> nativeTracks,
  required Iterable<SubtitleTrack> sourceTracks,
  required Iterable<SubtitleTrack> jimakuTracks,
  required Map<String, String> nativeExternalIds,
}) {
  final loadedExternalIds = nativeExternalIds.values.toSet();
  final seen = <SubtitleTrack>{};
  return [
    for (final track in nativeTracks)
      if (!loadedExternalIds.contains(track.id) && seen.add(track)) track,
    for (final track in sourceTracks)
      if (seen.add(track)) track,
    for (final track in jimakuTracks)
      if (seen.add(track)) track,
  ];
}

bool isSubtitleTrackSelected(
  SubtitleTrack option,
  SubtitleTrack active,
  Map<String, String> nativeExternalIds,
) {
  if (option.id == 'no') return active.id == 'no' || active.id == 'auto';
  return active == option ||
      (option.uri && nativeExternalIds[option.id] == active.id);
}

SubtitleTrack subtitleTrackForTap(
  SubtitleTrack option,
  SubtitleTrack active,
  Map<String, String> nativeExternalIds,
) {
  if (option.id != 'no' &&
      isSubtitleTrackSelected(option, active, nativeExternalIds)) {
    return SubtitleTrack.no();
  }
  return option;
}
