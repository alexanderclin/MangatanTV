import 'dart:async';
import 'dart:io';

import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mangayomi/models/manga.dart';
import 'package:mangayomi/modules/library/providers/local_archive.dart';
import 'package:mangayomi/modules/widgets/tv_pill.dart';
import 'package:mangayomi/services/browser_import_download.dart';
import 'package:mangayomi/services/http/m_client.dart';
import 'package:mangayomi/utils/platform_utils.dart';
import 'package:material_ui/material_ui.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:shiori/shiori.dart';

const importBrowserLabel = 'Import from browser';

bool get canOpenImportBrowser =>
    !Platform.isLinux && (!Platform.isWindows || webViewEnvironment != null);

class ImportBrowserScreen extends ConsumerStatefulWidget {
  const ImportBrowserScreen({super.key, required this.itemType});

  final ItemType itemType;

  @override
  ConsumerState<ImportBrowserScreen> createState() =>
      _ImportBrowserScreenState();
}

class _ImportBrowserScreenState extends ConsumerState<ImportBrowserScreen> {
  final _address = TextEditingController();
  final _addressFocus = FocusNode();
  final _goFocus = FocusNode();
  InAppWebViewController? _browser;
  HttpClient? _downloadClient;
  Uri? _pageUrl;
  int? _percent;
  bool _importing = false;
  bool _cancelled = false;
  String? _status;

  List<String> get _extensions =>
      supportedLocalArchiveExtensions(widget.itemType);

  @override
  void initState() {
    super.initState();
    _addressFocus.onKeyEvent = _addressKey;
    _goFocus.onKeyEvent = (_, event) {
      if (isTv &&
          event is KeyDownEvent &&
          event.logicalKey == LogicalKeyboardKey.arrowUp) {
        _addressFocus.requestFocus();
        return KeyEventResult.handled;
      }
      return KeyEventResult.ignored;
    };
  }

  @override
  void dispose() {
    _downloadClient?.close(force: true);
    _address.dispose();
    _addressFocus.dispose();
    _goFocus.dispose();
    super.dispose();
  }

  void _openAddress() {
    final input = _address.text.trim();
    final url = Uri.tryParse(input.contains('://') ? input : 'https://$input');
    if (!isBrowserImportUrl(url)) {
      setState(() => _status = 'Enter a web address.');
      return;
    }
    _addressFocus.unfocus();
    if (browserImportFilename(url: url!, extensions: _extensions) != null) {
      unawaited(_download(url));
    } else {
      setState(() => _status = null);
      unawaited(
        _browser?.loadUrl(urlRequest: URLRequest(url: WebUri.uri(url))),
      );
    }
  }

