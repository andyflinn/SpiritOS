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

var CACHE_MAX_PAGE = 512 * 1024;
var CACHE_MAX_NODE = 16 * 1024 * 1024;
var MAX_LAB_NODES = 8;


function fitsSealed(text) {
  return bytesOfJson(String(text === undefined ? '' : text)) <= SEALED_MAX;
}

function boundedGet(answer, maxBytes) {
  var cap = typeof maxBytes === 'number' && maxBytes > 0 ? Math.floor(maxBytes) : PLAINTEXT_MAX;
  var bytes = unescape(encodeURIComponent(JSON.stringify(answer))).length;
  if (bytes <= cap) return answer;
  return { ok: false, status: 413, code: 'answer-too-large', bytes: bytes, error: 'answer too large for a packet' };
}

var SEAT_STREAMS = 3;
var nodeFs = null;
var nodeOs = null;
function platformName() {
  if (typeof process === 'undefined' || !process.versions || !process.versions.node) return '';
  if (process.platform === 'win32') return 'windows';
  if (process.platform === 'linux') {
    var v = '';
    try { v = nodeFs.readFileSync('/proc/version', 'utf8'); } catch (e) { v = ''; }
    return /microsoft/i.test(v + ' ' + nodeOs.release()) ? 'wsl' : 'ubuntu';
  }
  return process.platform;
}
var MEMBER_IDLE_BYTES = { ubuntu: 46521, windows: 64155, wsl: 50148 };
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
  ownIdleBytes: ownIdleBytes,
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
