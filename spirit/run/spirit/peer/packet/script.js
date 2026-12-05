'use strict';
// ITS NAMES STAY ITS OWN (goal/G47.1; Andy: "is there any motherfucking reason that this fucking shit cannot be fucking
// contained in the motherfucking spirit objects"): a page loads this file through a script tag, so the whole of it runs
// inside one function, and what it hands out goes onto the spirit object or module.exports, never the window.
(function () {

// One door for every app.
//
// The relay carries `{ from, to, text }` and signs
// `send\n<from>\n<to>\n<text>`. None of that changes here, and that is
// the whole point of this file: the envelope lives INSIDE `text`, so a
// relay running today's code stores and returns it without knowing what
// it is. No relay.js change, no spirit-3 update, no version skew — which
// is exactly what the inbox-signature cycle just cost when the wire did
// have to move.
//
//   text = JSON.stringify({ app: "relay-chat", v: 1, id: "…", body: … })
//
// …and optionally `re`, the request hash of the packet this one is
// about: the protocol's "regarding", added 2026-09-13. Omitted entirely
// when there is nothing to regard, so an ordinary packet is byte-for-byte
// what it was before the field existed.
//
// `app` is the packet name of the app that sent it, not a shell app id
// and not a path. `body` is whatever that app wants to say: a string for
// chat, an object for anything with structure. `id` is unique per send —
// the relay assigns its own message id, but that one belongs to the
// relay, and an app that wants to recognise its own traffic across a
// re-read needs one it minted itself.
//
// What is deliberately NOT in here: a second signature (the send is
// already signed end to end), a timestamp (the relay's `sentAt` is the
// only clock two peers share), and any label (labels are display; a peer
// is a key).

// limits.js IS dual target — the relay and server.js read it too, which is
// why it stays up in spirit/ while this file sits in spirit/client/. Required
// from one directory up on the node, read off `window.spirit.limits` in the
// page. spirit.js requires limits.js before packet.js for exactly that
// reason (spirit.peerPost).
var limits = (typeof process !== 'undefined' && process.versions && process.versions.node)
  ? require('../../script.js').requireScript('spirit/limits/script.js')
  : null;

// WHAT IT NEEDS, IT LOADS ITSELF (rule/26; goal/G47.1, Andy: "cw, FIX IT!", after the classifier found this file failing
// in a page loaded alone): in a page with no limits yet, this file asks for spirit/limits/script.js and defines itself once it is
// in. A spirit.requireScript made while this file runs is one its own require waits for (spirit.js, requireOne's collecting), so
// whoever required packet.js finds it defined. On the node, and in a page that has the limits, it is defined at once.
// Node's own crypto, held once on the node (goal/G49.46); a page has none and asks webcrypto.
var nodeCrypto = (typeof process !== 'undefined' && process.versions && process.versions.node) ? require('crypto') : null;
function definePacket() {
// SAY WHICH SCRIPT IS MISSING, rather than dying on `undefined.PAYLOAD_MAX`.
//
// A page holding a cached copy from before limits.js existed loads
// this file with no global to read, and the bare property access throws a
// TypeError at parse-adjacent time — which kills packet.js, and with it
// every app that sends anything, with a message naming neither file.
//
// The page is then simply broken in a way that looks like the node
// forgetting things rather than like a script failing to load.
if (!limits || typeof limits.PAYLOAD_MAX !== 'number') {
  throw new Error(
    'packet.js needs js/limits.js loaded first — ' +
    'spirit/limits/script.js must be loaded before this file. ' +
    'A hard reload usually fixes it: the page is running a cached copy.'
  );
}

var PACKET_VERSION = 1;

// The relay's own limit, checked there against the encoded string. An
// envelope that would be refused is refused here instead, so an app
// learns its packet is too big without a round trip and without the
// relay counting it against a rate limit.
//
// IT SAID 1024 AND THE RELAY SAID 16384 — the same measurement of the
// same string, disagreeing by 16×, with this comment claiming to mirror
// a number it undercut. Every app was capped at a sixteenth of what the
// relay would take. One rule, one place: spirit/limits/script.js.
// PLAINTEXT_MAX since cycle 10's R6: an app composes a packet and the node
// seals it afterwards, so what an app may build is the plaintext bound.
// Against the wire figure every app would be told it has 22 KB and be
// refused at about 16.
var PACKET_MAX_TEXT = limits.PLAINTEXT_MAX;

// ── AND THE BOUND THAT ACTUALLY DECIDES ──────────────────────────────
//
// SEALED_MAX is derived from PAYLOAD_MAX in limits.js rather than written
// down beside it (Andy's principle, 2026-09-26: "certain fixed values
// ("constants") must be derived from underlying constants").
var SEALED_LIMIT = limits.SEALED_MAX;

// DUAL TARGET, so no Buffer. See the note at the top of this file: this
// runs in the browser from a <script> tag as well as under node, and
// `Buffer` exists in only one of them. TextEncoder is in both; the manual
// count is for anything older than either.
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

// 128 bits. It was 64, from Math.random, and both halves were wrong for
// what this field is about to become (design/relay/ROUTER.md §6).
//
// Math.random is not a CSPRNG — V8's is xorshift128+, seeded per context,
// and its future output is recoverable from enough of its past. That was
// harmless while `id` was only an app-level tag for recognising your own
// traffic across a re-read. It stops being harmless the moment the hash
// of an envelope becomes a ROUTING KEY: a predictable id is a predictable
// hash, the id becomes a nonce in a construction that depends on
// unpredictability, and a guessable sequence lets an observer count and
// correlate somebody's traffic.
//
// (The old one lost entropy a second way, quietly: it built the string
// from `.toString(16)` of each draw, so any value with leading zeros
// contributed fewer than its 32 bits.)
//
// 128 bits rather than 64 because it is the same line of code and the
// envelope has a cap far larger than this (spirit/limits/script.js), so sixteen more
// characters cost nothing. That cap was 1024 when this was written and is
// 16384 now; the sentence was true of the number rather than of the
// reason, which is why it is stated as the reason here.
// The collision odds were never the argument — unpredictability was.
var PACKET_ID_BYTES = 16;

// Isomorphic, the way ownerBadge.js is: the rule is shared, the source of
// randomness is not: node's crypto is held above, on the node alone.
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
  // NO FALLBACK TO Math.random. A silent downgrade to a predictable
  // source is the exact bug this replaced, and it would be invisible
  // afterwards. Nothing here can sign without crypto.subtle anyway, so a
  // context without randomness was never going to get a packet sent.
  return '';
}

// `random` stays a TEST SEAM and nothing else: a function returning 0..1,
// used only where a suite needs a predictable string. Production never
// passes it, and anything that does has opted out of the paragraph above.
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

// Wraps a body for the wire. `opts.id` and `opts.random` are injectable
// so a test can assert an exact string instead of a shape.
function packetEncode(app, body, opts) {
  var options = opts || {};
  // ── AN APP IS OPTIONAL, BECAUSE NOT EVERY PACKET IS FOR ONE ─────────
  //
  //   Andy: "nothing in node and relay should know about apps."
  //
  // `app` says which app ON THE RECIPIENT NODE a packet is for, and the
  // shell is the only thing that reads it — `deliverPackets` begins "no
  // envelope: addressed to no app". A packet addressed to a RELAY has no
  // such app, and requiring one made the node and the box each invent the
  // string `relay` and write it into bytes neither of them ever parses.
  //
  // It also left `relay` impersonatable: while every packet had to name
  // an app, an app could name itself that. A system packet is now the one
  // with NO app, which nothing claiming to be an app can forge.
  var appId = String(app || '').trim();
  if (body === undefined) return { ok: false, error: 'body required' };

  var newId = options.id || packetRandomId(options.random);
  // Refused rather than sent with a weak one. An envelope without a
  // unique, unguessable id is one the router cannot key on safely, and
  // "probably random enough" is not a thing this can report later.
  if (!newId) {
    return { ok: false, error: 'no secure randomness available for a packet id' };
  }

  // OMITTED, NOT EMPTIED. A packet with no app is one addressed to a box
  // rather than to somebody behind it; writing `app: ""` would be the
  // node inventing a value for a question that does not apply to it.
  var envelope = {};
  if (appId) envelope.app = appId;
  envelope.v = PACKET_VERSION;
  envelope.id = newId;
  envelope.body = body;

  // REGARDING. The request hash of the packet this one is about — an
  // email Re:, with proof attached.
  //
  //   Andy: "this has nothing to do with chat. it's a protocol feature,
  //   similar to an email's Re: (regarding) field in meaning but much
  //   more specific."
  //
  // It is a HASH and not the `id` above, and the difference is the whole
  // value of it: `id` is a number the sender picked, so a reference to it
  // is merely asserted. The request hash is taken over the exact bytes
  // that were signed, so anyone holding the original can recompute it and
  // check. Both ends already have it without being told — the sender gets
  // it back from its own post, the receiver derives it from what arrived
  // (ROUTER.md §2: no hash is ever sent).
  //
  // NOT the route table's key in any live sense. That entry is swept
  // after five seconds by default (router.js DEFAULT_TTL_MS), which is the
  // window a sender stands waiting for a reply. This outlives it by as long as
  // somebody keeps the packet: "regarding the thing you said on Tuesday"
  // is a new post that NAMES an old one, not an answer to a request still
  // in flight. Those are different mechanisms and conflating them would
  // give threading a five-second memory.
  //
  // OMITTED WHEN ABSENT, so a packet that regards nothing is byte-for-byte
  // what it was before this field existed.
  var re = options.re === undefined || options.re === null ? '' : String(options.re);
  if (re) envelope.re = re;

  var text;
  try {
    text = JSON.stringify(envelope);
  } catch (e) {
    // A body with a cycle in it, or something JSON cannot express.
    return { ok: false, error: 'body is not serialisable' };
  }
  if (typeof text !== 'string') return { ok: false, error: 'body is not serialisable' };
  // A function or a symbol as the body is dropped by JSON.stringify without a word, which would send a packet with no
  // body: refused as what it is.
  if (typeof JSON.stringify(body) !== 'string') return { ok: false, error: 'body is not serialisable' };

  // ── MEASURED IN THE UNIT THAT BINDS, NOT IN CHARACTERS ────────────
  //
  // This said `text.length > PACKET_MAX_TEXT`, and that was the whole
  // defect in one line: the right place, the right refusal code, the wrong
  // quantity. `.length` counts UTF-16 units; the wire counts bytes after
  // the node escapes and seals. So 16,384 characters of ordinary French or
  // Chinese passed here and then could not be sealed, and the sender was
  // told nothing it could act on.
  //
  // Measured at the old ceiling: ASCII seals to 22,049 and fits, newlines
  // to 32,945, quotes and accented to 43,841, CJK to 65,633, against a
  // wire bound of 22,528.
  //
  //   Andy, 2026-09-26: "that is the requester's problem, if ou want to
  //   encode in fance unicode or whatever, you better make sure the
  //   message doesn't pop the limit, if you want to send an elephant, you
  //   better slice it to pieces first." And: "the restaurant server a meal
  //   with a fork, it's your problem if you overload the fork. not the
  //   restaurants."
  //
  // The product does not grow to fit the load. But a diner can only avoid
  // overloading the fork if the fork's size is stated in the units of the
  // load — so this refuses in bytes and SAYS the byte figures.
  //
  // WHY HERE AND NOWHERE ELSE (wsl-claude, 2026-09-26): the composer is
  // the only place that can refuse before anything is signed or sent. A
  // second check on the sender's node would be a second opinion about one
  // fact, and the first thing it would do is disagree with this one at
  // some boundary. the hub already passes this error through
  // unchanged rather than wording it again.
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

// Is this string one of ours? Deliberately strict: an object with the
// three fields and the version we know. Anything else — a plain chat
// line, a number, JSON somebody else wrote, half a packet — is not an
// envelope, and the caller decides what that means.
function packetIsEnvelope(text) {
  if (typeof text !== 'string') return false;
  var trimmed = text.trim();
  if (trimmed.charAt(0) !== '{') return false; // cheap, and most lines are chat
  var parsed;
  try { parsed = JSON.parse(trimmed); }
  catch (e) { return false; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
  if (parsed.v !== PACKET_VERSION) return false;
  // AN APP IS OPTIONAL. It says which app on the recipient NODE a packet
  // is for; a packet addressed to a relay has none, and demanding one
  // made the box write a name it never reads. What still makes this an
  // envelope rather than a chat line is the SHAPE: a version we know and
  // a body. A plain string is not JSON, and hand-typed JSON has neither.
  if (parsed.app !== undefined && (typeof parsed.app !== 'string' || !parsed.app)) return false;
  if (!Object.prototype.hasOwnProperty.call(parsed, 'body')) return false;
  return true;
}

// Every relay in existence already holds plain strings, and so does
// every peerfile. So decode never fails: a string that is not an
// envelope comes back as legacy, which is what "this is a chat line
// somebody sent before packets existed" means. The reader decides.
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
    // '' rather than undefined for a packet that regards nothing, so a
    // reader never has to know whether the field was absent or empty.
    re: typeof parsed.re === 'string' ? parsed.re : '',
    body: parsed.body,
  };
}

// A MESSAGE, WITH ITS ENVELOPE READ. Every field the message already had
// is kept untouched and `packet` is added beside them — the reader of a
// decorated message can still see the raw `text`, which is what makes
// this additive rather than a translation.
//
// It lives here, and not where it was born (hub.decorateWithPacket, on
// the `inbox` path), because the router grew a second arrival path in
// 2026-09-13 and two transports building `message.packet` in two files
// is one drift away from an app seeing a different shape depending on
// which road a line travelled. One function, both callers.
function packetDecorate(message) {
  var decoded = packetDecode(message && message.text);
  var out = {};
  Object.keys(message || {}).forEach(function (key) { out[key] = message[key]; });
  out.packet = {
    legacy: !!decoded.legacy,
    app: decoded.app,
    id: decoded.id || null,
    // What this packet is about, if anything. Every app gets it and most
    // will ignore it — which is the point of a protocol field rather than
    // a convention each app invents in its own body.
    re: decoded.re || '',
    body: decoded.body,
  };
  return out;
}

var packetApi = {
  VERSION: PACKET_VERSION,
  // THE BOUND THIS FILE ACTUALLY ENFORCES, not the one it used to. The
  // suite's rule is that the limit is ASKED FOR and never restated, so this
  // export has to move when the check moves or the test agrees with the
  // wrong half of a disagreement — which is exactly what happened when this
  // said 1024 while the relay said 16384 about the identical string.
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
  // WHAT IT HANDS OUT GOES THROUGH THE LOADER (goal/G49.23, box v9: "spirit.requireScript() places it's return objects"; goal/G49.9:
  // a script reaches another only through what spirit.requireScript hands back): on a page as in node, the module box the loader
  // hands every own script; it places the object at its path, and nothing here writes the spirit object. The object was put out
  // as this file ran (below), and is filled here.
  Object.keys(packetApi).forEach(function (k) { pageOut[k] = packetApi[k]; });
}
}

// ON A PAGE ITS OBJECT IS PUT OUT AS THE FILE RUNS, filled once the limits are in (goal/G49.23): the loader reads what a script put
// out right after it ran, so one set later is never placed; the limits' require, made as it runs, is one the loader waits for
// before it hands this file's object to anyone, so whoever gets it gets it filled.
var pageOut = {};
if (!(typeof process !== 'undefined' && process.versions && process.versions.node) && typeof module !== 'undefined' && module) module.exports = pageOut;
if ((typeof process !== 'undefined' && process.versions && process.versions.node) || limits) definePacket();
// On a page, the limits as spirit.requireScript hands them back (goal/G49.23), never read at their place.
else window.spirit.requireScript('spirit/limits/script.js').then(function (got) { limits = got || null; definePacket(); });
}());
