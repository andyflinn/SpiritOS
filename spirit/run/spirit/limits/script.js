'use strict';
(function () {



var PLAINTEXT_MAX = 16384;

var PAYLOAD_MAX = 22528;

var WIRE_OVERHEAD = 246;

var WIRE_HEADROOM = 512;

var BODY_MAX = PAYLOAD_MAX + WIRE_HEADROOM;

var STREAM_EVENT_MAX = PAYLOAD_MAX + WIRE_HEADROOM;

var STREAM_BACKLOG_MAX = 2 * STREAM_EVENT_MAX;

function bytesOfJson(v) {
  var s = JSON.stringify(v);
  return typeof Buffer !== 'undefined' ? Buffer.byteLength(s, 'utf8') : new TextEncoder().encode(s).length;
}
function fitsWrapped(text, from, to, sig) {
  return bytesOfJson({
    v: 1,
    body: { forward: { from: String(from || ''), to: String(to || ''), text: String(text || ''), sig: String(sig || '') } },
  }) <= PAYLOAD_MAX;
}

function fitsWrappedReply(text, from, sig) {
  return bytesOfJson({
    v: 1,
    body: { ok: true, status: 200, forwarded: { from: String(from || ''), text: String(text || ''), sig: String(sig || '') } },
  }) <= PAYLOAD_MAX;
}

var SEAL_ENVELOPE = 169;

var SEALED_MAX = 3 * Math.floor((PAYLOAD_MAX - SEAL_ENVELOPE) / 4);

var ANSWER_MAX = Math.floor(SEALED_MAX / 2);

var CACHE_MAX_PAGE = 1024 * 1024;
var CACHE_MAX_NODE = 16 * 1024 * 1024;
var MAX_LAB_NODES = 8;


function fitsSealed(text) {
  return bytesOfJson(String(text === undefined ? '' : text)) <= SEALED_MAX;
}

function boundedGet(answer, maxBytes) {
  var cap = typeof maxBytes === 'number' && maxBytes > 0 ? Math.floor(maxBytes) : PLAINTEXT_MAX;
  var bytes = unescape(encodeURIComponent(JSON.stringify(answer))).length;
  if (bytes <= cap) return answer;
  return { status: 413, code: 'answer-too-large', bytes: bytes, error: 'answer too large for a packet' };
}

var SEAT_STREAMS = 3;
var nodeFs = null;
var nodeOs = null;
function platformFrom(m) {
  if (m.platform === 'win32') return 'windows';
  var arm = /^arm/.test(String(m.arch)) ? '-' + m.arch : '';
  if (m.platform !== 'linux') return m.platform + arm;
  if (/microsoft/i.test(String(m.version || '') + ' ' + String(m.release || ''))) return 'wsl';
  var id = /^ID=["']?([A-Za-z0-9._-]+)["']?\s*$/m.exec(String(m.osRelease || ''));
  return (id ? id[1].toLowerCase() : 'ubuntu') + arm;
}
function readOrNull(p) {
  try { return nodeFs.readFileSync(p, 'utf8'); } catch (e) { return null; }
}
function platformName() {
  if (typeof process === 'undefined' || !process.versions || !process.versions.node) return '';
  return platformFrom({ platform: process.platform, arch: process.arch, version: readOrNull('/proc/version') || '', release: nodeOs.release(), osRelease: readOrNull('/etc/os-release') });
}
var MEMBER_IDLE_BYTES = { ubuntu: 29700, windows: 63555, wsl: 54990 };
function memberCostText(src, platform, bytes) {
  var at = /^var MEMBER_IDLE_BYTES = \{([^}\n]*)\};\r?$/m.exec(String(src || ''));
  if (!at) return null;
  var by = {};
  at[1].split(',').forEach(function (p) { var m = /^\s*["']?([A-Za-z0-9._-]+)["']?\s*:\s*(\d+)\s*$/.exec(p); if (m) by[m[1]] = Number(m[2]); });
  by[platform] = Math.round(Number(bytes));
  var line = 'var MEMBER_IDLE_BYTES = { ' + Object.keys(by).sort().map(function (k) { return (/^[A-Za-z_$][\w$]*$/.test(k) ? k : "'" + k + "'") + ': ' + by[k]; }).join(', ') + ' };';
  return String(src).replace(/^var MEMBER_IDLE_BYTES = \{[^}\n]*\};/m, line);
}
function ownIdleBytes() {
  return MEMBER_IDLE_BYTES[platformName()] ||
    Math.max.apply(null, Object.keys(MEMBER_IDLE_BYTES).map(function (k) { return MEMBER_IDLE_BYTES[k]; }));
}
function countFor(ramLimitMB, atRestMB, perMember) {
  var mb = Number(ramLimitMB);
  if (!(mb > 0)) return null;
  var rest = Number(atRestMB) > 0 ? Number(atRestMB) : 0;
  return Math.max(0, Math.floor((mb - rest) * 1048576 / perMember));
}
function membersFor(ramLimitMB, atRestMB, idleBytes) {
  var idle = Number(idleBytes) > 0 ? Number(idleBytes) : ownIdleBytes();
  return countFor(ramLimitMB, atRestMB, idle + SEAT_STREAMS * STREAM_BACKLOG_MAX);
}
function idleMembersFor(ramLimitMB, atRestMB, idleBytes) {
  return countFor(ramLimitMB, atRestMB, Number(idleBytes) > 0 ? Number(idleBytes) : ownIdleBytes());
}

var limitsApi = {
  SEAT_STREAMS: SEAT_STREAMS,
  MEMBER_IDLE_BYTES: MEMBER_IDLE_BYTES,
  platformName: platformName,
  platformFrom: platformFrom,
  ownIdleBytes: ownIdleBytes,
  memberCostText: memberCostText,
  membersFor: membersFor,
  idleMembersFor: idleMembersFor,
  boundedGet: boundedGet,
  PAYLOAD_MAX: PAYLOAD_MAX,
  PLAINTEXT_MAX: PLAINTEXT_MAX,
  SEAL_ENVELOPE: SEAL_ENVELOPE,
  SEALED_MAX: SEALED_MAX,
  ANSWER_MAX: ANSWER_MAX,
  CACHE_MAX_PAGE: CACHE_MAX_PAGE,
  CACHE_MAX_NODE: CACHE_MAX_NODE,
  MAX_LAB_NODES: MAX_LAB_NODES,
  fitsSealed: fitsSealed,
  WIRE_OVERHEAD: WIRE_OVERHEAD,
  WIRE_HEADROOM: WIRE_HEADROOM,
  BODY_MAX: BODY_MAX,
  STREAM_EVENT_MAX: STREAM_EVENT_MAX,
  STREAM_BACKLOG_MAX: STREAM_BACKLOG_MAX,
  fitsWrapped: fitsWrapped,
  fitsWrappedReply: fitsWrappedReply,
};

if (typeof process !== 'undefined' && process.versions && process.versions.node) {
  module.exports = limitsApi;
  require('../script.js');
  nodeFs = require('fs');
  nodeOs = require('os');
} else if (typeof window !== 'undefined') {
  if (typeof module !== 'undefined' && module) module.exports = limitsApi;
}
}());
