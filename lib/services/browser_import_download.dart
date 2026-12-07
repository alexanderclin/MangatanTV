import 'dart:io';

import 'package:path/path.dart' as p;

bool isBrowserImportUrl(Uri? url) =>
    url != null &&
    (url.scheme == 'https' || url.scheme == 'http') &&
    url.host.isNotEmpty &&
    !url.host.contains(RegExp(r'\s')) &&
    url.userInfo.isEmpty;

const _mimeExtensions = {
  'application/epub+zip': 'epub',
  'application/vnd.comicbook+zip': 'cbz',
  'application/vnd.comicbook-rar': 'cbr',
  'application/zip': 'zip',
  'application/x-zip-compressed': 'zip',
  'application/vnd.rar': 'rar',
  'application/x-rar-compressed': 'rar',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/x-msvideo': 'avi',
  'video/x-flv': 'flv',
  'video/x-ms-wmv': 'wmv',
  'video/mpeg': 'mpeg',
  'video/x-matroska': 'mkv',
};

String? browserImportFilename({
  required Uri url,
  required List<String> extensions,
  String? disposition,
  String? suggestedFilename,
  String? mimeType,
}) {
  final type = mimeType?.split(';').first.trim().toLowerCase();
  if (type == 'text/html' ||
      type == 'application/xhtml+xml' ||
      type == 'application/json') {
    return null;
  }
  final names = [
    if (disposition != null) _dispositionFilename(disposition),
    suggestedFilename,
    if (url.pathSegments.isNotEmpty) url.pathSegments.last,
  ];
  for (final name in names.whereType<String>()) {
    final safeName = _safeFilename(name);
    if (extensions.any(
      (ext) => p.extension(safeName).toLowerCase() == '.$ext',
    )) {
      return safeName;
    }
  }
  final extension = _mimeExtensions[type];
  if (extension == null || !extensions.contains(extension)) return null;
  final stem = names
      .whereType<String>()
      .map(_safeFilename)
      .firstWhere((name) => name.isNotEmpty, orElse: () => 'Download');
  return '${p.basenameWithoutExtension(stem)}.$extension';
}

String? _dispositionFilename(String disposition) {
  final encoded = RegExp(
    r"(?:^|;)\s*filename\*\s*=\s*UTF-8'[^']*'([^;]+)",
    caseSensitive: false,
  ).firstMatch(disposition)?.group(1);
  if (encoded != null) {
    try {
      return Uri.decodeComponent(encoded.trim());
    } on FormatException {
      // Use the plain filename when an extended filename is malformed.
    } on ArgumentError {
      // An incomplete percent escape also makes the extended filename invalid.
    }
  }
  final plain = RegExp(
    r'(?:^|;)\s*filename\s*=\s*(?:"([^"]*)"|([^;]+))',
    caseSensitive: false,
  ).firstMatch(disposition);
  return plain?.group(1) ?? plain?.group(2)?.trim();
}

String _safeFilename(String name) {
  final basename = name.split(RegExp(r'[/\\]')).last;
  final safe = basename
      .replaceAll(RegExp(r'[:*?"<>|\x00-\x1f]'), '_')
      .replaceAll(RegExp(r'^[ .]+|[ .]+$'), '');
  // Windows reserves these names even with a file extension.
  return RegExp(
        r'^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)',
        caseSensitive: false,
      ).hasMatch(safe)
      ? '_$safe'
      : safe;
}

Future<File> downloadBrowserImport({
  required HttpClient client,
  required Uri url,
  required Directory directory,
  required String? suggestedFilename,
  required List<String> extensions,
  required Future<String> Function(Uri) cookieHeader,
  required void Function(double?) onProgress,
  String? userAgent,
  Uri? pageUrl,
}) async {
  if (!isBrowserImportUrl(url)) {
    throw const FormatException('This download requires a direct web link.');
  }
  var currentUrl = url;
  for (var redirects = 0; redirects <= 5; redirects++) {
    final request = await client.getUrl(currentUrl);
    request.followRedirects = false;
    if (userAgent != null && userAgent.isNotEmpty) {
      request.headers.set(HttpHeaders.userAgentHeader, userAgent);
    }
    // Apply the browser's cookies only to the download origin. A redirect to a
    // different host can use its own signed URL without receiving these cookies.
    if (currentUrl.origin == url.origin) {
      final cookies = await cookieHeader(currentUrl);
      if (cookies.isNotEmpty) {
        request.headers.set(HttpHeaders.cookieHeader, cookies);
      }
    }
    if (pageUrl != null &&
        isBrowserImportUrl(pageUrl) &&
        pageUrl.origin == currentUrl.origin) {
      request.headers.set(
        HttpHeaders.refererHeader,
        pageUrl.removeFragment().toString(),
      );
    }
    final response = await request.close().timeout(const Duration(seconds: 45));
    if (response.isRedirect) {
      final location = response.headers.value(HttpHeaders.locationHeader);
      final target = location == null ? null : currentUrl.resolve(location);
      if (target == null || !isBrowserImportUrl(target)) {
        throw const FormatException(
          'The download link redirected to an invalid address.',
        );
      }
      await response.listen(null).cancel();
      currentUrl = target;
      continue;
    }
    if (response.statusCode != HttpStatus.ok) {
      throw HttpException('The download returned HTTP ${response.statusCode}.');
    }
    final filename = browserImportFilename(
      url: currentUrl,
      extensions: extensions,
      disposition: response.headers.value('content-disposition'),
      suggestedFilename: suggestedFilename,
      mimeType: response.headers.contentType?.mimeType,
    );
    if (filename == null) {
      throw const FormatException('This file format cannot be imported here.');
    }

    await directory.create(recursive: true);
    final folder = await directory.createTemp('import-');
    final file = File(p.join(folder.path, filename));
    try {
      var received = 0;
      final total =
          response.compressionState ==
              HttpClientResponseCompressionState.decompressed
          ? -1
          : response.contentLength;
      onProgress(total > 0 ? 0 : null);
      final sink = file.openWrite();
      try {
        final stream = response.timeout(const Duration(seconds: 45)).map((
          bytes,
        ) {
          received += bytes.length;
          if (total > 0) onProgress((received / total).clamp(0.0, 1.0));
          return bytes;
        });
        await sink.addStream(stream);
      } finally {
        await sink.close();
      }
      if (received == 0 || (total >= 0 && received != total)) {
        throw const FormatException('The download was incomplete. Try again.');
      }
      return file;
    } catch (_) {
      if (await file.exists()) await file.delete();
      await folder.delete();
      rethrow;
    }
  }
  throw const FormatException('The download redirected too many times.');
}
