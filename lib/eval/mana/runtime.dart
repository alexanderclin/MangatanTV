import 'dart:async';
import 'dart:convert';
import 'dart:isolate';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:flutter/services.dart';
import 'package:flutter_qjs/flutter_qjs.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:http/http.dart' as http;
import 'package:mangayomi/models/source.dart';
import 'package:mangayomi/services/http/m_client.dart';

import 'crypto.dart';

class ManaRuntime {
  ManaRuntime(this.source, {http.Client? client})
    : _client = client ?? MClient.init(source: source.toMSource());

  static const _methods = [
    'GET',
    'HEAD',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS',
  ];
  static const _responseLimit = 64 * 1024 * 1024;
  static const _store = FlutterSecureStorage();
  static Future<List<String>>? _scripts;

  final Source source;
  final http.Client _client;
  final _timers = <int, Timer>{};
  final _transfers = <String, Completer<void>>{};
  final _bodies = <String, Uint8List>{};
  QuickJsRuntime2? _js;
  Future<Map<String, dynamic>>? _opening;
  int _nextBody = 0;
  int _bodyBytes = 0;
  int _hostCalls = 0;
  bool _closed = false;

  Future<Map<String, dynamic>> get metadata => _opening ??= _open();

  static Future<List<String>> _loadScripts() => Future.wait([
    for (final file in ['http.js', 'moment.min.js', 'host.js'])
      rootBundle.loadString('assets/mana/$file'),
  ]);

  Future<Map<String, dynamic>> _open() async {
    final code = source.sourceCode;
    if (code == null || code.trim().isEmpty) {
      throw const FormatException('The Mana package is empty.');
    }
    final scripts = await (_scripts ??= _loadScripts());
    if (_closed) throw StateError('The Mana source is closed.');
    final js = _js = _ManaJsRuntime();
    js.onMessage('mana.http', (dynamic args) => _reply(() => _http(args)));
    js.onMessage('mana.store', (dynamic args) => _reply(() => _storage(args)));
    js.onMessage('mana.timer', (dynamic args) {
      if (args case [final int id, ...final details]) {
        _timers.remove(id)?.cancel();
        if (details case [final num delay] when !_closed) {
          _timers[id] = Timer(
            Duration(milliseconds: delay.toInt().clamp(0, 120000)),
            () {
              _timers.remove(id);
              if (!_closed) js.evaluate('mangatanManaTimer($id)');
            },
          );
        }
      }
      return null;
    });
    _check(js.evaluate('globalThis.global = globalThis; void 0;'));
    for (final script in scripts) {
      _check(js.evaluate(script));
    }
    _check(js.evaluate('$code\n;void 0;', sourceUrl: 'mana-extension.js'));
    final result = _check(js.evaluate('mangatanStartMana()'));
    final info = jsonDecode(result) as Map<String, dynamic>;
    final params = jsonDecode(source.additionalParams ?? '{}');
    if (params is Map && params['id'] != null && params['id'] != info['id']) {
      throw const FormatException(
        'The Mana package ID does not match its repository.',
      );
    }
    return info;
  }

  Future<dynamic> call(String method, List<Object?> args) async {
    await metadata;
    final js = _js!;
    final call = _jsLiteral([method, args]);
    final result = js.evaluate('mangatanManaInvoke(...$call)');
    _check(result);
    final pending = result.rawResult as Future<dynamic>;
    final pump = Timer.periodic(const Duration(milliseconds: 10), (_) {
      if (!_closed) js.executePendingJob();
    });
    try {
      final reply = await pending.timeout(const Duration(seconds: 60));
      return jsonDecode(reply as String);
    } finally {
      pump.cancel();
    }
  }

  static String _jsLiteral(Object? value) =>
      jsonEncode(value)
          .replaceAll('\u2028', r'\u2028')
          .replaceAll('\u2029', r'\u2029');

  static String _check(JsEvalResult result) {
    if (result.isError) throw StateError(result.stringResult);
    return result.stringResult;
  }

  Future<String> _reply(FutureOr<Object?> Function() action) async {
    _hostCalls++;
    try {
      if (_closed) return jsonEncode({'error': 'The Mana source is closed.'});
      final value = await action();
      return jsonEncode({'value': value});
    } on TimeoutException {
      return jsonEncode({'error': 'The Mana request timed out.'});
    } catch (_) {
      return jsonEncode({
        'error': 'The Mana host could not complete the request.',
      });
    } finally {
      _hostCalls--;
      if (_closed && _hostCalls == 0) {
        // Let QuickJS deliver the final Dart Future before freeing its context.
        Timer.run(_disposeEngine);
      }
    }
  }

  Future<Object?> _storage(Object? args) async {
    if (args
        case [
          final String namespace,
          final String action,
          final String key,
          ...final rest,
        ]
        when namespace == 'objects' || namespace == 'secure') {
      final digest = sha256.convert(utf8.encode(key));
      final storageKey = 'mana.${source.id}.$namespace.$digest';
      switch (action) {
        case 'get':
          final value = await _store.read(key: storageKey);
          return value == null ? null : jsonDecode(value);
        case 'set':
          if (rest case [final Object? value]) {
            await _store.write(key: storageKey, value: jsonEncode(value));
            return null;
          }
        case 'remove':
          await _store.delete(key: storageKey);
          return null;
      }
    }
    throw const FormatException('Invalid Mana storage operation.');
  }

