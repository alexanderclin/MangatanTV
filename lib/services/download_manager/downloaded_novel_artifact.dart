import 'dart:io';

import 'package:path/path.dart' as p;

File downloadedNovelEpub(Directory chapterDirectory) =>
    File(p.join(chapterDirectory.path, 'volume.epub'));

Future<void> saveDownloadedNovelEpub(
  Directory chapterDirectory,
  List<int> bytes,
) async {
  final file = downloadedNovelEpub(chapterDirectory);
  final partial = File('${file.path}.partial');
  await partial.writeAsBytes(bytes, flush: true);
  await partial.rename(file.path);
}
