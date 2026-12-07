import 'dart:async';
import 'dart:typed_data';

import 'package:mangayomi/models/source.dart';
import 'package:mangayomi/repositories/source_repository.dart';

import 'service.dart';

const manaImageScheme = 'mana-image';
final _sessions = <int, _ImageSession>{};

Future<Uint8List> fetchManaImage(Uri reference) async {
  final id = int.tryParse(reference.queryParameters['source'] ?? '');
  final url = reference.queryParameters['url'];
  if (reference.scheme != manaImageScheme ||
      id == null ||
      url == null ||
      !{'https', 'http'}.contains(Uri.tryParse(url)?.scheme) ||
      !{'cover', 'page'}.contains(reference.host)) {
    throw const FormatException('Invalid Mana image link.');
  }
  final source = await sourceRepository.findByIdAsync(id);
  if (source == null ||
      source.sourceCodeLanguage != SourceCodeLanguage.mana ||
      source.isAdded != true) {
    throw StateError('Install the Mana source to load this image.');
  }
  var session = _sessions[id];
  if (session == null ||
      session.source.version != source.version ||
      session.source.sourceCode != source.sourceCode) {
    session = _sessions[id] = _ImageSession(source);
  }
  session.idle?.cancel();
  session.active++;
  try {
    return await session.service.fetchImage(
      url,
      cover: reference.host == 'cover',
    );
  } finally {
    if (--session.active == 0) {
      final current = session;
      current.idle = Timer(const Duration(seconds: 15), () {
        if (identical(_sessions[id], current)) _sessions.remove(id);
        current.service.dispose();
      });
    }
  }
}

class _ImageSession {
  _ImageSession(this.source) : service = ManaExtensionService(source);

  final Source source;
  final ManaExtensionService service;
  Timer? idle;
  int active = 0;
}
