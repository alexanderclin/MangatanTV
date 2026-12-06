import 'dart:async';
import 'dart:io';

import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:mangayomi/services/http/m_client.dart' show webViewEnvironment;
import 'package:mangayomi/services/mining/jiten_reader_service.dart';
import 'package:material_ui/material_ui.dart';
import 'package:path/path.dart' as p;

/// The bundled Jiten popup, with Flutter controls for remotes and keyboards.
Future<bool?> showJitenReaderLookup(
  BuildContext context, {
  required JitenSurface surface,
  required List<String> passages,
  int offset = 0,
  bool withResume = false,
  void Function(String, int, int)? onHighlight,
}) => showDialog<bool>(
  context: context,
  builder: (_) => _JitenLookup(
    surface: surface,
    passages: passages,
    offset: offset,
    withResume: withResume,
    onHighlight: onHighlight,
  ),
);

class _JitenLookup extends StatefulWidget {
  const _JitenLookup({
    required this.surface,
    required this.passages,
    required this.offset,
    required this.withResume,
    this.onHighlight,
  });

  final JitenSurface surface;
  final List<String> passages;
  final int offset;
  final bool withResume;
  final void Function(String, int, int)? onHighlight;

  @override
  State<_JitenLookup> createState() => _JitenLookupState();
}

class _JitenLookupState extends State<_JitenLookup> {
  final _settings = JitenReaderSettings.instance;
  late final _doc = _lookupDocument;
  InAppWebViewController? _controller;
  int _line = 0;
  bool _started = false;
  bool _busy = true;
  bool _hasWord = false;
  String? _error;

  String get _passage => widget.passages[_line];

  bool _sameDocument(String url, Uri document) {
    final uri = Uri.tryParse(url);
    if (uri == null || uri.scheme != 'file' || uri.host.isNotEmpty) {
      return false;
    }
    try {
      return p.equals(uri.toFilePath(), document.toFilePath());
    } on UnsupportedError {
      return false;
    }
  }