  Future<Object?> _http(Object? args) async {
    if (args is! Map || _closed) throw StateError('Mana HTTP is unavailable.');
    switch (args['operation']) {
      case 0:
        return _fetch(args);
      case 1:
        final bytes = _bodies[args['bodyID']];
        if (bytes == null) throw StateError('The response body has expired.');
        return {
          'value': args['reader'] == 1
              ? base64Encode(bytes)
              : utf8.decode(bytes, allowMalformed: true),
        };
      case 2:
        final released = _bodies.remove(args['bodyID']);
        _bodyBytes -= released?.length ?? 0;
        return null;
      case 3:
        _cancel(args['requestID']);
        return null;
      case 4:
        final bytes = base64Decode(args['value'] as String);
        return {'bodyID': _saveBody(bytes), 'sessionID': 'mangatan'};
      case 9:
        final spec = jsonDecode(args['spec'] as String) as Map<String, dynamic>;
        if (args['bodyID'] case final String id) {
          final decrypted = decryptManaBytes(spec, _bodies[id]!);
          return {'bodyID': _saveBody(decrypted), 'sessionID': 'mangatan'};
        }
        final bytes = base64Decode(args['value'] as String);
        return {'value': base64Encode(decryptManaBytes(spec, bytes))};
      case 10:
        final spec = jsonDecode(args['spec'] as String) as Map<String, dynamic>;
        final derived = await Isolate.run(() => deriveManaKey(spec));
        return {'value': derived};
      default:
        throw UnsupportedError('Unknown Mana HTTP operation.');
    }
  }

  Future<Object?> _fetch(Map args) async {
    if (args
        case {
          'url': final String url,
          'method': final int method,
          'requestID': final String id,
        }
        when method >= 0 && method < _methods.length) {
      final uri = Uri.parse(url);
      if (!{'https', 'http'}.contains(uri.scheme) || uri.host.isEmpty) {
        throw const FormatException('Expected an HTTP source URL.');
      }
      final abort = Completer<void>();
      _cancel(id);
      _transfers[id] = abort;
      final requestedTimeout = args['timeoutMs'];
      final timeout = Duration(
        milliseconds: requestedTimeout is num
            ? requestedTimeout.toInt().clamp(1, 60000)
            : 30000,
      );
      final timer = Timer(timeout, () => _cancel(id));
      try {
        final request = http.AbortableRequest(
          _methods[method],
          uri.removeFragment(),
          abortTrigger: abort.future,
        );
        if (args['headers'] case final Map headers) {
          request.headers.addAll(
            headers.map(
              (key, value) => MapEntry(key.toString(), value.toString()),
            ),
          );
        }
        if (args['body'] case final String text) {
          request.bodyBytes = args['bodyKind'] == 3
              ? base64Decode(text)
              : utf8.encode(text);
        }
        final response = await _client.send(request).timeout(timeout);
        final builder = BytesBuilder(copy: false);
        await for (final bytes in response.stream.timeout(timeout)) {
          if (builder.length + bytes.length > _responseLimit) {
            throw StateError('The Mana response is too large.');
          }
          builder.add(bytes);
        }
        if (_closed || abort.isCompleted) throw TimeoutException('Mana HTTP');
        return {
          'status': response.statusCode,
          'url': (response.request?.url ?? uri).toString(),
          'headers': response.headers,
          'bodyID': _saveBody(builder.takeBytes()),
          'sessionID': 'mangatan',
        };
      } finally {
        timer.cancel();
        if (_transfers[id] == abort) _transfers.remove(id);
      }
    }
    throw const FormatException('Invalid Mana HTTP request.');
  }

  String _saveBody(Uint8List bytes) {
    if (bytes.length + _bodyBytes > 2 * _responseLimit) {
      throw StateError('This Mana source retained too much response data.');
    }
    final id = '${++_nextBody}';
    _bodies[id] = bytes;
    _bodyBytes += bytes.length;
    return id;
  }

  void _cancel(Object? id) {
    final pending = _transfers.remove(id);
    pending?.complete();
  }

  void dispose() {
    _closed = true;
    for (final timer in _timers.values) {
      timer.cancel();
    }
    for (final pending in _transfers.values) {
      pending.complete();
    }
    _timers.clear();
    _transfers.clear();
    _bodies.clear();
    if (_hostCalls == 0) _disposeEngine();
  }

  void _disposeEngine() {
    if (_js case final js?) {
      js.executePendingJob();
      if (_hostCalls != 0) return;
      js.dispose();
      JavascriptRuntime.channelFunctionsRegistered.remove(
        js.getEngineInstanceId(),
      );
    }
    _js = null;
  }
}

class _ManaJsRuntime extends QuickJsRuntime2 {
  _ManaJsRuntime()
    : super(
        timeout: 5000,
        stackSize: 4 * 1024 * 1024,
        memoryLimit: 160 * 1024 * 1024,
      );

  @override
  void initChannelFunctions() {
    final handlers =
        JavascriptRuntime.channelFunctionsRegistered[getEngineInstanceId()] =
            {};
    final install =
        evaluate('(bridge) => { globalThis.sendMessage = bridge; }').rawResult
            as JSInvokable;
    try {
      install.invoke([
        (String channel, String message) =>
            handlers[channel]?.call(jsonDecode(message)),
      ]);
    } finally {
      install.free();
    }
  }
}
