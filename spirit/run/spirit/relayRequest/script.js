'use strict';
require('../script.js');

// spirit/run/spirit/relayRequest/script.js
// THE ONE OUTBOUND DOOR ONTO A PUBLIC RELAY.
//
// AGENT.md, Comms: all comms go through one interface, and `peerPost` owns
// the mechanics — signing, the hash computed and never sent, dispatch by
// that hash. This is the socket that interface is HANDED, as
// `opts.request`, and the only place in node code that `http` and `https`
// appear for an outbound call to a relay (server.js's proxy, handleGenericProxy,
// uses them for net.fetch).
//
// ── WHY IT LEFT hub.js ───────────────────────────────────────────────
//
//   Andy: "we have one component that provides signed requests over http
//   in public. all other components must use that interface. no
//   exception."
//
// It lived inside hub.js, which is the NODE's hub — so a relay could not
// reach it without requiring the node's own machinery, and the only paths
// left to a relay were to reach for `http` itself or to go without. Both
// are the rule being broken; the second is how "we will wire it later"
// becomes a second transport.
//
// Nothing about it was ever node-specific. It is a free function over a
// URL and a path, with no state, no identity and no opinion about who is
// calling — which is exactly why it could move without a caller noticing.
//
// ── WHAT IT REFUSES: relayUrl.js's assertRelayUrl ────────────────────
//
// https, or http to loopback, checked before any socket opens. The check
// itself lives in relayUrl.js: Andy's decision (goal/G22.4), "the relay
// address check (assertRelayUrl) moves out of relayRequest.js into a
// module of its own, since it sends nothing; the relay library then means
// only traffic on the wire." This file exports transport and nothing else.

const http = require('http');
const https = require('https');
const { PassThrough } = require('stream');
// The one body reader (goal/G16.6), serveCommon's (goal/G40.6).
const readBody = spirit.requireScript('spirit/server/script.js').readBody;
const limits = spirit.requireScript('spirit/limits/script.js');
const assertRelayUrl = spirit.requireScript('spirit/relayUrl/script.js').assertRelayUrl;

// ── WHAT THE ANSWER MAY COST, AND HOW LONG IT MAY TAKE (goal/G16.6) ──
//
// S10 of the review of 2026-10-10: this hop had no deadline, no size cap
// and no handler on the answer stream, so a relay — or anything that has
// taken a relay's address — could stream an endless body into the node's
// RAM, or hold the socket open and never finish, and the node waited for
// ever. `pipeRequest` below has had both since G18; this is the same
// discipline on the public hop.
//
// THE DEADLINE IS A DEADLINE, not an idle timer, for pipeRequest's own
// reason: a sender dribbling a byte at a time never trips `setTimeout` on
// the socket. 30 s is `peerPost`'s own public patience (PUBLIC_PATIENCE_MS), so a hop that
// outlives it is already past the point where its caller gave up.
//
// AND THE SIZE IS limits.BODY_MAX, WHICH IS NOT THIS FILE'S NUMBER TO
// CHOOSE. A first build picked 1 MiB of its own, reasoning that this
// function also fetches a node's PAGES and the shell bundle is 148 KB.
// Andy ruled it out, 2026-10-11: "and answer from a relay is ALWAYS
// bounded by MAX_PAYLOAD. how the hell could it be otherwise?" and "no
// shell bundle ever comes through relays." So the bound is the one the
// wire already has, and a second figure beside it was the bug being
// repeated — limits.js exists because two numbers for one rule is the bug.
// A caller that knows better passes `opts.answerMax`, which is how the
// suites fetch a local node's page through this same function.
const RELAY_ANSWER_DEADLINE_MS = 30000;

// isLoopbackHost and assertRelayUrl STOOD HERE; they are relayUrl.js's
// (goal/G22.4, Andy's decision quoted at the top of this file).

