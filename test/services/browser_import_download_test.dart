import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:mangayomi/services/browser_import_download.dart';
import 'package:path/path.dart' as p;

void main() {
  test('uses a safe unicode filename from the download response', () {
    expect(
      browserImportFilename(
        url: Uri.parse('https://example.org/download?id=26'),
        extensions: ['epub'],
        disposition: "attachment; filename*=UTF-8''..%2F%E6%9C%AC.EPUB",
      ),
      '本.EPUB',
    );
    expect(
      browserImportFilename(
        url: Uri.parse('https://example.org/download'),
        extensions: ['mkv'],
        disposition: 'attachment; filename="Episode"',
        mimeType: 'video/x-matroska',
      ),
      'Episode.mkv',
    );
  });

  test('rejects a different media type and HTML masquerading as EPUB', () {
    expect(
      browserImportFilename(
        url: Uri.parse('https://example.org/episode.mkv'),
        extensions: ['epub'],
        mimeType: 'video/x-matroska',
      ),
      isNull,
    );
    expect(
      browserImportFilename(
        url: Uri.parse('https://example.org/login.epub'),
        extensions: ['epub'],
        mimeType: 'text/html; charset=UTF-8',
      ),
      isNull,
    );
  });

  test(
    'streams a redirected file without forwarding browser cookies',
    () async {
      final origin = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
      final cdn = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
      final storage = await Directory.systemTemp.createTemp(
        'browser-import-test',
      );
      final client = HttpClient();
      addTearDown(() async {
        client.close(force: true);
        await origin.close(force: true);
        await cdn.close(force: true);
        await storage.delete(recursive: true);
      });

      final originUrl = Uri.parse('http://127.0.0.1:${origin.port}');
      final cdnUrl = Uri.parse('http://127.0.0.1:${cdn.port}/signed');
      final payload = List.filled(32 * 1024, 9);
      origin.listen((request) async {
        expect(
          request.headers.value(HttpHeaders.cookieHeader),
          'session=example',
        );
        expect(
          request.headers.value(HttpHeaders.refererHeader),
          '$originUrl/book',
        );
        await request.response.redirect(cdnUrl);
      });
      cdn.listen((request) async {
        expect(request.headers.value(HttpHeaders.cookieHeader), isNull);
        expect(request.headers.value(HttpHeaders.refererHeader), isNull);
        request.response
          ..headers.set(
            'content-disposition',
            'attachment; filename="Book.epub"',
          )
          ..contentLength = payload.length
          ..add(payload);
        await request.response.close();
      });

      final progress = <double?>[];
      final file = await downloadBrowserImport(
        client: client,
        url: originUrl.resolve('/download'),
        directory: storage,
        suggestedFilename: null,
        extensions: ['epub'],
        cookieHeader: (_) async => 'session=example',
        pageUrl: originUrl.resolve('/book#chapter'),
        onProgress: progress.add,
      );
      expect(p.basename(file.path), 'Book.epub');
      expect(await file.readAsBytes(), payload);
      expect(progress.first, 0);
      expect(progress.last, 1);
    },
  );

  test('removes the destination if the body was empty', () async {
    final server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
    final storage = await Directory.systemTemp.createTemp(
      'browser-import-test',
    );
    final client = HttpClient();
    addTearDown(() async {
      client.close(force: true);
      await server.close(force: true);
      await storage.delete(recursive: true);
    });
    server.listen((request) => request.response.close());
    await expectLater(
      downloadBrowserImport(
        client: client,
        url: Uri.parse('http://127.0.0.1:${server.port}/episode.mp4'),
        directory: storage,
        suggestedFilename: null,
        extensions: ['mp4'],
        cookieHeader: (_) async => '',
        onProgress: (_) {},
      ),
      throwsFormatException,
    );
    expect(await storage.list().toList(), isEmpty);
  });
}