  Future<void> _download(
    Uri? url, {
    String? filename,
    String? userAgent,
  }) async {
    if (!mounted || _downloadClient != null) return;
    if (!isBrowserImportUrl(url)) {
      setState(() => _status = 'This download requires a direct web link.');
      return;
    }
    final client = HttpClient()
      ..connectionTimeout = const Duration(seconds: 30);
    setState(() {
      _downloadClient = client;
      _status = 'Downloading…';
      _cancelled = false;
      _percent = null;
    });
    File? file;
    var imported = false;
    final pageUrl = _pageUrl;
    try {
      final storage = await getApplicationSupportDirectory();
      final cookies = CookieManager.instance(
        webViewEnvironment: webViewEnvironment,
      );
      file = await downloadBrowserImport(
        client: client,
        url: url!,
        directory: Directory(p.join(storage.path, 'browser-imports')),
        suggestedFilename: filename,
        extensions: _extensions,
        cookieHeader: (url) async {
          if (pageUrl != null && pageUrl.origin != url.origin) return '';
          final values = await cookies.getCookies(url: WebUri.uri(url));
          return values
              .map((cookie) => '${cookie.name}=${cookie.value}')
              .join('; ');
        },
        onProgress: (progress) {
          final percent = progress == null ? null : (progress * 100).floor();
          if (mounted && percent != _percent) {
            setState(() => _percent = percent);
          }
        },
        pageUrl: pageUrl,
        userAgent: userAgent,
      );
      if (!mounted || _cancelled) return;
      setState(() {
        _importing = true;
        _status = 'Importing…';
      });
      await ref.read(
        importArchivesFromPathsProvider(
          null,
          filePaths: [file.path],
          itemType: widget.itemType,
          init: true,
        ).future,
      );
      imported = true;
      if (mounted) {
        setState(() => _status = 'Imported ${p.basename(file!.path)}');
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _status = _cancelled
              ? 'Download cancelled.'
              : error is FormatException
              ? error.message
              : error is HttpException
              ? error.message
              : 'Could not ${_importing ? 'import this file' : 'download this file'}. Try again.';
        });
      }
    } finally {
      client.close(force: true);
      if (file != null && !imported) {
        try {
          await file.delete();
          await file.parent.delete();
        } on FileSystemException {
          // A cleanup failure should not hide the import result.
        }
      }
      if (mounted) {
        setState(() {
          _downloadClient = null;
          _importing = false;
        });
      }
    }
  }

  void _cancelDownload() {
    setState(() {
      _cancelled = true;
      _status = 'Download cancelled.';
    });
    _downloadClient?.close(force: true);
  }

  KeyEventResult _addressKey(FocusNode node, KeyEvent event) {
    if (!isTv || event is! KeyDownEvent) return KeyEventResult.ignored;
    if (tvIsSelectKey(event.logicalKey)) {
      unawaited(SystemChannels.textInput.invokeMethod<void>('TextInput.show'));
      return KeyEventResult.handled;
    }
    if (event.logicalKey == LogicalKeyboardKey.arrowDown) {
      _goFocus.requestFocus();
      return KeyEventResult.handled;
    }
    return KeyEventResult.ignored;
  }

  @override
  Widget build(BuildContext context) {
    final downloading = _downloadClient != null;
    return Scaffold(
      appBar: AppBar(title: const Text(importBrowserLabel)),
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: ShioriSpace.s12),
              child: Row(
                spacing: ShioriSpace.s8,
                children: [
                  IconButton(
                    tooltip: 'Previous page',
                    onPressed: () => _browser?.goBack(),
                    icon: const Icon(Icons.arrow_back_rounded),
                  ),
                  Expanded(
                    child: TextField(
                      autofocus: true,
                      controller: _address,
                      focusNode: _addressFocus,
                      keyboardType: TextInputType.url,
                      textInputAction: TextInputAction.go,
                      decoration: const InputDecoration(
                        labelText: 'Web address',
                      ),
                      onSubmitted: (_) => _openAddress(),
                    ),
                  ),
                  IconButton(
                    tooltip: 'Go',
                    focusNode: _goFocus,
                    onPressed: _openAddress,
                    icon: const Icon(Icons.arrow_forward_rounded),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(ShioriSpace.s8),
              child: Text(
                _status ??
                    'Download a file to import it · ${_extensions.map((ext) => '.$ext').join(', ')}',
                textAlign: TextAlign.center,
              ),
            ),
            if (downloading) ...[
              LinearProgressIndicator(
                value: _importing || _percent == null ? null : _percent! / 100,
              ),
              if (!_importing && !_cancelled)
                TextButton(
                  onPressed: _cancelDownload,
                  child: const Text('Cancel download'),
                ),
            ],
            Expanded(
              child: InAppWebView(
                webViewEnvironment: webViewEnvironment,
                initialSettings: InAppWebViewSettings(
                  useOnDownloadStart: true,
                  useShouldOverrideUrlLoading: true,
                  useOnNavigationResponse: Platform.isIOS || Platform.isMacOS,
                  supportMultipleWindows: false,
                  allowFileAccess: false,
                  allowContentAccess: false,
                ),
                onWebViewCreated: (browser) => _browser = browser,
                onUpdateVisitedHistory: (_, url, _) {
                  if (!mounted) return;
                  final page = url?.uriValue;
                  if (isBrowserImportUrl(page)) {
                    _pageUrl = page;
                    if (!_addressFocus.hasFocus) {
                      _address.text = page.toString();
                    }
                  }
                },
                onLoadStop: (browser, url) async {
                  if (mounted &&
                      isTv &&
                      !_addressFocus.hasFocus &&
                      isBrowserImportUrl(url?.uriValue)) {
                    await browser.requestFocus();
                  }
                },
                shouldOverrideUrlLoading: (_, action) async {
                  if (action.isForMainFrame == false) {
                    return NavigationActionPolicy.ALLOW;
                  }
                  final url = action.request.url?.uriValue;
                  if (!isBrowserImportUrl(url)) {
                    return NavigationActionPolicy.CANCEL;
                  }
                  if ((action.request.method ?? 'GET') == 'GET' &&
                      browserImportFilename(
                            url: url!,
                            extensions: _extensions,
                          ) !=
                          null) {
                    unawaited(_download(url));
                    return NavigationActionPolicy.CANCEL;
                  }
                  return NavigationActionPolicy.ALLOW;
                },
                onNavigationResponse: (_, navigation) async {
                  final response = navigation.response;
                  final url = response?.url?.uriValue;
                  if (navigation.isForMainFrame && isBrowserImportUrl(url)) {
                    final disposition = response?.headers?.entries
                        .where(
                          (header) =>
                              header.key.toLowerCase() == 'content-disposition',
                        )
                        .firstOrNull
                        ?.value;
                    final filename = browserImportFilename(
                      url: url!,
                      extensions: _extensions,
                      suggestedFilename: response?.suggestedFilename,
                      disposition: disposition,
                      mimeType: response?.mimeType,
                    );
                    if (filename != null ||
                        (disposition?.toLowerCase().startsWith('attachment') ??
                            false)) {
                      unawaited(_download(url, filename: filename));
                      return NavigationResponseAction.CANCEL;
                    }
                  }
                  return NavigationResponseAction.ALLOW;
                },
                onDownloadStarting: (_, request) {
                  final url = request.url.uriValue;
                  final filename = browserImportFilename(
                    url: url,
                    extensions: _extensions,
                    suggestedFilename: request.suggestedFilename,
                    disposition: request.contentDisposition,
                    mimeType: request.mimeType,
                  );
                  unawaited(
                    _download(
                      url,
                      filename: filename,
                      userAgent: request.userAgent,
                    ),
                  );
                  return DownloadStartResponse(
                    handled: true,
                    action: DownloadStartResponseAction.CANCEL,
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