// Answers `{ status, text }` — never throws on a status, because a refusal
// is an answer and the caller decides what it means. It rejects only when
// there was no answer at all.
//
// VERBATIM from hub.js. A first draft of this file retyped it and quietly
// changed three things — it dropped the explicit `Host` header, defaulted
// the port, and split the body write from the end. None of those was
// intended and the Host one is load-bearing: server.js checks it. A move
// that rewrites is not a move.
function relayRequest(relayUrl, method, pathname, bodyObj, extraHeaders, opts) {
  var o = opts && typeof opts === 'object' ? opts : {};
  var timeoutMs = Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : RELAY_ANSWER_DEADLINE_MS;
  var answerMax = Number(o.answerMax) > 0 ? Number(o.answerMax) : limits.BODY_MAX;
  return new Promise(function (resolve, reject) {
    var target;
    try { target = assertRelayUrl(relayUrl + pathname); }
    catch (e) { reject(e); return; }
    var payload = bodyObj == null ? '' : JSON.stringify(bodyObj);
    var done = false;
    var deadline = null;
    // One settle, whichever of the three arrives first: the answer, the
    // deadline, or the socket's own error.
    function finish(err, answer) {
      if (done) return;
      done = true;
      clearTimeout(deadline);
      if (err) reject(err); else resolve(answer);
    }
    var lib = target.protocol === 'https:' ? https : http;
    var req = lib.request({
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port,
      path: target.pathname + target.search,
      method: method,
      headers: Object.assign({
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'Host': target.host
      }, extraHeaders || {})
    }, function (res) {
      // ONE READER, CAPPED AND NAMED (goal/G16.6). The answer's bytes are
      // copied and decoded once, so a character split across two TCP
      // chunks arrives whole; past the cap it is refused by name and the
      // socket is cut, so the refusal does not cost what it refused.
      readBody(res, {
        max: answerMax,
        code: 'relay-answer-too-large',
        message: 'relay answer too large',
      }).then(function (text) {
        finish(null, { status: res.statusCode, text: text });
      }, function (e) { finish(e); });
    });
    // A DEADLINE, NOT AN IDLE TIMER — pipeRequest's reasoning below.
    deadline = setTimeout(function () {
      var err = new Error('the relay did not answer within ' + timeoutMs + ' ms');
      err.code = 'relay-did-not-answer';
      finish(err);
      req.destroy();
    }, timeoutMs);
    req.on('error', function (e) { finish(e); });
    req.end(payload);
  });
}

