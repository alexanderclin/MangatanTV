import 'dart:convert';
import 'dart:typed_data';

import 'package:crypto/crypto.dart';
import 'package:encrypt/encrypt.dart' as cipher;

Uint8List decryptManaBytes(Map<String, dynamic> spec, Uint8List bytes) {
  final gcm = spec['algorithm'] == 2;
  final padding = spec['padding'];
  final key = cipher.Key(_bytes(spec, 'key'));
  final iv = cipher.IV(_bytes(spec, 'iv'));
  final algorithm = cipher.AES(
    key,
    mode: gcm ? cipher.AESMode.gcm : cipher.AESMode.cbc,
    padding: gcm || padding == 0 ? 'PKCS7' : null,
  );
  final result = algorithm.decrypt(
    cipher.Encrypted(bytes),
    iv: iv,
    associatedData: spec['additionalData'] is String
        ? _bytes(spec, 'additionalData')
        : null,
  );
  if (padding != 1 || gcm) return result;
  var end = result.length;
  while (end > 0 && result[end - 1] == 0) {
    end--;
  }
  return Uint8List.sublistView(result, 0, end);
}

String deriveManaKey(Map<String, dynamic> spec) {
  final password = _bytes(spec, 'password');
  final salt = _bytes(spec, 'salt');
  if (spec['algorithm'] == 4) {
    final count = (spec['keySize'] as int) + (spec['ivSize'] as int);
    if (count < 1 || count > 48 || salt.length != 8) {
      throw const FormatException('Invalid OpenSSL key parameters.');
    }
    final bytes = BytesBuilder(copy: false);
    List<int> previous = const [];
    while (bytes.length < count) {
      previous = md5.convert([...previous, ...password, ...salt]).bytes;
      bytes.add(previous);
    }
    return base64Encode(Uint8List.sublistView(bytes.takeBytes(), 0, count));
  }

  final count = spec['length'] as int;
  final iterations = spec['iterations'] as int;
  if (count < 1 || count > 1024 || iterations < 1 || iterations > 10000000) {
    throw const FormatException('Invalid PBKDF2 parameters.');
  }
  final hash = switch (spec['hash']) {
    0 => sha1,
    1 => sha256,
    2 => sha512,
    _ => throw const FormatException('Unsupported PBKDF2 hash.'),
  };
  final hmac = Hmac(hash, password);
  final result = BytesBuilder(copy: false);
  for (var counter = 1; result.length < count; counter++) {
    final block = ByteData(4)..setUint32(0, counter, Endian.big);
    var digest = hmac.convert([...salt, ...block.buffer.asUint8List()]).bytes;
    final output = Uint8List.fromList(digest);
    for (var round = 1; round < iterations; round++) {
      digest = hmac.convert(digest).bytes;
      for (var index = 0; index < output.length; index++) {
        output[index] ^= digest[index];
      }
    }
    result.add(output);
  }
  return base64Encode(Uint8List.sublistView(result.takeBytes(), 0, count));
}

Uint8List _bytes(Map<String, dynamic> spec, String key) =>
    base64Decode(spec[key] as String);
