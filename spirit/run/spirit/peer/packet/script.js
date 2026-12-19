'use strict';
(function () {


var limits = (typeof process !== 'undefined' && process.versions && process.versions.node)
  ? spirit.requireScript('spirit/limits/script.js')
  : null;

var nodeCrypto = (typeof process !== 'undefined' && process.versions && process.versions.node) ? require('crypto') : null;
function definePacket() {
if (!limits || typeof limits.PAYLOAD_MAX !== 'number') {
  throw new Error(
    'packet.js needs js/limits.js loaded first — ' +
    'spirit/limits/script.js must be loaded before this file. ' +
    'A hard reload usually fixes it: the page is running a cached copy.'
  );
}

var PACKET_VERSION = 1;

var PACKET_MAX_TEXT = limits.PLAINTEXT_MAX;

var SEALED_LIMIT = limits.SEALED_MAX;

function byteLength(s) {
  var str = String(s);
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str).length;
  if (typeof Buffer !== 'undefined') return Buffer.byteLength(str, 'utf8');
  var n = 0;
  for (var i = 0; i < str.length; i += 1) {
    var c = str.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i += 1; }
    else n += 3;
  }
  return n;
}

var PACKET_ID_BYTES = 16;

function packetSecureHex(bytes) {
  if (typeof process !== 'undefined' && process.versions && process.versions.node) {
    try { return nodeCrypto.randomBytes(bytes).toString('hex'); }
    catch (e) { return ''; }
  }
  var webcrypto = (typeof globalThis !== 'undefined' && globalThis.crypto) || null;
  if (webcrypto && typeof webcrypto.getRandomValues === 'function') {
    var buf = new Uint8Array(bytes);
    webcrypto.getRandomValues(buf);
    var out = '';
    for (var i = 0; i < buf.length; i += 1) {
      out += (buf[i] < 16 ? '0' : '') + buf[i].toString(16);
    }
    return out;
  }
  return '';
}

function packetRandomId(random) {
  if (typeof random === 'function') {
    var out = '';
    while (out.length < PACKET_ID_BYTES * 2) {
      out += Math.floor(random() * 0x100000000).toString(16);
    }
    return out.slice(0, PACKET_ID_BYTES * 2);
  }
  return packetSecureHex(PACKET_ID_BYTES);
}

function packetEncode(app, body, opts) {
  var options = opts || {};
  var appId = String(app || '').trim();
  if (body === undefined) return { ok: false, error: 'body required' };

  var newId = options.id || packetRandomId(options.random);
  if (!newId) {
    return { ok: false, error: 'no secure randomness available for a packet id' };
  }

  var envelope = {};
  if (appId) envelope.app = appId;
  envelope.v = PACKET_VERSION;
  envelope.id = newId;
  envelope.body = body;

  var re = options.re === undefined || options.re === null ? '' : String(options.re);
  if (re) envelope.re = re;

  var text;
  try {
    text = JSON.stringify(envelope);
  } catch (e) {
    return { ok: false, error: 'body is not serialisable' };
  }
  if (typeof text !== 'string') return { ok: false, error: 'body is not serialisable' };
  if (typeof JSON.stringify(body) !== 'string') return { ok: false, error: 'body is not serialisable' };

  var sealedBytes = byteLength(JSON.stringify(text));
  if (sealedBytes > SEALED_LIMIT) {
    return {
      ok: false,
      error: 'packet too long: ' + sealedBytes + ' sealed bytes of ' + SEALED_LIMIT,
      length: sealedBytes,
      limit: SEALED_LIMIT,
    };
  }
  return { ok: true, text: text, envelope: envelope };
}

function packetIsEnvelope(text) {
  if (typeof text !== 'string') return false;
  var trimmed = text.trim();
  if (trimmed.charAt(0) !== '{') return false;
  var parsed;
  try { parsed = JSON.parse(trimmed); }
  catch (e) { return false; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
  if (parsed.v !== PACKET_VERSION) return false;
  if (parsed.app !== undefined && (typeof parsed.app !== 'string' || !parsed.app)) return false;
  if (!Object.prototype.hasOwnProperty.call(parsed, 'body')) return false;
  return true;
}

function packetDecode(text) {
  if (!packetIsEnvelope(text)) {
    return { legacy: true, app: null, body: typeof text === 'string' ? text : '' };
  }
  var parsed = JSON.parse(String(text).trim());
  return {
    legacy: false,
    app: typeof parsed.app === 'string' && parsed.app ? parsed.app : null,
    v: parsed.v,
    id: parsed.id,
    re: typeof parsed.re === 'string' ? parsed.re : '',
    body: parsed.body,
  };
}

function packetDecorate(message) {
  var decoded = packetDecode(message && message.text);
  var out = {};
  Object.keys(message || {}).forEach(function (key) { out[key] = message[key]; });
  out.packet = {
    legacy: !!decoded.legacy,
    app: decoded.app,
    id: decoded.id || null,
    re: decoded.re || '',
    body: decoded.body,
  };
  return out;
}

var packetApi = {
  VERSION: PACKET_VERSION,
  MAX_TEXT: SEALED_LIMIT,
  ID_BYTES: PACKET_ID_BYTES,
  randomId: packetRandomId,
  encode: packetEncode,
  decode: packetDecode,
  decorate: packetDecorate,
  isEnvelope: packetIsEnvelope,
};

if (typeof process !== 'undefined' && process.versions && process.versions.node) {
  module.exports = packetApi;
} else if (typeof window !== 'undefined') {
  Object.keys(packetApi).forEach(function (k) { pageOut[k] = packetApi[k]; });
}
}

var pageOut = {};
if (!(typeof process !== 'undefined' && process.versions && process.versions.node) && typeof module !== 'undefined' && module) module.exports = pageOut;
if ((typeof process !== 'undefined' && process.versions && process.versions.node) || limits) definePacket();
else { var gotLimits = window.spirit.requireScript('spirit/limits/script.js'); if (gotLimits && typeof gotLimits.then === 'function') gotLimits.then(function (got) { limits = got instanceof Error ? null : got || null; definePacket(); }); else { limits = gotLimits instanceof Error ? null : gotLimits || null; definePacket(); } }
}());