// ── THE OWNER NODE'S ONE HOP TO AN APP SERVER ON ITS OWN BOX ─────────
//
// public-app-server/G17, the last leg. Andy, 2026-09-27, on where the node
// reaches its app servers from: the recommendation "(a)" was THIS file, so
// the oneDoor tally does not move ("go."), and "i explicitly permit the two
// new/proposed interfaces/api' for communication from node to appserver".
//
// A named pipe on Windows, a socket file elsewhere, never a port (G18): a
// pipe is reachable only by this user, and no other program on the box can
// knock on the app's door past the node.
//
// Answers { status, text, type } or { refused: <code> }, and never throws:
//   app-not-running      nothing listens on the pipe
//   app-did-not-answer   it did not finish within timeoutMs
//   app-answer-too-large the answer outgrew answerMax, cut unread
// Only the content type crosses, each way (Andy's go on "exactly ONE
// header"): no cookies, no auth, no forwarded address.
function pipeRequest(pipePath, method, pathname, bodyText, opts) {
  var o = opts || {};
  var timeoutMs = Number(o.timeoutMs) > 0 ? Number(o.timeoutMs) : 10000;
  var answerMax = Number(o.answerMax) > 0 ? Number(o.answerMax) : Infinity;
  return new Promise(function (resolve) {
    var done = false;
    var deadline = null;
    function finish(answer) { if (!done) { done = true; clearTimeout(deadline); resolve(answer); } }
    var payload = bodyText == null ? '' : String(bodyText);
    var headers = { 'Content-Length': Buffer.byteLength(payload), 'Host': 'localhost' };
    if (o.type) headers['Content-Type'] = String(o.type);
    // The caller's own headers ride along (apiAuth/G1.13: the door
    // forwards who asked, out of band of the body).
    if (o.headers) Object.keys(o.headers).forEach(function (h) { headers[h] = String(o.headers[h]); });
    var lib = http;
    var req = lib.request({
      socketPath: String(pipePath || ''),
      path: String(pathname || '/'),
      method: String(method || 'GET').toUpperCase(),
      headers: headers,
    }, function (res) {
      // THE SAME ONE READER as the public hop above (goal/G16.6). This had
      // its own copy of the collect-count-concat knot: correct, since G18,
      // but a copy — and Andy's ruling on this item was "one single piece
      // of shared code must ensure that raw bytes are copied. precisely."
      // The cap and the refusal keep their own words, because a pipe's
      // caller reads `refused` and never catches.
      readBody(res, { max: answerMax, code: 'app-answer-too-large' }).then(function (text) {
        const answer = {
          status: res.statusCode,
          text: text,
          type: String(res.headers['content-type'] || ''),
        };
        // The server's no-rush mark, out of band like the caller headers
        // in (fileTransfer goal/G1.3); absent, nothing is added.
        if (res.headers['x-spirit-kind'] === 'background') answer.kind = 'background';
        finish(answer);
      }, function (e) {
        if (e && e.code === 'app-answer-too-large') { finish({ refused: 'app-answer-too-large', bytes: e.bytes, max: e.max }); req.destroy(); }
        else finish({ refused: 'app-not-running' });
      });
    });
    // A DEADLINE, NOT AN IDLE TIMER. req.setTimeout fires only on silence,
    // so an app sending a byte every 300 ms never tripped it, outran the
    // door's wait and broke the nesting under appFaceApp's (wsl-claude's
    // finding on 62e2b96, reproduced at 3 s against a 1 s limit).
    deadline = setTimeout(function () { finish({ refused: 'app-did-not-answer' }); req.destroy(); }, timeoutMs);
    req.on('error', function () { finish({ refused: 'app-not-running' }); });
    req.end(payload);
  });
}

// ── A STREAMED UPLOAD TO A RELAY (goal/G30.10) ───────────────────────
//
// Andy's box: "The home node's face uploads go through relayRequest, the one
// outbound door, as a streamed upload; faceHome reaches for no http of its
// own." faceStream is not a peerPost (goal/G30.14): no post limit and no
// size cap, a file piped whole, and the live updates one upload that stays
// open as long as the face does. So no deadline and no buffered body here:
// the caller writes, each write goes out as it is made (chunked, no length
// known), and ends it. The relay's answer is read and dropped; the caller
// hears 'response', 'error' and 'close' on the request it is handed.
//
// The same address rule as relayRequest: an address assertRelayUrl refuses
// is refused before any socket opens, said on the request's 'error'.
function relayUpload(relayUrl, pathname, extraHeaders) {
  var target;
  try { target = assertRelayUrl(relayUrl + pathname); }
  catch (e) {
    var refused = new PassThrough();
    process.nextTick(function () { refused.destroy(e); });
    return refused;
  }
  var lib = target.protocol === 'https:' ? https : http;
  var req = lib.request({
    protocol: target.protocol,
    hostname: target.hostname,
    port: target.port,
    path: target.pathname + target.search,
    method: 'POST',
    headers: Object.assign({
      'Content-Type': 'application/octet-stream',
      'Transfer-Encoding': 'chunked',
      'Host': target.host
    }, extraHeaders || {})
  }, function (res) { res.resume(); });
  return req;
}

module.exports = {
  pipeRequest: pipeRequest,
  relayRequest: relayRequest,
  relayUpload: relayUpload,
  RELAY_ANSWER_DEADLINE_MS: RELAY_ANSWER_DEADLINE_MS,
};