  Future<void> _start(InAppWebViewController controller) async {
    if (_started || !mounted) return;
    _started = true;
    try {
      final script = await rootBundle.loadString(
        'assets/jiten_reader/reader.js',
      );
      if (!mounted) return;
      await controller.evaluateJavascript(source: script);
      if (!mounted) return;
      final result = await controller.callAsyncJavaScript(
        functionBody: 'await window.startMangatanJitenReader(highlight, true); return true;',
        arguments: {'highlight': _settings.highlightIPlusOne},
      );
      if (!mounted) return;
      if (result?.value != true) throw StateError('Unable to start Jiten');
      _controller = controller;
      await _selectPassage(widget.offset);
    } catch (_) {
      if (mounted) setState(() => _error = 'Could not start Jiten Reader.');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Future<void> _selectPassage(int offset) => _select(
    'return await window.setMangatanJitenQuote(text, offset);',
    {'text': _passage, 'offset': offset},
  );

  Future<void> _select(String function, Map<String, dynamic> arguments) async {
    final text = _passage;
    setState(() => _busy = true);
    try {
      final result = await _controller!.callAsyncJavaScript(
        functionBody: function,
        arguments: arguments,
      );
      if (!mounted) return;
      if (result?.error != null) throw StateError('Jiten lookup failed');
      final positions = result?.value;
      if (positions case [final num start, final num end]) {
        _hasWord = true;
        _error = null;
        widget.onHighlight?.call(text, start.toInt(), end.toInt());
      } else {
        _hasWord = false;
        _error = 'No Jiten words found in this passage.';
      }
    } catch (_) {
      if (mounted) _error = 'Could not look up this passage.';
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _move(int delta) {
    if (!_hasWord || _busy) return;
    unawaited(
      _select('return window.moveMangatanJitenQuote(delta);', {'delta': delta}),
    );
  }

  void _nextPassage() {
    setState(() => _line = (_line + 1) % widget.passages.length);
    unawaited(_selectPassage(0));
  }

  Future<void> _review(String rating) async {
    if (!_hasWord || _busy) return;
    await _controller?.callAsyncJavaScript(
      functionBody: 'window.reviewMangatanJitenQuote(rating);',
      arguments: {'rating': rating},
    );
  }

  @override
  Widget build(BuildContext context) => Shortcuts(
    shortcuts: const {
      SingleActivator(LogicalKeyboardKey.select): ActivateIntent(),
      SingleActivator(LogicalKeyboardKey.gameButtonA): ActivateIntent(),
    },
    child: _buildDialog(context),
  );

  Widget _buildDialog(BuildContext context) => Dialog(
    clipBehavior: Clip.antiAlias,
    child: SizedBox(
      width: 540,
      height: 530,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(8, 4, 8, 4),
            child: Wrap(
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                IconButton(
                  autofocus: true,
                  tooltip: 'Close Jiten Reader',
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.close),
                ),
                IconButton(
                  tooltip: 'Previous word',
                  onPressed: _hasWord && !_busy ? () => _move(-1) : null,
                  icon: const Icon(Icons.chevron_left),
                ),
                IconButton(
                  tooltip: 'Next word',
                  onPressed: _hasWord && !_busy ? () => _move(1) : null,
                  icon: const Icon(Icons.chevron_right),
                ),
                if (widget.passages.length > 1)
                  TextButton(
                    onPressed: _controller != null && !_busy
                        ? _nextPassage
                        : null,
                    child: const Text('Next line'),
                  ),
                PopupMenuButton<String>(
                  tooltip: 'Review word',
                  enabled: _hasWord && !_busy,
                  onSelected: _review,
                  itemBuilder: (_) => const [
                    PopupMenuItem(value: 'again', child: Text('Again')),
                    PopupMenuItem(value: 'hard', child: Text('Hard')),
                    PopupMenuItem(value: 'good', child: Text('Good')),
                    PopupMenuItem(value: 'easy', child: Text('Easy')),
                  ],
                ),
                if (widget.withResume)
                  TextButton(
                    onPressed: () => Navigator.pop(context, true),
                    child: const Text('Resume'),
                  ),
              ],
            ),
          ),
          if (_busy) const LinearProgressIndicator(),
          if (_error case final error?)
            Padding(padding: const EdgeInsets.all(8), child: Text(error)),
          Expanded(
            child: FutureBuilder<Uri>(
              future: _doc,
              builder: (context, snapshot) {
                if (snapshot.hasError) {
                  return const Center(
                    child: Text('Could not open Jiten Reader.'),
                  );
                }
                final document = snapshot.data;
                if (document == null) return const SizedBox.shrink();
                return InAppWebView(
                  webViewEnvironment: webViewEnvironment,
                  initialUrlRequest: URLRequest(
                    url: WebUri(document.toString()),
                  ),
                  initialSettings: InAppWebViewSettings(
                    useShouldOverrideUrlLoading: true,
                  ),
                  shouldOverrideUrlLoading: (_, navigation) async =>
                      _sameDocument(navigation.request.url.toString(), document)
                      ? NavigationActionPolicy.ALLOW
                      : NavigationActionPolicy.CANCEL,
                  onWebViewCreated: (controller) =>
                      controller.addJavaScriptHandler(
                        handlerName: 'jitenReaderRequest',
                        callback: (JavaScriptHandlerFunctionData data) async {
                          if (!mounted ||
                              !data.isMainFrame ||
                              !_sameDocument(
                                data.requestUrl.toString(),
                                document,
                              )) {
                            return null;
                          }
                          return _settings.handleReaderRequest(
                            data.args.firstOrNull,
                            surface: widget.surface,
                          );
                        },
                      ),
                  onLoadStop: (controller, url) async {
                    if (_sameDocument(url.toString(), document)) {
                      await _start(controller);
                    }
                  },
                );
              },
            ),
          ),
        ],
      ),
    ),
  );
}

final _lookupDocument = _writeLookupDocument();

Future<Uri> _writeLookupDocument() async {
  final directory = await Directory.systemTemp.createTemp('mangatan-jiten-');
  final file = File(p.join(directory.path, 'lookup.html'));
  await file.writeAsString('''<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { background: #222; color: #fff; margin: 0; padding: 12px; }
  main { font: 20px/1.6 sans-serif; white-space: pre-wrap; overflow-wrap: anywhere; }
</style></head><body><main id="reader-content"></main></body></html>''');
  return file.uri;
}
