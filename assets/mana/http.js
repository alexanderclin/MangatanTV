var ManaHTTP = (() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/types.js
  var require_types = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/types.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.responseExport = exports.imageDispatch = exports.BodyReader = exports.KeyHash = exports.CipherPadding = exports.CryptoAlgorithm = exports.BridgeOperation = exports.RateLimitAction = exports.OutcomeKind = exports.HttpBodyKind = exports.HttpMethod = exports.RequestOrigin = void 0;
      exports.bridge = bridge;
      var RequestOrigin;
      (function(RequestOrigin2) {
        RequestOrigin2[RequestOrigin2["General"] = 0] = "General";
        RequestOrigin2[RequestOrigin2["Cover"] = 1] = "Cover";
        RequestOrigin2[RequestOrigin2["Page"] = 2] = "Page";
      })(RequestOrigin || (exports.RequestOrigin = RequestOrigin = {}));
      var HttpMethod;
      (function(HttpMethod2) {
        HttpMethod2[HttpMethod2["Get"] = 0] = "Get";
        HttpMethod2[HttpMethod2["Head"] = 1] = "Head";
        HttpMethod2[HttpMethod2["Post"] = 2] = "Post";
        HttpMethod2[HttpMethod2["Put"] = 3] = "Put";
        HttpMethod2[HttpMethod2["Patch"] = 4] = "Patch";
        HttpMethod2[HttpMethod2["Delete"] = 5] = "Delete";
        HttpMethod2[HttpMethod2["Options"] = 6] = "Options";
      })(HttpMethod || (exports.HttpMethod = HttpMethod = {}));
      var HttpBodyKind;
      (function(HttpBodyKind2) {
        HttpBodyKind2[HttpBodyKind2["Json"] = 0] = "Json";
        HttpBodyKind2[HttpBodyKind2["Form"] = 1] = "Form";
        HttpBodyKind2[HttpBodyKind2["Text"] = 2] = "Text";
        HttpBodyKind2[HttpBodyKind2["Bytes"] = 3] = "Bytes";
      })(HttpBodyKind || (exports.HttpBodyKind = HttpBodyKind = {}));
      var OutcomeKind;
      (function(OutcomeKind2) {
        OutcomeKind2[OutcomeKind2["Response"] = 0] = "Response";
        OutcomeKind2[OutcomeKind2["Error"] = 1] = "Error";
      })(OutcomeKind || (exports.OutcomeKind = OutcomeKind = {}));
      var RateLimitAction;
      (function(RateLimitAction2) {
        RateLimitAction2[RateLimitAction2["Allow"] = 0] = "Allow";
        RateLimitAction2[RateLimitAction2["Wait"] = 1] = "Wait";
      })(RateLimitAction || (exports.RateLimitAction = RateLimitAction = {}));
      var BridgeOperation;
      (function(BridgeOperation2) {
        BridgeOperation2[BridgeOperation2["Fetch"] = 0] = "Fetch";
        BridgeOperation2[BridgeOperation2["Read"] = 1] = "Read";
        BridgeOperation2[BridgeOperation2["Release"] = 2] = "Release";
        BridgeOperation2[BridgeOperation2["Cancel"] = 3] = "Cancel";
        BridgeOperation2[BridgeOperation2["CreateBody"] = 4] = "CreateBody";
        BridgeOperation2[BridgeOperation2["RetainBody"] = 5] = "RetainBody";
        BridgeOperation2[BridgeOperation2["Invalidate"] = 6] = "Invalidate";
        BridgeOperation2[BridgeOperation2["BeginOperation"] = 7] = "BeginOperation";
        BridgeOperation2[BridgeOperation2["EndOperation"] = 8] = "EndOperation";
        BridgeOperation2[BridgeOperation2["Decrypt"] = 9] = "Decrypt";
        BridgeOperation2[BridgeOperation2["DeriveKey"] = 10] = "DeriveKey";
      })(BridgeOperation || (exports.BridgeOperation = BridgeOperation = {}));
      var CryptoAlgorithm;
      (function(CryptoAlgorithm2) {
        CryptoAlgorithm2[CryptoAlgorithm2["AesCtr"] = 0] = "AesCtr";
        CryptoAlgorithm2[CryptoAlgorithm2["AesCbc"] = 1] = "AesCbc";
        CryptoAlgorithm2[CryptoAlgorithm2["AesGcm"] = 2] = "AesGcm";
        CryptoAlgorithm2[CryptoAlgorithm2["Xor"] = 3] = "Xor";
        CryptoAlgorithm2[CryptoAlgorithm2["EvpBytesToKey"] = 4] = "EvpBytesToKey";
        CryptoAlgorithm2[CryptoAlgorithm2["Pbkdf2"] = 5] = "Pbkdf2";
      })(CryptoAlgorithm || (exports.CryptoAlgorithm = CryptoAlgorithm = {}));
      var CipherPadding;
      (function(CipherPadding2) {
        CipherPadding2[CipherPadding2["Pkcs7"] = 0] = "Pkcs7";
        CipherPadding2[CipherPadding2["Zero"] = 1] = "Zero";
        CipherPadding2[CipherPadding2["None"] = 2] = "None";
      })(CipherPadding || (exports.CipherPadding = CipherPadding = {}));
      var KeyHash;
      (function(KeyHash2) {
        KeyHash2[KeyHash2["Sha1"] = 0] = "Sha1";
        KeyHash2[KeyHash2["Sha256"] = 1] = "Sha256";
        KeyHash2[KeyHash2["Sha512"] = 2] = "Sha512";
      })(KeyHash || (exports.KeyHash = KeyHash = {}));
      var BodyReader;
      (function(BodyReader2) {
        BodyReader2[BodyReader2["Text"] = 0] = "Text";
        BodyReader2[BodyReader2["Base64"] = 1] = "Base64";
        BodyReader2[BodyReader2["Bytes"] = 2] = "Bytes";
      })(BodyReader || (exports.BodyReader = BodyReader = {}));
      exports.imageDispatch = /* @__PURE__ */ Symbol.for("mana.http.image.v1");
      exports.responseExport = /* @__PURE__ */ Symbol.for("mana.http.response.v1");
      function bridge() {
        const value = globalThis.__manaHTTPBridge;
        if (!value) {
          throw new Error("Mana HTTP host adapter is not installed");
        }
        return value;
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/headers.js
  var require_headers = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/headers.js"(exports) {
      "use strict";
      var _a;
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.HttpHeaders = void 0;
      var reservedNames = /* @__PURE__ */ new Map();
      function validate(name, value) {
        if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name) || /[\r\n]/.test(value)) {
          throw new TypeError("Invalid HTTP header");
        }
      }
      function findKey(headers, name) {
        const normalized = name.toLowerCase();
        const keys = Object.keys(headers);
        for (let index = keys.length - 1; index >= 0; index--) {
          if (keys[index].toLowerCase() === normalized) {
            return keys[index];
          }
        }
      }
      var HttpHeaders = class _HttpHeaders {
        constructor(initial = {}) {
          this.setAll(initial instanceof _HttpHeaders ? initial.toJSON() : initial);
        }
        get(name) {
          const key = findKey(this, name);
          return key === void 0 || this[key] === void 0 ? null : String(this[key]);
        }
        has(name) {
          return this.get(name) !== null;
        }
        set(name, value) {
          var _a2;
          const normalized = name.toLowerCase();
          const text = String(value);
          validate(name, text);
          this.delete(name);
          const key = (_a2 = reservedNames.get(normalized)) !== null && _a2 !== void 0 ? _a2 : normalized;
          Object.defineProperty(this, key, {
            value: text,
            writable: true,
            enumerable: true,
            configurable: true
          });
          return this;
        }
        setAll(headers) {
          for (const [key, value] of Object.entries(headers)) {
            this.set(key, value);
          }
          return this;
        }
        delete(name) {
          const normalized = name.toLowerCase();
          for (const key of Object.keys(this)) {
            if (key.toLowerCase() === normalized) {
              delete this[key];
            }
          }
          return this;
        }
        entries() {
          return Object.entries(this.toJSON())[Symbol.iterator]();
        }
        toJSON() {
          return Object.fromEntries(Object.entries(this).filter(([, value]) => value !== void 0).map(([name, value]) => {
            const text = String(value);
            validate(name, text);
            return [name.toLowerCase(), text];
          }));
        }
      };
      exports.HttpHeaders = HttpHeaders;
      var descriptors = new Map([
        ...Object.entries(Object.getOwnPropertyDescriptors(Object.prototype)),
        ...Object.entries(Object.getOwnPropertyDescriptors(HttpHeaders.prototype))
      ]);
      for (const [name, descriptor] of descriptors) {
        const alias = name.replace(/[a-z]/, (letter) => letter.toUpperCase());
        reservedNames.set(name.toLowerCase(), alias);
        Object.defineProperty(HttpHeaders.prototype, name, {
          configurable: true,
          get: (_a = descriptor.get) !== null && _a !== void 0 ? _a : (() => descriptor.value),
          set(value) {
            this.set(name, value);
          }
        });
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/body.js
  var require_body = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/body.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.Body = void 0;
      exports.snapshot = snapshot;
      exports.copyBody = copyBody;
      exports.encodeBase64 = encodeBase64;
      exports.decodeBase64 = decodeBase64;
      exports.queryString = queryString;
      exports.wireBody = wireBody;
      var types_1 = require_types();
      function snapshot(value) {
        return value === void 0 ? value : JSON.parse(JSON.stringify(value));
      }
      function copyBody(body) {
        return (body === null || body === void 0 ? void 0 : body.kind) === types_1.HttpBodyKind.Bytes ? exports.Body.bytes(body.value, body.contentType) : snapshot(body);
      }
      exports.Body = {
        json(value) {
          return {
            kind: types_1.HttpBodyKind.Json,
            value: snapshot(value),
            contentType: "application/json"
          };
        },
        form(value) {
          return {
            kind: types_1.HttpBodyKind.Form,
            value: snapshot(value),
            contentType: "application/x-www-form-urlencoded"
          };
        },
        text(value, contentType = "text/plain; charset=utf-8") {
          return { kind: types_1.HttpBodyKind.Text, value, contentType };
        },
        bytes(value, contentType = "application/octet-stream") {
          return {
            kind: types_1.HttpBodyKind.Bytes,
            value: new Uint8Array(value),
            contentType
          };
        }
      };
      var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      var encodeTable = new Uint8Array(64);
      var decodeTable = new Int8Array(128).fill(-1);
      for (let i = 0; i < alphabet.length; i++) {
        encodeTable[i] = alphabet.charCodeAt(i);
        decodeTable[alphabet.charCodeAt(i)] = i;
      }
      var encodeChunk = 16384;
      function encodeBase64(data) {
        const parts = [];
        const chars = new Uint8Array(encodeChunk);
        const full = data.length - data.length % 3;
        let c = 0;
        const flush = () => {
          parts.push(String.fromCharCode.apply(null, chars.subarray(0, c)));
          c = 0;
        };
        for (let i = 0; i < full; i += 3) {
          const n = data[i] << 16 | data[i + 1] << 8 | data[i + 2];
          chars[c++] = encodeTable[n >>> 18];
          chars[c++] = encodeTable[n >>> 12 & 63];
          chars[c++] = encodeTable[n >>> 6 & 63];
          chars[c++] = encodeTable[n & 63];
          if (c === encodeChunk) {
            flush();
          }
        }
        const rest = data.length - full;
        if (rest > 0) {
          const n = data[full] << 16 | (rest === 2 ? data[full + 1] << 8 : 0);
          chars[c++] = encodeTable[n >>> 18];
          chars[c++] = encodeTable[n >>> 12 & 63];
          chars[c++] = rest === 2 ? encodeTable[n >>> 6 & 63] : 61;
          chars[c++] = 61;
        }
        if (c > 0) {
          flush();
        }
        return parts.join("");
      }
      function decodeBase64(value) {
        const length = value.length;
        if (length % 4 !== 0) {
          throw new TypeError("Invalid Base64");
        }
        const padding = length > 0 && value.charCodeAt(length - 1) === 61 ? value.charCodeAt(length - 2) === 61 ? 2 : 1 : 0;
        const out = new Uint8Array(length / 4 * 3 - padding);
        const quads = padding > 0 ? length - 4 : length;
        let p = 0;
        for (let i = 0; i < quads; i += 4) {
          const w = value.charCodeAt(i);
          const x = value.charCodeAt(i + 1);
          const y = value.charCodeAt(i + 2);
          const z = value.charCodeAt(i + 3);
          const a = w < 128 ? decodeTable[w] : -1;
          const b = x < 128 ? decodeTable[x] : -1;
          const c = y < 128 ? decodeTable[y] : -1;
          const d = z < 128 ? decodeTable[z] : -1;
          if ((a | b | c | d) < 0) {
            throw new TypeError("Invalid Base64");
          }
          const n = a << 18 | b << 12 | c << 6 | d;
          out[p++] = n >>> 16;
          out[p++] = n >>> 8;
          out[p++] = n;
        }
        if (padding > 0) {
          const w = value.charCodeAt(quads);
          const x = value.charCodeAt(quads + 1);
          const y = value.charCodeAt(quads + 2);
          const a = w < 128 ? decodeTable[w] : -1;
          const b = x < 128 ? decodeTable[x] : -1;
          const c = padding === 1 ? y < 128 ? decodeTable[y] : -1 : 0;
          if ((a | b | c) < 0) {
            throw new TypeError("Invalid Base64");
          }
          const n = a << 18 | b << 12 | c << 6;
          out[p++] = n >>> 16;
          if (padding === 1) {
            out[p++] = n >>> 8;
          }
        }
        return out;
      }
      function queryString(params, form = false) {
        const escape = (value) => {
          const encoded = encodeURIComponent(String(value)).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
          return form ? encoded.replace(/%20/g, "+") : encoded;
        };
        return Object.entries(params).flatMap(([key, value]) => (Array.isArray(value) ? value : [value]).map((item) => `${escape(key)}=${escape(item)}`)).join("&");
      }
      function wireBody(body, binary = false) {
        if (!body) {
          return void 0;
        }
        switch (body.kind) {
          case types_1.HttpBodyKind.Json:
            return JSON.stringify(body.value);
          case types_1.HttpBodyKind.Form:
            return queryString(body.value, true);
          case types_1.HttpBodyKind.Text:
            return String(body.value);
          case types_1.HttpBodyKind.Bytes:
            return binary ? body.value : encodeBase64(body.value);
          default:
            throw new TypeError("Unknown HTTP body kind");
        }
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/encoding.js
  var require_encoding = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/encoding.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.encodeUTF8 = encodeUTF8;
      exports.decodeUTF8 = decodeUTF8;
      function encodeUTF8(value) {
        return Buffer.from(value, "utf8");
      }
      function decodeUTF8(bytes) {
        const text = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("utf8");
        return text.charCodeAt(0) === 65279 ? text.slice(1) : text;
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/aes-ctr.js
  var require_aes_ctr = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/aes-ctr.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.aesCtrInPlace = aesCtrInPlace;
      var tables;
      function aesTables() {
        if (tables) {
          return tables;
        }
        const xtime = (x) => (x << 1 ^ (x & 128 ? 27 : 0)) & 255;
        const exp = new Uint8Array(256);
        const log = new Uint8Array(256);
        for (let i = 0, x = 1; i < 255; i++) {
          exp[i] = x;
          log[x] = i;
          x ^= xtime(x);
        }
        const sbox = new Uint8Array(256);
        const t0 = new Int32Array(256);
        const t1 = new Int32Array(256);
        const t2 = new Int32Array(256);
        const t3 = new Int32Array(256);
        for (let a = 0; a < 256; a++) {
          const inverse = a === 0 ? 0 : exp[(255 - log[a]) % 255];
          let s = inverse;
          for (let shift = 1; shift < 5; shift++) {
            s ^= (inverse << shift | inverse >>> 8 - shift) & 255;
          }
          s ^= 99;
          sbox[a] = s;
          const s2 = xtime(s);
          const word = s2 << 24 | s << 16 | s << 8 | s2 ^ s;
          t0[a] = word;
          t1[a] = word >>> 8 | word << 24;
          t2[a] = word >>> 16 | word << 16;
          t3[a] = word >>> 24 | word << 8;
        }
        tables = { sbox, t0, t1, t2, t3 };
        return tables;
      }
      function expandKey(key, sbox) {
        const words = key.length / 4;
        const schedule = new Int32Array((words + 7) * 4);
        const sub = (t) => sbox[t >>> 24] << 24 | sbox[t >>> 16 & 255] << 16 | sbox[t >>> 8 & 255] << 8 | sbox[t & 255];
        let rcon = 1;
        for (let i = 0; i < schedule.length; i++) {
          if (i < words) {
            schedule[i] = key[i * 4] << 24 | key[i * 4 + 1] << 16 | key[i * 4 + 2] << 8 | key[i * 4 + 3];
            continue;
          }
          let t = schedule[i - 1];
          if (i % words === 0) {
            t = sub(t << 8 | t >>> 24) ^ rcon << 24;
            rcon = (rcon << 1 ^ (rcon & 128 ? 27 : 0)) & 255;
          } else if (words > 6 && i % words === 4) {
            t = sub(t);
          }
          schedule[i] = schedule[i - words] ^ t;
        }
        return schedule;
      }
      function increment(counter, length) {
        for (let i = 15, bits = length; i >= 0 && bits > 0; i--, bits -= 8) {
          const mask = bits >= 8 ? 255 : (1 << bits) - 1;
          const next = (counter[i] & mask) + 1 & mask;
          counter[i] = counter[i] & ~mask | next;
          if (next !== 0) {
            return;
          }
        }
      }
      function aesCtrInPlace(data, key, initialCounter, length) {
        const { sbox, t0, t1, t2, t3 } = aesTables();
        const rk = expandKey(key, sbox);
        const rounds = rk.length / 4 - 1;
        const counter = new Uint8Array(initialCounter);
        const stream = new Uint8Array(16);
        for (let offset = 0; offset < data.length; offset += 16) {
          let s0 = (counter[0] << 24 | counter[1] << 16 | counter[2] << 8 | counter[3]) ^ rk[0];
          let s1 = (counter[4] << 24 | counter[5] << 16 | counter[6] << 8 | counter[7]) ^ rk[1];
          let s2 = (counter[8] << 24 | counter[9] << 16 | counter[10] << 8 | counter[11]) ^ rk[2];
          let s3 = (counter[12] << 24 | counter[13] << 16 | counter[14] << 8 | counter[15]) ^ rk[3];
          for (let round = 1, k = 4; round < rounds; round++, k += 4) {
            const n0 = t0[s0 >>> 24] ^ t1[s1 >>> 16 & 255] ^ t2[s2 >>> 8 & 255] ^ t3[s3 & 255] ^ rk[k];
            const n1 = t0[s1 >>> 24] ^ t1[s2 >>> 16 & 255] ^ t2[s3 >>> 8 & 255] ^ t3[s0 & 255] ^ rk[k + 1];
            const n2 = t0[s2 >>> 24] ^ t1[s3 >>> 16 & 255] ^ t2[s0 >>> 8 & 255] ^ t3[s1 & 255] ^ rk[k + 2];
            s3 = t0[s3 >>> 24] ^ t1[s0 >>> 16 & 255] ^ t2[s1 >>> 8 & 255] ^ t3[s2 & 255] ^ rk[k + 3];
            s0 = n0;
            s1 = n1;
            s2 = n2;
          }
          const last = rounds * 4;
          const out = [s0, s1, s2, s3];
          for (let column = 0; column < 4; column++) {
            const word = (sbox[out[column] >>> 24] << 24 | sbox[out[column + 1 & 3] >>> 16 & 255] << 16 | sbox[out[column + 2 & 3] >>> 8 & 255] << 8 | sbox[out[column + 3 & 3] & 255]) ^ rk[last + column];
            stream[column * 4] = word >>> 24;
            stream[column * 4 + 1] = word >>> 16 & 255;
            stream[column * 4 + 2] = word >>> 8 & 255;
            stream[column * 4 + 3] = word & 255;
          }
          const end = Math.min(16, data.length - offset);
          for (let i = 0; i < end; i++) {
            data[offset + i] ^= stream[i];
          }
          increment(counter, length);
        }
        return data;
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/crypto.js
  var require_crypto = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/crypto.js"(exports) {
      "use strict";
      var __awaiter = exports && exports.__awaiter || function(thisArg, _arguments, P, generator) {
        function adopt(value) {
          return value instanceof P ? value : new P(function(resolve) {
            resolve(value);
          });
        }
        return new (P || (P = Promise))(function(resolve, reject) {
          function fulfilled(value) {
            try {
              step(generator.next(value));
            } catch (e) {
              reject(e);
            }
          }
          function rejected(value) {
            try {
              step(generator["throw"](value));
            } catch (e) {
              reject(e);
            }
          }
          function step(result) {
            result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
          }
          step((generator = generator.apply(thisArg, _arguments || [])).next());
        });
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.Key = exports.Crypto = exports.Cipher = void 0;
      exports.encodeCryptoSpec = encodeCryptoSpec;
      exports.hostSupports = hostSupports;
      exports.decryptInJavaScript = decryptInJavaScript;
      exports.sniffImageType = sniffImageType;
      exports.parseSalted = parseSalted;
      var types_1 = require_types();
      var body_1 = require_body();
      var encoding_1 = require_encoding();
      var aes_ctr_1 = require_aes_ctr();
      function dataError(message) {
        const error = new Error(message);
        error.name = "DataError";
        return error;
      }
      function unsupported(algorithm) {
        var _a;
        const error = new Error(`${(_a = types_1.CryptoAlgorithm[algorithm]) !== null && _a !== void 0 ? _a : algorithm} is not available in this version of the app`);
        error.name = "NotSupportedError";
        return error;
      }
      function bytes(value, field) {
        if (!(value instanceof Uint8Array)) {
          throw new TypeError(`${field} must be a Uint8Array`);
        }
        return new Uint8Array(value);
      }
      function aesKey(value) {
        const key = bytes(value, "key");
        if (key.length !== 16 && key.length !== 24 && key.length !== 32) {
          throw dataError(`Invalid AES key length ${key.length} (expected 16, 24 or 32)`);
        }
        return key;
      }
      function integer(value, field, min, max) {
        if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
          throw dataError(`${field} must be an integer from ${min} to ${max}`);
        }
        return value;
      }
      function password(value) {
        return bytes(typeof value === "string" ? (0, encoding_1.encodeUTF8)(value) : value, "password");
      }
      exports.Cipher = {
        /**
         * AES-CTR. `counter` is the whole first counter block; its low `length` bits count blocks
         * and wrap within themselves, as in WebCrypto.
         */
        aesCtr(params) {
          var _a;
          const counter = bytes(params.counter, "counter");
          if (counter.length !== 16) {
            throw dataError(`Invalid AES-CTR counter length ${counter.length} (expected 16)`);
          }
          return {
            algorithm: types_1.CryptoAlgorithm.AesCtr,
            key: aesKey(params.key),
            counter,
            length: integer((_a = params.length) !== null && _a !== void 0 ? _a : 64, "length", 1, 128)
          };
        },
        /** AES-CBC, with `CipherPadding.Pkcs7` unless the site pads otherwise. */
        aesCbc(params) {
          var _a;
          const iv = bytes(params.iv, "iv");
          const padding = (_a = params.padding) !== null && _a !== void 0 ? _a : types_1.CipherPadding.Pkcs7;
          if (iv.length !== 16) {
            throw dataError(`Invalid AES-CBC iv length ${iv.length} (expected 16)`);
          }
          if (typeof padding !== "number" || types_1.CipherPadding[padding] === void 0) {
            throw dataError(`Invalid AES-CBC padding ${String(padding)}`);
          }
          return { algorithm: types_1.CryptoAlgorithm.AesCbc, key: aesKey(params.key), iv, padding };
        },
        /**
         * AES-GCM. The input is the ciphertext followed by its 16-byte tag; a wrong key or altered
         * data rejects with an `OperationError` rather than returning garbage.
         */
        aesGcm(params) {
          const iv = bytes(params.iv, "iv");
          if (iv.length < 12) {
            throw dataError(`Invalid AES-GCM iv length ${iv.length} (expected 12 or more)`);
          }
          return Object.assign({ algorithm: types_1.CryptoAlgorithm.AesGcm, key: aesKey(params.key), iv }, params.additionalData ? { additionalData: bytes(params.additionalData, "additionalData") } : {});
        },
        /**
         * XOR with a repeating key. `offset` bytes are left as they are, then at most `limit` bytes
         * are XORed, starting from the key's first byte.
         */
        xor(params) {
          var _a;
          const key = bytes(params.key, "key");
          if (key.length === 0) {
            throw dataError("XOR key must not be empty");
          }
          return Object.assign({ algorithm: types_1.CryptoAlgorithm.Xor, key, offset: integer((_a = params.offset) !== null && _a !== void 0 ? _a : 0, "offset", 0, Number.MAX_SAFE_INTEGER) }, params.limit === void 0 ? {} : { limit: integer(params.limit, "limit", 0, Number.MAX_SAFE_INTEGER) });
        }
      };
      function encodeCryptoSpec(spec) {
        return JSON.stringify(spec, (_, value) => value instanceof Uint8Array ? (0, body_1.encodeBase64)(value) : value);
      }
      function hostSupports(algorithm) {
        const supported = (0, types_1.bridge)().crypto;
        return Array.isArray(supported) && supported.includes(algorithm);
      }
      function xorInPlace(data, key, offset, limit) {
        const end = limit === void 0 ? data.length : Math.min(data.length, offset + limit);
        for (let i = offset, k = 0; i < end; i++) {
          data[i] ^= key[k];
          k = k + 1 === key.length ? 0 : k + 1;
        }
        return data;
      }
      function decryptInJavaScript(spec, data) {
        switch (spec.algorithm) {
          case types_1.CryptoAlgorithm.AesCtr:
            if (spec.length < 53 && Math.ceil(data.length / 16) > 2 ** spec.length) {
              throw dataError("AES-CTR input is longer than its counter can address");
            }
            return (0, aes_ctr_1.aesCtrInPlace)(data, spec.key, spec.counter, spec.length);
          case types_1.CryptoAlgorithm.Xor:
            return xorInPlace(data, spec.key, spec.offset, spec.limit);
          default:
            throw unsupported(spec.algorithm);
        }
      }
      function sniffImageType(data) {
        const at = (i) => i < data.length ? data[i] : -1;
        if (at(0) === 255 && at(1) === 216 && at(2) === 255)
          return "image/jpeg";
        if (at(0) === 137 && at(1) === 80 && at(2) === 78 && at(3) === 71)
          return "image/png";
        if (at(0) === 71 && at(1) === 73 && at(2) === 70)
          return "image/gif";
        if (at(0) === 82 && at(1) === 73 && at(2) === 70 && at(3) === 70 && at(8) === 87 && at(9) === 69 && at(10) === 66 && at(11) === 80)
          return "image/webp";
        if (at(4) === 102 && at(5) === 116 && at(6) === 121 && at(7) === 112) {
          const brand = String.fromCharCode(at(8), at(9), at(10), at(11));
          if (brand === "avif" || brand === "avis")
            return "image/avif";
          if (brand === "heic" || brand === "heix" || brand === "mif1")
            return "image/heic";
        }
        return void 0;
      }
      exports.Crypto = {
        /**
         * Decrypts bytes the source already holds, such as an encrypted page list or JSON blob.
         * For a response body use `HttpResponse.decrypt`, which keeps the body out of JavaScript.
         */
        decrypt(cipher, data) {
          return __awaiter(this, void 0, void 0, function* () {
            const input = bytes(data, "data");
            const host = (0, types_1.bridge)();
            if (!hostSupports(cipher.algorithm)) {
              return decryptInJavaScript(cipher, input);
            }
            const reply = yield host.send(Object.assign({ operation: types_1.BridgeOperation.Decrypt, spec: encodeCryptoSpec(cipher) }, host.binary ? { bytes: input } : { value: (0, body_1.encodeBase64)(input) }));
            return host.binary ? reply.bytes : (0, body_1.decodeBase64)(reply.value);
          });
        }
      };
      function deriveKey(spec) {
        return __awaiter(this, void 0, void 0, function* () {
          if (!hostSupports(spec.algorithm)) {
            throw unsupported(spec.algorithm);
          }
          const reply = yield (0, types_1.bridge)().send({
            operation: types_1.BridgeOperation.DeriveKey,
            spec: encodeCryptoSpec(spec)
          });
          return (0, body_1.decodeBase64)(reply.value);
        });
      }
      exports.Key = {
        /**
         * OpenSSL's `EVP_BytesToKey` with MD5 and one iteration: what `CryptoJS.AES.decrypt(text,
         * passphrase)` and `openssl enc -md md5` derive. Pair it with `parseSalted`.
         */
        fromPassphrase(passphrase, salt, options) {
          return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const keySize = (_a = options === null || options === void 0 ? void 0 : options.keySize) !== null && _a !== void 0 ? _a : 32;
            if (keySize !== 16 && keySize !== 24 && keySize !== 32) {
              throw dataError(`Invalid key size ${String(keySize)} (expected 16, 24 or 32)`);
            }
            const derived = yield deriveKey({
              algorithm: types_1.CryptoAlgorithm.EvpBytesToKey,
              password: password(passphrase),
              salt: bytes(salt, "salt"),
              keySize,
              ivSize: 16
            });
            return { key: derived.slice(0, keySize), iv: derived.slice(keySize) };
          });
        },
        /** PBKDF2 with HMAC; `length` is in bytes. */
        pbkdf2(params) {
          if (typeof params.hash !== "number" || types_1.KeyHash[params.hash] === void 0) {
            throw dataError(`Invalid PBKDF2 hash ${String(params.hash)}`);
          }
          return deriveKey({
            algorithm: types_1.CryptoAlgorithm.Pbkdf2,
            password: password(params.password),
            salt: bytes(params.salt, "salt"),
            iterations: integer(params.iterations, "iterations", 1, 1e7),
            hash: params.hash,
            length: integer(params.length, "length", 1, 1024)
          });
        }
      };
      function parseSalted(data) {
        const magic = [83, 97, 108, 116, 101, 100, 95, 95];
        if (data.length < 16 || magic.some((byte, i) => data[i] !== byte)) {
          throw dataError('Data does not start with "Salted__"');
        }
        return { salt: data.slice(8, 16), ciphertext: data.slice(16) };
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/errors.js
  var require_errors = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/errors.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.CloudflareError = exports.HttpStatusError = exports.AbortError = exports.TimeoutError = exports.NetworkError = void 0;
      var NetworkError = class extends Error {
        constructor(message, request, cause) {
          super(message);
          this.request = request;
          this.cause = cause;
          this.name = "NetworkError";
        }
      };
      exports.NetworkError = NetworkError;
      var TimeoutError = class extends NetworkError {
        constructor(request) {
          super("HTTP request deadline exceeded", request);
          this.name = "TimeoutError";
        }
      };
      exports.TimeoutError = TimeoutError;
      var AbortError = class extends NetworkError {
        constructor(request) {
          super("HTTP request cancelled", request);
          this.name = "AbortError";
        }
      };
      exports.AbortError = AbortError;
      var HttpStatusError = class extends Error {
        constructor(response) {
          super(`HTTP ${response.status}`);
          this.response = response;
          this.name = "HttpStatusError";
        }
      };
      exports.HttpStatusError = HttpStatusError;
      var CloudflareError = class extends Error {
        constructor(resolutionURL) {
          super("The requested resource is Cloudflare protected");
          this.resolutionURL = resolutionURL;
          this.name = "CloudflareError";
        }
      };
      exports.CloudflareError = CloudflareError;
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/limiter.js
  var require_limiter = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/limiter.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.RateLimit = void 0;
      exports.positive = positive;
      var types_1 = require_types();
      function positive(value, label) {
        if (!Number.isFinite(value) || value <= 0) {
          throw new RangeError(`${label} must be positive and finite`);
        }
        return value;
      }
      exports.RateLimit = {
        spaced({ requests, intervalMs }) {
          const spacing = positive(intervalMs, "intervalMs") / positive(requests, "requests");
          let next = -Infinity;
          return {
            tryAcquire(context) {
              if (context.nowMs < next) {
                return {
                  action: types_1.RateLimitAction.Wait,
                  retryAfterMs: next - context.nowMs
                };
              }
              next = context.nowMs + spacing;
              return { action: types_1.RateLimitAction.Allow };
            }
          };
        },
        tokenBucket({ capacity, refillTokens, intervalMs }) {
          positive(capacity, "capacity");
          if (capacity < 1) {
            throw new RangeError("capacity must be at least one");
          }
          const rate = positive(refillTokens, "refillTokens") / positive(intervalMs, "intervalMs");
          let tokens = capacity;
          let last;
          return {
            tryAcquire(context) {
              if (last !== void 0) {
                tokens = Math.min(capacity, tokens + Math.max(0, context.nowMs - last) * rate);
              }
              last = context.nowMs;
              if (tokens < 1) {
                return {
                  action: types_1.RateLimitAction.Wait,
                  retryAfterMs: (1 - tokens) / rate
                };
              }
              tokens--;
              return { action: types_1.RateLimitAction.Allow };
            }
          };
        }
      };
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/operation-context.js
  var require_operation_context = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/operation-context.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.currentHttpOperation = currentHttpOperation;
      var key = /* @__PURE__ */ Symbol.for("mana.http.operations.v1");
      function currentHttpOperation() {
        var _a;
        return (_a = globalThis[key]) === null || _a === void 0 ? void 0 : _a.current;
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/response.js
  var require_response = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/response.js"(exports) {
      "use strict";
      var __awaiter = exports && exports.__awaiter || function(thisArg, _arguments, P, generator) {
        function adopt(value) {
          return value instanceof P ? value : new P(function(resolve) {
            resolve(value);
          });
        }
        return new (P || (P = Promise))(function(resolve, reject) {
          function fulfilled(value) {
            try {
              step(generator.next(value));
            } catch (e) {
              reject(e);
            }
          }
          function rejected(value) {
            try {
              step(generator["throw"](value));
            } catch (e) {
              reject(e);
            }
          }
          function step(result) {
            result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
          }
          step((generator = generator.apply(thisArg, _arguments || [])).next());
        });
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.HttpResponse = exports.encodeUTF8 = void 0;
      var types_1 = require_types();
      var body_1 = require_body();
      var encoding_1 = require_encoding();
      var headers_1 = require_headers();
      var errors_1 = require_errors();
      var crypto_1 = require_crypto();
      var operation_context_1 = require_operation_context();
      var encoding_2 = require_encoding();
      Object.defineProperty(exports, "encodeUTF8", { enumerable: true, get: function() {
        return encoding_2.encodeUTF8;
      } });
      var Finalizer = globalThis.FinalizationRegistry;
      var finalizer = Finalizer ? new Finalizer(({ native, host }) => {
        void host.send({ operation: types_1.BridgeOperation.Release, bodyID: native.bodyID }).catch(() => {
        });
      }) : void 0;
      var BodyStorage = class {
        constructor(native, local, operation = (0, operation_context_1.currentHttpOperation)()) {
          this.native = native;
          this.local = local;
          this.operation = operation;
          this.reads = /* @__PURE__ */ new Map();
          this.released = false;
          this.expired = false;
          operation === null || operation === void 0 ? void 0 : operation.own(this);
          if (native) {
            finalizer === null || finalizer === void 0 ? void 0 : finalizer.register(this, { native, host: (0, types_1.bridge)() }, this);
          }
        }
        check() {
          var _a;
          if (this.expired || ((_a = this.operation) === null || _a === void 0 ? void 0 : _a.closed)) {
            throw new Error("Response body is unavailable after the source operation finishes");
          }
        }
        expire() {
          this.expired = true;
          finalizer === null || finalizer === void 0 ? void 0 : finalizer.unregister(this);
          this.reads.clear();
          this.native = void 0;
          this.local = void 0;
        }
        /** The native body as a fresh `Uint8Array`, when the host carries bytes without Base64. */
        readBytes() {
          this.check();
          const host = (0, types_1.bridge)();
          if (!host.binary || !this.native) {
            return void 0;
          }
          if (this.released) {
            return Promise.reject(new Error("Response body is no longer owned by JavaScript"));
          }
          return host.send({
            operation: types_1.BridgeOperation.Read,
            bodyID: this.native.bodyID,
            reader: types_1.BodyReader.Bytes
          }).then((v) => v.bytes);
        }
        release() {
          if (this.released || !this.native) {
            return;
          }
          this.released = true;
          finalizer === null || finalizer === void 0 ? void 0 : finalizer.unregister(this);
          void (0, types_1.bridge)().send({ operation: types_1.BridgeOperation.Release, bodyID: this.native.bodyID }).catch(() => {
          });
        }
        detach() {
          var _a;
          this.check();
          if (this.released || !this.native) {
            throw new Error("Native response body is unavailable");
          }
          this.released = true;
          (_a = this.operation) === null || _a === void 0 ? void 0 : _a.exportBody(this.native.bodyID);
          finalizer === null || finalizer === void 0 ? void 0 : finalizer.unregister(this);
          return this.native;
        }
        read(reader) {
          var _a;
          this.check();
          let result = this.reads.get(reader);
          if (!result) {
            if (this.released && !this.local) {
              return Promise.reject(new Error("Response body is no longer owned by JavaScript"));
            }
            if (reader === types_1.BodyReader.Text && ((_a = this.native) === null || _a === void 0 ? void 0 : _a.text) !== void 0) {
              result = Promise.resolve(this.native.text);
            } else if (this.local) {
              result = Promise.resolve(reader === types_1.BodyReader.Base64 ? (0, body_1.encodeBase64)(this.local) : (0, encoding_1.decodeUTF8)(this.local));
            } else {
              result = (0, types_1.bridge)().send({
                operation: types_1.BridgeOperation.Read,
                bodyID: this.native.bodyID,
                reader
              }).then((v) => v.value);
            }
            this.reads.set(reader, result);
            result.catch(() => this.reads.delete(reader));
          }
          return result;
        }
      };
      var HttpResponse = class _HttpResponse {
        constructor(request, native, local, operation) {
          this.request = request;
          this.status = native.status;
          this.url = native.url;
          this.headers = new headers_1.HttpHeaders(native.headers);
          this.storage = new BodyStorage(local ? void 0 : native, local, operation);
        }
        get ok() {
          return this.status >= 200 && this.status < 300;
        }
        text() {
          return __awaiter(this, void 0, void 0, function* () {
            const value = yield this.storage.read(types_1.BodyReader.Text);
            return value.charCodeAt(0) === 65279 ? value.slice(1) : value;
          });
        }
        json() {
          return __awaiter(this, void 0, void 0, function* () {
            return JSON.parse(yield this.text());
          });
        }
        bytes() {
          return __awaiter(this, void 0, void 0, function* () {
            var _a;
            this.storage.check();
            if (this.storage.local) {
              return new Uint8Array(this.storage.local);
            }
            return (_a = yield this.storage.readBytes()) !== null && _a !== void 0 ? _a : (0, body_1.decodeBase64)(yield this.base64());
          });
        }
        arrayBuffer() {
          return __awaiter(this, void 0, void 0, function* () {
            return (yield this.bytes()).buffer;
          });
        }
        base64() {
          return __awaiter(this, void 0, void 0, function* () {
            return this.storage.read(types_1.BodyReader.Base64);
          });
        }
        requireOk() {
          if (!this.ok) {
            throw new errors_1.HttpStatusError(this);
          }
          return this;
        }
        withBody(body, options) {
          this.storage.check();
          const bytes = typeof body === "string" ? (0, encoding_1.encodeUTF8)(body) : new Uint8Array(body);
          const headers = new headers_1.HttpHeaders(this.headers).delete("content-encoding").set("content-length", String(bytes.length));
          if (options === null || options === void 0 ? void 0 : options.contentType) {
            headers.set("content-type", options.contentType);
          }
          return new _HttpResponse(this.request, {
            status: this.status,
            url: this.url,
            headers: headers.toJSON(),
            bodyID: "",
            sessionID: ""
          }, bytes, this.storage.operation);
        }
        /**
         * The response with its body decrypted. On a host that runs `cipher` natively the body is
         * decrypted where it is held and never enters JavaScript, and this response's body is
         * released. Without `contentType`, the decrypted bytes are sniffed for an image type.
         */
        decrypt(cipher, options) {
          return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.storage.check();
            const native = this.storage.native;
            if (!native || this.storage.released || !(0, crypto_1.hostSupports)(cipher.algorithm)) {
              const plain = yield crypto_1.Crypto.decrypt(cipher, yield this.bytes());
              return this.withBody(plain, {
                contentType: (_a = options === null || options === void 0 ? void 0 : options.contentType) !== null && _a !== void 0 ? _a : (0, crypto_1.sniffImageType)(plain)
              });
            }
            const host = (0, types_1.bridge)();
            const operation = this.storage.operation;
            yield operation === null || operation === void 0 ? void 0 : operation.open(host);
            const reply = yield host.send({
              operation: types_1.BridgeOperation.Decrypt,
              bodyID: native.bodyID,
              spec: (0, crypto_1.encodeCryptoSpec)(cipher),
              operationID: operation === null || operation === void 0 ? void 0 : operation.id
            });
            const headers = new headers_1.HttpHeaders(this.headers).delete("content-encoding").delete("content-length");
            const contentType = (_b = options === null || options === void 0 ? void 0 : options.contentType) !== null && _b !== void 0 ? _b : reply.contentType;
            if (contentType) {
              headers.set("content-type", contentType);
            }
            this.storage.release();
            return new _HttpResponse(this.request, {
              status: this.status,
              url: this.url,
              headers: headers.toJSON(),
              bodyID: reply.bodyID,
              sessionID: reply.sessionID
            }, void 0, operation);
          });
        }
        /** @internal Releases a body that was not transferred to a native consumer. */
        releaseNative() {
          this.storage.release();
        }
        /** @internal Transfers the final body to a native consumer. */
        [types_1.responseExport]() {
          return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.storage.check();
            const metadata = {
              status: this.status,
              url: this.url,
              headers: this.headers.toJSON()
            };
            if (this.storage.native) {
              const native = this.storage.detach();
              return Object.assign(Object.assign({}, metadata), { bodyID: native.bodyID, sessionID: native.sessionID });
            }
            const host = (0, types_1.bridge)();
            const created = yield host.send(Object.assign(Object.assign({ operation: types_1.BridgeOperation.CreateBody }, host.binary && this.storage.local ? { bytes: this.storage.local } : { value: yield this.base64() }), { operationID: (_a = this.storage.operation) === null || _a === void 0 ? void 0 : _a.id }));
            (_b = this.storage.operation) === null || _b === void 0 ? void 0 : _b.exportBody(created.bodyID);
            return Object.assign(Object.assign({}, metadata), created);
          });
        }
      };
      exports.HttpResponse = HttpResponse;
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/cancellation.js
  var require_cancellation = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/cancellation.js"(exports) {
      "use strict";
      var __awaiter = exports && exports.__awaiter || function(thisArg, _arguments, P, generator) {
        function adopt(value) {
          return value instanceof P ? value : new P(function(resolve) {
            resolve(value);
          });
        }
        return new (P || (P = Promise))(function(resolve, reject) {
          function fulfilled(value) {
            try {
              step(generator.next(value));
            } catch (e) {
              reject(e);
            }
          }
          function rejected(value) {
            try {
              step(generator["throw"](value));
            } catch (e) {
              reject(e);
            }
          }
          function step(result) {
            result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
          }
          step((generator = generator.apply(thisArg, _arguments || [])).next());
        });
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.Cancellation = void 0;
      var errors_1 = require_errors();
      var Cancellation = class {
        constructor(request, timeout, signal, cancel, runtimeSignal, operationSignal) {
          this.request = request;
          this.signal = signal;
          this.cancel = cancel;
          this.runtimeSignal = runtimeSignal;
          this.operationSignal = operationSignal;
          this.onAbort = () => this.stop(new errors_1.AbortError(this.request));
          this.stopped = new Promise((_, reject) => {
            this.reject = reject;
          });
          void this.stopped.catch(() => {
          });
          this.timer = setTimeout(() => this.stop(new errors_1.TimeoutError(request)), timeout);
          signal === null || signal === void 0 ? void 0 : signal.addEventListener("abort", this.onAbort, { once: true });
          runtimeSignal === null || runtimeSignal === void 0 ? void 0 : runtimeSignal.addEventListener("abort", this.onAbort, { once: true });
          operationSignal === null || operationSignal === void 0 ? void 0 : operationSignal.addEventListener("abort", this.onAbort, { once: true });
          if ((signal === null || signal === void 0 ? void 0 : signal.aborted) || (runtimeSignal === null || runtimeSignal === void 0 ? void 0 : runtimeSignal.aborted) || (operationSignal === null || operationSignal === void 0 ? void 0 : operationSignal.aborted)) {
            this.onAbort();
          }
        }
        stop(error) {
          var _a;
          if (this.error) {
            return;
          }
          this.error = error;
          (_a = this.cancel) === null || _a === void 0 ? void 0 : _a.call(this);
          this.reject(error);
        }
        check() {
          if (this.error) {
            throw this.error;
          }
        }
        race(work) {
          return __awaiter(this, void 0, void 0, function* () {
            this.check();
            return Promise.race([work, this.stopped]);
          });
        }
        wait(ms) {
          return __awaiter(this, void 0, void 0, function* () {
            let timer;
            try {
              yield this.race(new Promise((resolve) => {
                timer = setTimeout(resolve, Math.ceil(ms));
              }));
            } finally {
              if (timer !== void 0) {
                clearTimeout(timer);
              }
            }
          });
        }
        close() {
          var _a, _b, _c;
          clearTimeout(this.timer);
          (_a = this.signal) === null || _a === void 0 ? void 0 : _a.removeEventListener("abort", this.onAbort);
          (_b = this.runtimeSignal) === null || _b === void 0 ? void 0 : _b.removeEventListener("abort", this.onAbort);
          (_c = this.operationSignal) === null || _c === void 0 ? void 0 : _c.removeEventListener("abort", this.onAbort);
        }
      };
      exports.Cancellation = Cancellation;
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/request.js
  var require_request = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/request.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.noFragment = void 0;
      exports.validateMethod = validateMethod;
      exports.splitFragment = splitFragment;
      exports.fragmentParamsOf = fragmentParamsOf;
      exports.resolveURL = resolveURL;
      var body_1 = require_body();
      var types_1 = require_types();
      function validateMethod(method) {
        if (!Number.isInteger(method) || method < types_1.HttpMethod.Get || method > types_1.HttpMethod.Options) {
          throw new TypeError("Invalid HTTP method");
        }
      }
      var noFragment = Object.freeze({});
      exports.noFragment = noFragment;
      function decode(value) {
        try {
          return decodeURIComponent(value);
        } catch (_a) {
          return value;
        }
      }
      function splitFragment(url) {
        const hash = url.indexOf("#");
        if (hash < 0) {
          return { url };
        }
        const params = {};
        for (const pair of url.slice(hash + 1).split("&")) {
          const at = pair.indexOf("=");
          if (at > 0) {
            params[decode(pair.slice(0, at))] = decode(pair.slice(at + 1));
          }
        }
        return { url: url.slice(0, hash), fragmentParams: Object.freeze(params) };
      }
      function fragmentParamsOf(value) {
        if (value === void 0 || value === null) {
          return void 0;
        }
        if (typeof value !== "object" || Array.isArray(value)) {
          throw new TypeError("fragmentParams must be an object of strings");
        }
        if (Object.isFrozen(value)) {
          return value;
        }
        const params = {};
        for (const [key, item] of Object.entries(value)) {
          if (typeof item !== "string") {
            throw new TypeError("fragmentParams must be an object of strings");
          }
          params[key] = item;
        }
        return Object.freeze(params);
      }
      function resolveURL(base, url, params) {
        if (!/^https?:\/\//i.test(url)) {
          if (!base) {
            throw new TypeError("Relative HTTP URL requires setBaseURL");
          }
          const origin = /^(https?:\/\/[^/]+)/i.exec(base)[1];
          if (url.startsWith("//")) {
            url = origin.split(":")[0] + ":" + url;
          } else if (url.startsWith("/")) {
            url = origin + url;
          } else {
            url = base.replace(/\/$/, "") + "/" + url;
          }
        }
        if (!/^https?:\/\/[^/?#]+(?:[/?#]|$)/i.test(url)) {
          throw new TypeError("Invalid HTTP URL");
        }
        const hash = url.indexOf("#");
        if (hash >= 0) {
          url = url.slice(0, hash);
        }
        const query = params && (0, body_1.queryString)(params);
        return query ? url + (url.includes("?") ? "&" : "?") + query : url;
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/execution.js
  var require_execution = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/execution.js"(exports) {
      "use strict";
      var __awaiter = exports && exports.__awaiter || function(thisArg, _arguments, P, generator) {
        function adopt(value) {
          return value instanceof P ? value : new P(function(resolve) {
            resolve(value);
          });
        }
        return new (P || (P = Promise))(function(resolve, reject) {
          function fulfilled(value) {
            try {
              step(generator.next(value));
            } catch (e) {
              reject(e);
            }
          }
          function rejected(value) {
            try {
              step(generator["throw"](value));
            } catch (e) {
              reject(e);
            }
          }
          function step(result) {
            result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
          }
          step((generator = generator.apply(thisArg, _arguments || [])).next());
        });
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.validateRetryPolicy = validateRetryPolicy;
      exports.executeRequest = executeRequest;
      var body_1 = require_body();
      var cancellation_1 = require_cancellation();
      var errors_1 = require_errors();
      var headers_1 = require_headers();
      var limiter_1 = require_limiter();
      var operation_context_1 = require_operation_context();
      var request_1 = require_request();
      var response_1 = require_response();
      var types_1 = require_types();
      var sequenceKey = /* @__PURE__ */ Symbol.for("mana.http.sequence");
      function validateRetryPolicy(value) {
        const maxRetries = typeof value === "number" ? value : value.maxRetries;
        if (!Number.isSafeInteger(maxRetries) || maxRetries < 0) {
          throw new RangeError("maxRetries must be a non-negative integer");
        }
        return typeof value === "number" ? value : Object.assign({}, value);
      }
      function executeRequest(input, options, origin, configuration) {
        try {
          return new RequestExecution(input, options, origin, configuration).run();
        } catch (error) {
          return Promise.reject(error);
        }
      }
      var RequestExecution = class {
        constructor(input, options, origin, configuration) {
          var _a, _b, _c, _d, _e, _f, _g, _h, _j;
          this.origin = origin;
          this.host = (0, types_1.bridge)();
          this.operation = (0, operation_context_1.currentHttpOperation)();
          this.imageBodies = /* @__PURE__ */ new Set();
          (_a = this.operation) === null || _a === void 0 ? void 0 : _a.check();
          if (this.host.requiresOperation && !this.operation) {
            throw new Error("HTTP request has no source operation. Repackage the source with the updated Mana toolchain.");
          }
          if (this.host.metadataOnly) {
            throw new Error("Network access is unavailable during source metadata evaluation");
          }
          const timeoutMs = (0, limiter_1.positive)((_b = options.timeoutMs) !== null && _b !== void 0 ? _b : configuration.timeoutMs, "timeoutMs");
          this.policy = validateRetryPolicy((_c = options.retry) !== null && _c !== void 0 ? _c : configuration.retry);
          const target = (0, request_1.splitFragment)(input.url);
          this.initial = {
            url: (0, request_1.resolveURL)(configuration.baseURL, target.url, options.params),
            fragmentParams: (_d = target.fragmentParams) !== null && _d !== void 0 ? _d : request_1.noFragment,
            method: (_e = input.method) !== null && _e !== void 0 ? _e : types_1.HttpMethod.Get,
            headers: new headers_1.HttpHeaders(configuration.headers).setAll((_f = options.headers) !== null && _f !== void 0 ? _f : {})
          };
          (0, request_1.validateMethod)(this.initial.method);
          if (input.body) {
            this.initial.body = (0, body_1.copyBody)(input.body);
          }
          this.limiter = configuration.limiter;
          this.requestInterceptors = [...configuration.requestInterceptors];
          this.responseInterceptors = [...configuration.responseInterceptors];
          this.metadata = Object.freeze((0, body_1.snapshot)((_g = options.metadata) !== null && _g !== void 0 ? _g : {}));
          const root = globalThis;
          root[sequenceKey] = ((_h = root[sequenceKey]) !== null && _h !== void 0 ? _h : 0) + 1;
          this.requestId = `${Date.now()}-${root[sequenceKey]}`;
          this.deadline = this.host.now() + timeoutMs;
          this.cancellation = new cancellation_1.Cancellation(this.initial, timeoutMs, options.signal, () => this.cancelTransfer(), this.host.signal, (_j = this.operation) === null || _j === void 0 ? void 0 : _j.controller.signal);
        }
        run() {
          return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
              if (this.operation) {
                yield this.cancellation.race(this.operation.open(this.host));
              }
              for (let attempt = 1; ; attempt++) {
                const context = Object.freeze({
                  requestId: this.requestId,
                  origin: this.origin,
                  attempt,
                  metadata: this.metadata
                });
                const request = yield this.prepareRequest(context);
                const body = (0, body_1.wireBody)(request.body, this.host.binary);
                const granted = this.limiter ? yield this.acquire(request, context) : void 0;
                const result = yield this.performAttempt(request, body, context, granted);
                this.cancellation.check();
                if (result.failure instanceof errors_1.AbortError || result.failure instanceof errors_1.TimeoutError) {
                  throw result.failure;
                }
                yield this.checkChallenge(request, result.response);
                if (this.shouldRetry(request, context, result)) {
                  (_a = result.response) === null || _a === void 0 ? void 0 : _a.releaseNative();
                  yield this.cancellation.wait(this.retryDelay(result.response, attempt));
                  continue;
                }
                if (result.failure) {
                  throw result.failure;
                }
                this.finalResponse = yield this.interceptResponse(result.response, context);
                return this.finalResponse;
              }
            } finally {
              this.cancellation.close();
              for (const response of this.imageBodies) {
                if (response !== this.finalResponse) {
                  response.releaseNative();
                }
              }
            }
          });
        }
        prepareRequest(context) {
          return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c;
            let request = Object.assign(Object.assign({}, this.initial), { headers: new headers_1.HttpHeaders(this.initial.headers), body: (0, body_1.copyBody)(this.initial.body) });
            for (const interceptor of this.requestInterceptors) {
              request = yield this.cancellation.race(Promise.resolve().then(() => interceptor(request, context)));
              if (!request || !(request.headers instanceof headers_1.HttpHeaders)) {
                throw new TypeError("Interceptor must return an HttpRequest");
              }
            }
            const target = (0, request_1.splitFragment)(request.url);
            request = Object.assign(Object.assign({}, request), { url: (0, request_1.resolveURL)(void 0, target.url), fragmentParams: (_b = (_a = target.fragmentParams) !== null && _a !== void 0 ? _a : (0, request_1.fragmentParamsOf)(request.fragmentParams)) !== null && _b !== void 0 ? _b : this.initial.fragmentParams });
            (0, request_1.validateMethod)(request.method);
            if (((_c = request.body) === null || _c === void 0 ? void 0 : _c.contentType) && !request.headers.has("content-type")) {
              request.headers.set("content-type", request.body.contentType);
            }
            return request;
          });
        }
        acquire(request, context) {
          return __awaiter(this, void 0, void 0, function* () {
            while (true) {
              this.cancellation.check();
              const admission = Object.assign(Object.assign({}, context), { request, nowMs: this.host.now() });
              const decision = this.limiter.tryAcquire(admission);
              if (decision.action === types_1.RateLimitAction.Allow) {
                return admission;
              }
              if (decision.action !== types_1.RateLimitAction.Wait) {
                throw new TypeError("Invalid limiter decision");
              }
              yield this.cancellation.wait((0, limiter_1.positive)(decision.retryAfterMs, "retryAfterMs"));
            }
          });
        }
        performAttempt(request, body, context, granted) {
          return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            const result = {};
            this.activeID = this.requestId + "-" + context.attempt;
            try {
              const native = yield this.fetchResponse(request, body);
              result.response = new response_1.HttpResponse(request, native, void 0, this.operation);
              this.trackImageBody(result.response);
            } catch (error) {
              result.failure = transportError(error, request);
            } finally {
              this.activeID = void 0;
              if (granted) {
                (_b = (_a = this.limiter).onComplete) === null || _b === void 0 ? void 0 : _b.call(_a, granted, attemptOutcome(result));
              }
            }
            return result;
          });
        }
        fetchResponse(request, body) {
          return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            this.cancellation.check();
            const remaining = this.deadline - this.host.now();
            if (remaining <= 0) {
              throw new errors_1.TimeoutError(request);
            }
            const pending = this.host.send({
              operation: types_1.BridgeOperation.Fetch,
              requestID: this.activeID,
              url: request.url,
              method: request.method,
              headers: request.headers.toJSON(),
              bodyKind: (_a = request.body) === null || _a === void 0 ? void 0 : _a.kind,
              body: typeof body === "string" ? body : void 0,
              bytes: typeof body === "string" ? void 0 : body,
              timeoutMs: remaining,
              origin: this.origin,
              operationID: (_b = this.operation) === null || _b === void 0 ? void 0 : _b.id
            });
            try {
              return yield this.cancellation.race(pending);
            } catch (error) {
              const host = this.host;
              void pending.then((native) => host.send({
                operation: types_1.BridgeOperation.Release,
                bodyID: native.bodyID
              }), () => {
              }).catch(() => {
              });
              throw error;
            }
          });
        }
        cancelTransfer() {
          var _a;
          if (!this.activeID) {
            return;
          }
          void this.host.send({
            operation: types_1.BridgeOperation.Cancel,
            requestID: this.activeID,
            operationID: (_a = this.operation) === null || _a === void 0 ? void 0 : _a.id
          }).catch(() => {
          });
        }
        checkChallenge(request, response) {
          return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!response) {
              return;
            }
            let challenge = response.headers.get("cf-mitigated") === "challenge";
            const server = ((_a = response.headers.get("server")) !== null && _a !== void 0 ? _a : "").toLowerCase();
            if (!challenge && [403, 503].includes(response.status) && server.includes("cloudflare")) {
              const text = (yield this.cancellation.race(response.text())).slice(0, 8192).toLowerCase();
              challenge = [
                "cf-chl",
                "cf-turnstile",
                "cdn-cgi/challenge-platform",
                "challenges.cloudflare.com"
              ].some((marker) => text.includes(marker));
            }
            if (challenge) {
              response.releaseNative();
              throw new errors_1.CloudflareError(request.url);
            }
          });
        }
        shouldRetry(request, context, result) {
          const maxRetries = typeof this.policy === "number" ? this.policy : this.policy.maxRetries;
          if (context.attempt > maxRetries) {
            return false;
          }
          const outcome = attemptOutcome(result);
          if (typeof this.policy !== "number" && this.policy.shouldRetry) {
            return this.policy.shouldRetry({
              request,
              context,
              outcome,
              retriesUsed: context.attempt - 1
            });
          }
          const transient = result.failure ? !(result.failure instanceof errors_1.AbortError || result.failure instanceof errors_1.TimeoutError) : [429, 502, 503, 504].includes(result.response.status);
          return (request.method === types_1.HttpMethod.Get || request.method === types_1.HttpMethod.Head) && transient;
        }
        retryDelay(response, attempt) {
          const header = response === null || response === void 0 ? void 0 : response.headers.get("retry-after");
          const seconds = header == null ? NaN : Number(header);
          if (Number.isFinite(seconds) && seconds >= 0) {
            return seconds * 1e3;
          }
          const date = header ? Date.parse(header) : NaN;
          return Number.isFinite(date) ? Math.max(0, date - Date.now()) : Math.min(5e3, 250 * 2 ** (attempt - 1));
        }
        interceptResponse(response, context) {
          return __awaiter(this, void 0, void 0, function* () {
            for (const interceptor of this.responseInterceptors) {
              response = yield this.cancellation.race(Promise.resolve().then(() => interceptor(response, context)));
              if (!(response instanceof response_1.HttpResponse)) {
                throw new TypeError("Interceptor must return an HttpResponse");
              }
              this.trackImageBody(response);
            }
            return response;
          });
        }
        trackImageBody(response) {
          if (this.origin !== types_1.RequestOrigin.General) {
            this.imageBodies.add(response);
          }
        }
      };
      function attemptOutcome(result) {
        if (result.response) {
          return {
            kind: types_1.OutcomeKind.Response,
            status: result.response.status,
            headers: result.response.headers
          };
        }
        return { kind: types_1.OutcomeKind.Error, error: result.failure };
      }
      function transportError(error, request) {
        var _a;
        if (error instanceof errors_1.NetworkError) {
          return error;
        }
        const failure = error;
        if ((failure === null || failure === void 0 ? void 0 : failure.name) === "TimeoutError") {
          return new errors_1.TimeoutError(request);
        }
        if ((failure === null || failure === void 0 ? void 0 : failure.name) === "AbortError") {
          return new errors_1.AbortError(request);
        }
        return new errors_1.NetworkError(String((_a = failure === null || failure === void 0 ? void 0 : failure.message) !== null && _a !== void 0 ? _a : error), request, error);
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/client.js
  var require_client = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/client.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.HttpClient = void 0;
      var headers_1 = require_headers();
      var limiter_1 = require_limiter();
      var execution_1 = require_execution();
      var request_1 = require_request();
      var types_1 = require_types();
      var HttpClient = class {
        constructor() {
          this.timeoutMs = 3e4;
          this.retry = 0;
          this.headers = new headers_1.HttpHeaders();
          this.requests = [];
          this.responses = [];
        }
        setBaseURL(url) {
          if (/[?#]/.test(url)) {
            throw new TypeError("Base URL must not contain query or fragment");
          }
          this.baseURL = (0, request_1.resolveURL)(void 0, url);
          return this;
        }
        setTimeoutMs(value) {
          this.timeoutMs = (0, limiter_1.positive)(value, "timeoutMs");
          return this;
        }
        addHeader(name, value) {
          this.headers.set(name, value);
          return this;
        }
        addHeaders(value) {
          this.headers.setAll(value);
          return this;
        }
        removeHeader(name) {
          this.headers.delete(name);
          return this;
        }
        setRetry(value) {
          this.retry = (0, execution_1.validateRetryPolicy)(value);
          return this;
        }
        setRateLimit(requests, intervalMs) {
          return this.setRateLimiter(limiter_1.RateLimit.spaced({ requests, intervalMs }));
        }
        setRateLimiter(value) {
          if (typeof (value === null || value === void 0 ? void 0 : value.tryAcquire) !== "function") {
            throw new TypeError("Invalid rate limiter");
          }
          this.limiter = value;
          return this;
        }
        addRequestInterceptor(value) {
          if (typeof value !== "function") {
            throw new TypeError("Invalid interceptor");
          }
          this.requests.push(value);
          return this;
        }
        removeRequestInterceptor(value) {
          this.requests = this.requests.filter((interceptor) => interceptor !== value);
          return this;
        }
        addResponseInterceptor(value) {
          if (typeof value !== "function") {
            throw new TypeError("Invalid interceptor");
          }
          this.responses.push(value);
          return this;
        }
        removeResponseInterceptor(value) {
          this.responses = this.responses.filter((interceptor) => interceptor !== value);
          return this;
        }
        get(url, options) {
          return this.request({ url, method: types_1.HttpMethod.Get }, options);
        }
        head(url, options) {
          return this.request({ url, method: types_1.HttpMethod.Head }, options);
        }
        delete(url, options) {
          return this.request({ url, method: types_1.HttpMethod.Delete }, options);
        }
        post(url, body, options) {
          return this.request({ url, method: types_1.HttpMethod.Post, body }, options);
        }
        put(url, body, options) {
          return this.request({ url, method: types_1.HttpMethod.Put, body }, options);
        }
        patch(url, body, options) {
          return this.request({ url, method: types_1.HttpMethod.Patch, body }, options);
        }
        request(input, options = {}) {
          return this.execute(input, options, types_1.RequestOrigin.General);
        }
        /** @internal Cross-bundle dispatch keeps the host independent of package instances. */
        [types_1.imageDispatch](request, signal) {
          return this.execute({ url: request.url, method: types_1.HttpMethod.Get }, { signal }, request.origin);
        }
        execute(input, options, origin) {
          return (0, execution_1.executeRequest)(input, options, origin, {
            baseURL: this.baseURL,
            timeoutMs: this.timeoutMs,
            retry: this.retry,
            headers: this.headers,
            limiter: this.limiter,
            requestInterceptors: this.requests,
            responseInterceptors: this.responses
          });
        }
      };
      exports.HttpClient = HttpClient;
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/index.js
  var require_http = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/index.js"(exports) {
      "use strict";
      var __createBinding = exports && exports.__createBinding || (Object.create ? (function(o, m, k, k2) {
        if (k2 === void 0) k2 = k;
        var desc = Object.getOwnPropertyDescriptor(m, k);
        if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
          desc = { enumerable: true, get: function() {
            return m[k];
          } };
        }
        Object.defineProperty(o, k2, desc);
      }) : (function(o, m, k, k2) {
        if (k2 === void 0) k2 = k;
        o[k2] = m[k];
      }));
      var __exportStar = exports && exports.__exportStar || function(m, exports2) {
        for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports2, p)) __createBinding(exports2, m, p);
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.parseSalted = exports.Key = exports.Crypto = exports.Cipher = exports.Body = void 0;
      __exportStar(require_types(), exports);
      __exportStar(require_headers(), exports);
      var body_1 = require_body();
      Object.defineProperty(exports, "Body", { enumerable: true, get: function() {
        return body_1.Body;
      } });
      var crypto_1 = require_crypto();
      Object.defineProperty(exports, "Cipher", { enumerable: true, get: function() {
        return crypto_1.Cipher;
      } });
      Object.defineProperty(exports, "Crypto", { enumerable: true, get: function() {
        return crypto_1.Crypto;
      } });
      Object.defineProperty(exports, "Key", { enumerable: true, get: function() {
        return crypto_1.Key;
      } });
      Object.defineProperty(exports, "parseSalted", { enumerable: true, get: function() {
        return crypto_1.parseSalted;
      } });
      __exportStar(require_errors(), exports);
      __exportStar(require_limiter(), exports);
      __exportStar(require_response(), exports);
      __exportStar(require_client(), exports);
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/abort.js
  var require_abort = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/mana-types/package/dist/runtime/http/abort.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.installAbortController = installAbortController;
      function installAbortController() {
        const host = globalThis;
        if (host.AbortController) {
          return;
        }
        class Signal {
          constructor() {
            this.aborted = false;
            this.onabort = null;
            this.listeners = /* @__PURE__ */ new Set();
          }
          addEventListener(type, listener) {
            if (type === "abort" && listener) {
              this.listeners.add(listener);
            }
          }
          removeEventListener(type, listener) {
            if (type === "abort") {
              this.listeners.delete(listener);
            }
          }
          throwIfAborted() {
            if (this.aborted) {
              throw this.reason;
            }
          }
          abort(reason) {
            var _a;
            if (this.aborted) {
              return;
            }
            this.aborted = true;
            this.reason = reason;
            const event = { type: "abort", target: this };
            for (const listener of this.listeners) {
              try {
                listener(event);
              } catch (error) {
                setTimeout(() => {
                  throw error;
                }, 0);
              }
            }
            this.listeners.clear();
            (_a = this.onabort) === null || _a === void 0 ? void 0 : _a.call(this, event);
          }
          static abort(reason) {
            const value = new Signal();
            value.abort(reason !== null && reason !== void 0 ? reason : new Error("Aborted"));
            return value;
          }
          static timeout(ms) {
            const value = new Signal();
            setTimeout(() => value.abort(new Error("Timeout")), ms);
            return value;
          }
        }
        host.AbortSignal = Signal;
        host.AbortController = class {
          constructor() {
            this.signal = new Signal();
          }
          abort(reason) {
            this.signal.abort(reason !== null && reason !== void 0 ? reason : new Error("Aborted"));
          }
        };
      }
    }
  });

  // ../../../AppData/Local/Temp/mangatan-mana-format/http.cjs
  var require_http2 = __commonJS({
    "../../../AppData/Local/Temp/mangatan-mana-format/http.cjs"(exports, module) {
      module.exports = { ...require_http(), ...require_abort() };
    }
  });
  return require_http2();
})();
