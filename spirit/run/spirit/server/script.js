'use strict';
// spirit/run/spirit/server/script.js
// THE ONE SERVER (goal/G49.25, box v16; Andy: "There is only ONE server, the relay differs only by the fact that it has a "relay"
// branch."): the node server, for node and relay alike. "spirit/server/script.js is THE server, for node and relay alike: the actual
// node server ... moves into it." "spirit.server.serveCommon goes: spirit/server/script.js takes ALL of
// its jobs" (Andy: "i mean "ALL" of serve common"). "spirit.server.app remains what it is."
//
// IT STARTS A SERVER ONLY WHEN NODE WAS STARTED WITH IT (box v16): required by another script (the peer post, the relay request),
// it starts nothing and hands out its helpers, below. Started, it is the launcher (goal/G48.5):
//
//   node spirit/server/script.js [--node] [args]        a personal node, startNode() below
//   node spirit/server/script.js --relay [args]         a public relay: startNode() too, relayPart() mounted on it (goal/G49.37)
//   node spirit/server/script.js --app <script> [args]  one server process, spirit/server/app/script.js, the app's script after it
//
// THE START COMMANDS IN USE STAY VALID (goal/G48.5: "no Flag Day"): a node starts with "node spirit/server/script.js", a relay with
// "node spirit/server/script.js --relay" (bash/systemd/spirit-relay.service), and --relay may stand anywhere among the arguments.
// --app stands first, so the node's start check reads it in a fixed place (spirit/job/engine/script.js, RH1). ONE MODE, AN UNKNOWN
// ONE REFUSED; every argument after the mode reaches the server unchanged (--port, --email, --help). A relay that refuses to start
// exits 78 by itself (STARTUP_REFUSED); nothing here catches it.
//
// The spirit object first, as the global spirit (goal/G40.1).
require('../script.js');
if (require.main === module && process.argv.slice(2).indexOf('--relay') !== -1) spirit.IS_RELAY = true;
// THIS PROCESS IS A RELAY (goal/G49.25, box v16: "when spirit/server/script.js is launched with --relay, it sets spirit.IS_RELAY to
// true immediately after spirit/script.js is loaded, before spirit.fs is used"), the line above; nothing else sets it.
const spiritTime = spirit.requireScript('spirit/time/script.js'); // the one writer of an ISO time (goal/G49.59, dates everywhere: toISOString stands only in the doc writers)

// ══ WHAT EVERY SERVER NEEDS: THE HELPERS (serveCommon's, goal/G49.25) ══════════════════════════════════════════════════════════
// ── WHAT BOTH SERVERS NEED, AND NOTHING EITHER ONE OWNS ──────────────
//
// Cycle 0 (design/principles/NODE-AND-RELAY.md, 2026-09-19) made the node and the relay separate startup modules; since
// goal/G49.25 they are one server again, this file, and a relay is that server with spirit.IS_RELAY true. What is
// here is what both of them answer HTTP with: reading a body, sending a
// file, refusing too big or malformed, saying which build this is.
//
// It requires no transport. Each entry point makes its own server
// (oneDoor.js counts that); this module only handles the requests they
// hand it.

// NOTHING IS REQUIRED TWICE (goal/G49.46; Andy: "re-requiring is STRICTLY forbidden."): what this file needs is required here
// and below its exports, once, and held in a name; no function of it requires.
const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const Readable = require('stream').Readable;
const childProcess = require('child_process');
const limits = spirit.requireScript('spirit/limits/script.js');
// THE DEBUG TEST ROUTES (goal/G41.19, spirit/DEBUG/test/script.md): both servers hand every request to DEBUG.js first, as
// debugFirst below; with DEBUG off it answers nothing.
const DEBUG = spirit.requireScript('spirit/DEBUG/script.js');
// What the helpers below read, whoever requires this file: the node's file system (the files of the run folder and what may be
// served or written, goal/G40.6), the identity and the fs watcher.
const fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');
const relayAuth = spirit.requireScript('spirit/relayAuth/script.js');
const fsWatcher = spirit.requireScript('spirit/fs/server/script.js');

const MIME_TYPES = spirit.MIME_TYPES;

// Job spawning (the job engine's launch) passes relative script paths
// like "spirit/app/pullOrigin/engine/script.js" straight to
// child_process.spawn with no cwd unless its caller passes one, so it
// inherits whatever directory THIS process was started from. Every other
// path in the app is resolved off ROOT_DIR (__dirname-relative, always
// correct) — this is the one place actual process.cwd() matters, and
// starting the server from the wrong place (e.g. `cd spirit && node
// server.js` instead of `node spirit/server/script.js` from spirit/run) breaks job
// spawning silently: scripts fail in well under a second with no useful
// error, easy to mistake for a real bug in the spawned script itself.
// Fail loud and immediately instead.
//
// A relay spawns no jobs and loads neither shell/ nor process/, so it
// must not be refused for lacking them (goal/G16.9): each entry point
// names the folders IT needs, and the default is only spirit/, which
// both run from. The node passes its own longer list (server.js: shell,
// spirit, process).
function verifyStartupCwd(entry, requiredDirs) {
  var cwd = process.cwd();
  var errors = [];

  var needed = Array.isArray(requiredDirs) && requiredDirs.length ? requiredDirs : ['spirit'];
  var missing = needed.filter(function (name) {
    try { return !fs.statSync(path.join(cwd, name)).isDirectory(); }
    catch (err) { return true; }
  });
  if (missing.length > 0) {
    errors.push('expected ' + missing.join('/, ') + '/ under the current directory, but ' + (missing.length > 1 ? 'they weren\'t' : 'it wasn\'t') + ' found');
  }

  // Belt and suspenders: this project's own folder is always named
  // "spirit", one level up from wherever the server actually runs
  // (spirit/run) — catches starting from some unrelated folder that
  // happens to also have spirit/ or process/ children.
  if (path.basename(path.dirname(cwd)) !== 'spirit') {
    errors.push('expected the current directory\'s parent to be named "spirit" (i.e. running from spirit/run), but it\'s "' + path.basename(path.dirname(cwd)) + '"');
  }

  if (errors.length > 0) {
    console.error(
      'Refusing to start: ' + errors.join('; ') + '. Current directory: ' + cwd + '\n' +
      'Job spawning resolves script paths relative to wherever this process was started from — ' +
      'run this as `node ' + (entry || 'spirit/server/script.js') + '` from spirit/run, not from inside spirit/.'
    );
    process.exit(1);
  }
}

// --port <n> / --port=<n> takes precedence over PORT, for running a
// second instance ad hoc (e.g. an installer/reinstall test alongside a
// dev instance already holding the default port) without having to set
// an environment variable first.
function portFromArgs(argv) {
  const eqArg = argv.find((arg) => arg.startsWith('--port='));
  if (eqArg) return Number(eqArg.slice('--port='.length));
  const flagIndex = argv.indexOf('--port');
  if (flagIndex !== -1 && argv[flagIndex + 1] !== undefined) return Number(argv[flagIndex + 1]);
  return null;
}

// --email <address> / --email=<address>: the user's email, given once at start, so an unseated node joins its kept
// relay by it (goal/G30.2). Optional: '' without the flag.
function emailFromArgs(argv) {
  const eqArg = argv.find((arg) => arg.startsWith('--email='));
  if (eqArg) return eqArg.slice('--email='.length).trim();
  const flagIndex = argv.indexOf('--email');
  if (flagIndex !== -1 && argv[flagIndex + 1] !== undefined) return String(argv[flagIndex + 1]).trim();
  return '';
}

// ONE STATIC ROUTE, THE NODE'S AND THE RELAY'S (goal/G49.15, box v16: "the static file serving logic should be the exact same on
// the relay as it is on the node."; "the relay list goes."): a GET for a file is answered from the run folder by the one gate,
// fileSystem's fileServable, which keeps spirit/state/, relay-state/, the server code and the sidecars out.
// "/" IS face.html (goal/G43.30; Andy: "make face.html the default for \"/\""), also asked at its own path; "/" is the one
// address that is not a file's (goal/G49.13: no address map). The tab's icon at home is served whatever the gate says
// (Q26, Andy: "the ghost one for loopback, the face one for the face."), at its own path.
// The relay serves what its run folder holds that the gate allows (box v16: "the fact that the relay will serve most files
// outsite of spirit.state will simply allow the relay owner to install a simple static website on the VPS").
// THE OWNER'S OWN "/" (goal/G49.42; Andy: "i'd add a run://index.html check to allow a user to override spirit/shell/face.html",
// "the face-subdomains have a fixed \"/\" handling. nothing else...."): at the node's and the relay's own address (own: true) "/"
// is run://index.html when the owner put one there, else the face page; a face's host never asks for own, so its "/" is always
// the face. Why "/" is no file's path: ./route.md.
const HOME_PAGE = 'spirit/shell/face.html';
const OWNER_PAGE = 'index.html';
const BOOT_ASSETS = ['spirit/shell/ghost.svg'];
function serveStatic(rootDir, pathname, res, opts) {
  const own = !!(opts && opts.own);
  const ownerPage = own && pathname === '/' && fs.existsSync(path.join(rootDir, OWNER_PAGE)) && fileSystem.fileServable(OWNER_PAGE);
  const relativePath = pathname === '/' ? (ownerPage ? OWNER_PAGE : HOME_PAGE) : String(pathname).replace(/^\/+/, '');
  const filePath = fileSystem.fsPath(rootDir, '/' + relativePath);
  if (!filePath) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }
  if (BOOT_ASSETS.indexOf(relativePath) === -1 && !fileSystem.fileServable(relativePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  sendFile(res, filePath);
}

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME_TYPES[ext] || 'application/octet-stream';

  const notFound = () => {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  };
  // A path the file system cannot even take (a NUL in it) throws at once, before any callback: not found, never a
  // crash of the node (goal/G41.30).
  try {
    fs.readFile(filePath, (err, data) => {
      if (err) { notFound(); return; }
      res.writeHead(200, { 'Content-Type': type });
      res.end(data);
    });
  } catch (e) { notFound(); }
}

// ── READ ONCE, ANSWERABLE TWICE ──────────────────────────────────────
//
// A request body is a stream and a stream is consumed. That was fine
// while a path chose the handler, because exactly one thing ever read
// it.
//
// /spirit has to look at the body to know WHICH handler — the verb
// is in there — and the handler it picks then reads the same body for
// itself. So the promise is memoised on the request: the first caller
// drains the stream, every later caller gets the same answer, and a
// handler moving under the single door needs no change of its own.
//
// Memoised on `req` rather than in a table, because the lifetime is
// exactly the request's and nothing has to remember to clean up.
const BODY_PROMISE = Symbol('spiritJsonBody');
const BODY_BYTES = Symbol('bodyBytes');

// ── ONE BODY READER: BYTES COPIED, BYTES COUNTED (goal/G16.6) ────────
//
//   Andy, 2026-10-10: "in a max_BYTE environment, BYTES must be copied.
//   BYTES must be counted. that's a rule." And on where it belongs:
//   "one single piece of shared code must ensure that raw bytes are
//   copied. precisely", "ideally through a shared kernel utility or
//   similar."
//
// WHAT WAS WRONG. Every reader did `body += chunk`, which decodes each
// TCP chunk on its own. A character wider than one byte — any emoji,
// any accent, any kanji — split across two chunks became two U+FFFD,
// and the body was no longer the body that was sent. On a REQUEST that
// is a spurious 403, because the signature is over the real bytes; on a
// REPLY it is silent corruption, since nothing signs a reply until
// goal/G16.1. The cap was already counted in bytes correctly
// (`Buffer.byteLength`); it was the JOIN that lied, not the count.
//
// So the chunks are kept as Buffers and decoded ONCE over the whole
// body, which cannot split a character because there is nothing left to
// split it against. It is in serveCommon.js, the code the node and the relay share (goal/G40.6; it stood in
// the old kernel until then).
//
// `max` refuses by name at the first chunk that passes it and STOPS
// READING — a body refused for its size must not go on arriving, or the
// refusal costs what it was refusing (serveCommon's own reasoning, kept).
// `code` and `message` let a caller name its own refusal: the relay hop
// says `relay-answer-too-large`, the proxy says its reply is too large,
// and a caller that names neither gets `413 body-too-large`.
// `onBytes` is called with the running total as each chunk lands, for
// the one caller that must answer how much it has read even when it
// refused (serveCommon.bodyBytes, read by the node's door).
function readBody(stream, opts) {
  const o = opts && typeof opts === 'object' ? opts : {};
  const max = Number(o.max) > 0 ? Number(o.max) : Infinity;
  return new Promise(function (resolve, reject) {
    let chunks = [];
    let seen = 0;
    let done = false;
    function refuse(err) {
      if (done) return;
      done = true;
      chunks = null;
      if (typeof stream.destroy === 'function') stream.destroy();
      reject(err);
    }
    stream.on('data', function (c) {
      if (done) return;
      const buf = Buffer.isBuffer(c) ? c : Buffer.from(c);
      seen += buf.length;
      if (typeof o.onBytes === 'function') o.onBytes(seen);
      if (seen > max) {
        const err = new Error(String(o.message || 'body too large'));
        err.statusCode = 413;
        err.code = String(o.code || 'body-too-large');
        err.bytes = seen;
        err.max = max;
        refuse(err);
        return;
      }
      chunks.push(buf);
    });
    stream.on('end', function () {
      if (done) return;
      done = true;
      resolve(Buffer.concat(chunks).toString('utf8'));
    });
    stream.on('error', function (e) { refuse(e); });
  });
}

// ── THE CAP THAT WAS MISSING, AND IT IS THE ONE THAT MATTERS ─────────
//
// This read `body += chunk` with no limit of any kind. The payload caps
// in relay.js are checked AFTER the body is whole and parsed, so they
// bounded what got ROUTED and never what got ACCEPTED — on a public box,
// on every POST.
//
// So the memory arithmetic everybody reasoned from was an intention:
//
//   router: 256 concurrent, 16 per requester, no bodies held
//   256 × 16 KB ≈ 4 MB in flight, ~12 MB peak through parse
//
// True of routed requests. Meanwhile real exposure was concurrent
// sockets × whatever they cared to send, with `body += chunk` holding the
// old string and the new one, and JSON.parse making a third copy.
//
// TWO CHECKS, BECAUSE Content-Length IS A CLAIM.
//
//   1. the header, when there is one — refuse before reading a byte
//   2. the running total, always — because `Transfer-Encoding: chunked`
//      carries no Content-Length at all, and a client that sends one can
//      send more than it promised
//
// (1) alone is bypassed by omitting the header. (2) alone works and
// wastes a cap's worth of reading on every abuser. Neither is redundant.
//
// The socket is DESTROYED rather than left to finish: a request refused
// for size must not go on arriving, or the refusal costs what it was
// refusing.
// `opts.max` lifts the bound for ONE caller that has decided it may: the
// node's own door, which reads before it knows the verb and then applies
// BODY_MAX to every verb but spirit.net.fetch, spirit.fs.save and spirit.fs.load (server.js). Everybody
// else reads under BODY_MAX exactly as before. The bytes seen are kept on
// the request, so the door can judge the body it has already read.
function readJsonBody(req, opts) {
  if (req[BODY_PROMISE]) return req[BODY_PROMISE];
  const max = opts && typeof opts.max === 'number' ? opts.max : limits.BODY_MAX;
  const reading = new Promise((resolve, reject) => {
    const tooBig = () => {
      const err = new Error('body too large');
      err.statusCode = 413;
      req.destroy();
      reject(err);
    };

    const declared = Number(req.headers['content-length']);
    if (Number.isFinite(declared) && declared > max) {
      tooBig();
      return;
    }

    // ONE READER, AND IT COPIES BYTES (goal/G16.6). This loop used to do
    // `body += chunk`, which counted the bytes correctly and then joined
    // the body wrongly: a character split across two chunks became
    // U+FFFD, so a signed request failed its signature with a spurious
    // 403. The cap behaviour is unchanged — refused at the first chunk
    // past `max`, the socket destroyed, 413 — and the running total is
    // still kept on the request, because the node's door answers how much
    // it read even when it refused (`bodyBytes`).
    readBody(req, {
      max: max,
      onBytes: seen => { req[BODY_BYTES] = seen; },
    }).then(body => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(err);
      }
    }, err => {
      if (err && err.statusCode === 413) tooBig();
      else reject(err);
    });
  });
  req[BODY_PROMISE] = reading;
  return reading;
}

// How many bytes of this request's body were read (0 before any).
function bodyBytes(req) { return req[BODY_BYTES] || 0; }

// THE BODY A HANDLER READS, SET BY THE DOOR (goal/G41.15). The node's door takes a call as { call, args } and reads it
// once; each handler behind it reads its body as it always did, and gets the call's args as that body, unchanged.
function useBody(req, value) { req[BODY_PROMISE] = Promise.resolve(value); }

// The connection's own address, used only as a rate-limiting bucket key —
// never as authority for anything. Rate limits used to key on the name in
// the request body, which the sender chooses, so rotating it reset the
// budget; this is the one thing about a request the caller can't restate
// at will.
// BEHIND CADDY, THE ADDRESS CADDY FORWARDS (goal/G22.7, Andy's decision): on a VPS every request reaches the relay
// from Caddy on the loopback, so the socket says 127.0.0.1 for every stranger and the address table would hold them
// all in one entry. A request that came from the loopback is counted by the last X-Forwarded-For entry, the one Caddy
// itself appended; earlier entries are whatever the sender wrote and are ignored. A request from anywhere else is
// counted by its socket address, whatever header it carries, since anyone reaching the relay directly could write one.
function isLoopbackSocket(address) {
  const a = String(address || '');
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1' || /^127\./.test(a) || /^::ffff:127\./.test(a);
}
function clientKeyFor(req) {
  const socketAddress = (req.socket && req.socket.remoteAddress) || '';
  if (!isLoopbackSocket(socketAddress)) return socketAddress;
  const forwarded = String((req.headers && req.headers['x-forwarded-for']) || '');
  const last = forwarded.split(',').map(function (s) { return s.trim(); }).filter(Boolean).pop();
  return last || socketAddress;
}

// One answer for every way this can fail, and it says nothing.
//
// Its callers are the relay's stream door (relayServer.js, /spirit/relay/stream):
// a bad signature or a refused open comes back as `not now` (a sender that
// is not a member is told so apart, before this). It was the device page's
// answer until the device enrolment went (goal/G16.2), where a form that
// distinguished wrong password from wrong moment would have told a guesser
// which one it had.
//
// The STATUS still varies (429 for the rate limit, which a client waits
// out); the STRING never varies.
// "not now" stays the sentence — Grok's review: "Do not drop "not now" to a
// code-only body" — and the code rides beside it (R36 phase B).
function nodeRefusal(res, status) {
  res.writeHead(status || 403, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'not now', code: 'node-not-now' }));
}

// ── TOO BIG IS ANSWERED ONCE, HERE, BEFORE ANY ROUTE ─────────────────
//
// One place for every POST, so no route carries its own opinion about
// it. Declared size only — the running total is enforced
// in readJsonBody, which is what catches a chunked body or a client
// that sends more than it said.
//
// It answers before dispatch so the refusal is a clean 413 rather than
// the `400 Invalid JSON body` every route's catch would otherwise
// report — which would name the wrong fault, and the wrong fault is
// what somebody debugs at three in the morning.
//
// Returns true when it has answered, and the caller must stop.
function refuseTooBig(req, res) {
  const declaredLength = Number(req.headers['content-length']);
  if (Number.isFinite(declaredLength) && declaredLength > limits.BODY_MAX) {
    res.writeHead(413, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Body too large: ' + declaredLength + ' of ' + limits.BODY_MAX);
    return true;
  }
  return false;
}

// Both of these parse caller-controlled bytes, and both can throw:
// decodeURIComponent on a malformed escape ('/%zz', '/%'), and the URL
// constructor on a Host header it can't make an origin out of. An
// uncaught throw HERE is not a bad response, it's a dead process — the
// handler runs outside any try, so the exception unwinds straight out of
// http's 'request' emit and ends Node.
//
// That mattered most on a relay, where this runs BEFORE
// isRelayPublicPath narrows anything: a single unauthenticated
// `GET /%zz` from the internet took the public relay down, and
// systemd's Restart=on-failure just made it a three-second outage per
// request rather than a permanent one. Answer 400 and stay up.
//
// A REQUEST NODE CANNOT EVEN PARSE (goal/G41.30; the red: "a header line with no colon: the connection failed:
// ECONNRESET"): Node's own answer writes a 400 and destroys the socket at once, so a client still sending its body gets a
// reset and the 400 is lost. Answered here instead: the 400 said, whatever the client still sends read and dropped, and
// the socket closed in order, so the client reads the answer. Both doors call it on their server.
function answerClientErrors(server) {
  server.on('clientError', function (err, socket) {
    if (!socket || socket.destroyed) return;
    if (err && err.code === 'ECONNRESET') { socket.destroy(); return; }
    socket.on('error', function () { /* the client went: nothing to answer */ });
    socket.resume();
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: 30\r\n\r\nBad request: malformed request');
    setTimeout(function () { if (!socket.destroyed) socket.destroy(); }, 2000).unref();
  });
}

// Returns { url, pathname }, or null when it has answered 400.
function parseRequestPath(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(url.pathname);
    // A NUL IN THE PATH IS REFUSED HERE, AT THE ENTRY (goal/G41.30; the red: "one GET /%00 kills the node"): no file
    // name holds one, and the file system throws on it instead of answering.
    if (pathname.indexOf('\0') !== -1) throw new Error('a NUL in the path');
    return { url: url, pathname: pathname };
  } catch (err) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad request: malformed request path');
    return null;
  }
}

// Without this, a failed listen() (most commonly EADDRINUSE — another
// SpiritOS instance, or anything else, already on this port) surfaces as
// a raw unhandled 'error' event and a Node internals stack trace, same
// failure class verifyStartupCwd() already fails loud and clear for.
function refuseListenError(server, port, entry) {
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `Refusing to start: port ${port} is already in use — probably another SpiritOS instance (or anything else) already listening there.\n\n` +
        `Try a different port:\n` +
        `    node ${entry} --port ${Number(port) + 1}`
      );
    } else {
      console.error(`Refusing to start: ${err.message}`);
    }
    process.exit(1);
  });
}

// ── FIRST-RUN DEFAULTS, FOR A NODE AND A RELAY ALIKE (goal/G30.7) ────────
//
//   Andy, 2026-10-20: "shouldn't the relay: on boot, like a node, make sure it has a default description", and
//   "doesn't that kind of stuff belong in serverCommon?"
//
// The node's own rule, moved here from nodeCard (ensureDescription):
//   Andy: "on boot: the node should fill the description 'this node described for the first time [date / time
//   string].' this gives likely different strings by default."
// ONCE, AND ONLY INTO A GAP: it runs on every boot and writes only a blank, so nothing a person typed is ever
// overwritten by a restart. TO THE SECOND and in UTC, because it is read by a person and two boxes minted in one second
// are a collision worth having.
//
// A RELAY GETS A FIRST PUBLIC LABEL TOO: its identity's name, when it is empty or the installer's word 'relay' (a type,
// not a caption), becomes 'relay' and its machine's name, so no two relays read alike by default and no key's tail is
// shown (goal/G40.1; rule/13: "the machine name as its default name").
function firstDescription(kind, now) {
  const at = spiritTime.iso((now instanceof Date ? now : new Date()).getTime());
  // 2026-09-17T14:23:07.123Z -> 2026-09-17 14:23:07 UTC
  return 'this ' + kind + ' described for the first time ' + at.slice(0, 10) + ' ' + at.slice(11, 19) + ' UTC';
}
function ensureFirstRun(rootDir, opts) {
  const kind = opts && opts.kind === 'relay' ? 'relay' : 'node';
  const id = relayAuth.loadIdentity(rootDir);
  if (!id || !id.publicKey) return null;
  // Through the ordinary setter, so the one thing written without a human present obeys every rule a human's would.
  if (!String(id.description || '').trim()) relayAuth.setDescription(rootDir, firstDescription(kind, opts && opts.now));
  if (kind === 'relay') {
    const now = relayAuth.loadIdentity(rootDir);
    const name = String(now.name || '').trim();
    if (!name || name === 'relay') relayAuth.saveIdentity(rootDir, Object.assign({}, now, { name: 'relay ' + os.hostname() }));
  }
  return relayAuth.loadIdentity(rootDir);
}

// THIS NODE'S PORT, FOR EVERY node.js PROCESS ON IT (goal/G40.6). Andy: "only a node.js servers listening on a loopback
// port writes that port to environment.json", "it really belongs in serverCommon", and "anytime a node.js process
// requires(spirit) spirit itself fetches the port from environment.json". Written before the node starts any server
// process, so each finds it; the folder first, since a fresh tree has no spirit/state/.
function writeEnvironment(rootDir, port) {
  const file = path.join(rootDir, 'spirit', 'state', 'environment.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ PORT: Number(port) }, null, 2), 'utf8');
}

// THE PAGES' ADDRESS MAP (goal/G43.18, PAGE_FILES and pageFile) STOOD HERE: every page file is asked and served at its
// own run path, /spirit/script.js, /spirit/shell/boot/script.js and so on (goal/G49.13; Andy: "YOU FUCKING FIX THE
// CALLERS AND REMOVE THE MOTHERFUCKING SHIM").

// ── HOW BOTH SERVERS LOAD THE BRANCHES (goal/G49.25) ─────────────────
//
// Andy, the box v10: "serveCommon will load the spirit.fs branch explicitly, then load all trunk branches, using the fs-cache";
// "the existing logic is used to identify both old and new branches and apps"; and "WHY WOULD THE MOTHERFUCKING SERVER LOAD
// MOTHERFUCKING BRANCHES EXPLICITLY????". Both the node and the relay boot through these two, a relay with spirit.IS_RELAY true
// (the fs cache then keeps branch and app folders only, spirit/fs/server/script.js).
//
//   loadFs(rootDir, jobs)  spirit.fs first, by name: the branch, then its watcher started, which fills the fs cache the scan
//                          reads. jobs is the node's job table, null on a relay (it keeps none). Answers the watcher's job.
//   loadBranches(o)        every trunk branch the fs cache marks, spirit/<name> with the branch mark, and any branch below one
//                          (spirit/bundle/entry, goal/G49.39), spirit.fs first, a parent before its children: its node work, spirit/<name>/server/script.js's verbs(o.node) (Q5,
//                          Andy: "WHY THE FUCK WOULD IT NOT???"), mounted by o.mount(name, folder, verbs). A branch is named by its
//                          path, spirit.<name>, and its verbs pass o.check(name, branch, verbs), its own script.js's arguments. A
//                          branch with no node work is mounted with
//                          none, so its interface is still found by its folder. Answers a promise of the names mounted.
//     o: { rootDir, node, mount(name, folder, verbs), check(name, branch, verbs), root }; root is the trunk's own verbs, mounted
//     first under spirit (Andy: "spirit is always loaded"). A relay hands no node and no mount.
function loadFs(rootDir, jobs) {
  return fsWatcher.start(rootDir, jobs || null);
}
function trunkBranches() {
  const files = spirit.requireScript('spirit/fs/dataset/script.js').files();
  return Object.keys(files).filter(function (p) {
    const row = files[p];
    // AN APP IS NO TRUNK BRANCH (goal/G49.38, wsl's red): an app planted right under spirit/ carries the branch mark too (its
    // script.js and client/script.js), and its server/script.js is its own process, never branch work loaded in the node.
    // A BRANCH BELOW A TRUNK BRANCH IS ONE TOO (goal/G49.39, box v12: "spirit.bundle.entry (Andy: \"wsl wins\")"): any folder
    // under spirit/ with the branch mark, at any depth, outside spirit/app/, where the apps stand.
    return /^spirit\/[^/]+(\/[^/]+)*$/.test(p) && p.indexOf('spirit/app/') !== 0 && !!row && row.kind === 'folder' && row.branch === true && row.app !== true;
  }).sort(function (a, b) { return a === 'spirit/fs' ? -1 : b === 'spirit/fs' ? 1 : (a < b ? -1 : (a > b ? 1 : 0)); }).map(function (p) {
    return { dir: p };
  });
}
function loadBranches(opts) {
  const o = opts || {};
  // THE TRUNK ITSELF FIRST (Andy: "spirit is always loaded"): its verbs are its server's own, handed in as o.root, mounted under
  // spirit at the trunk's folder and checked by spirit/script.js's (spirit.verbs).
  if (o.root && typeof o.mount === 'function') {
    o.mount('spirit', path.join(o.rootDir, 'spirit'), typeof o.check === 'function' ? o.check('spirit', { verbs: spirit.verbs, replies: spirit.verbReplies }, o.root) : o.root);
  }
  return Promise.all(trunkBranches().map(function (t) {
    const name = spirit.dottedPath(t.dir);
    // The folder arrives whole from the fs cache (goal/G49.23, Q7: "a path that arrives whole at run time may be held in a
    // name"); its node work and its script are the two files every branch names the same.
    // Both as the spirit object names a folder's parts in one place (spirit.appParts; Andy: "all exeptions are kept to one sincle script"), so no path is glued here (fullPathRules).
    const parts = spirit.appParts(t.dir);
    const workPath = parts.server;
    const scriptPath = parts.script;
    return Promise.resolve().then(function () {
      const work = fs.existsSync(path.join(o.rootDir, workPath)) ? spirit.requireScript(workPath) : null;
      const declared = work && typeof work.verbs === 'function' && o.node ? work.verbs(o.node) : {};
      return Promise.resolve(spirit.requireScript(scriptPath)).then(function (branch) {
        const verbs = typeof o.check === 'function' ? o.check(name, branch, declared) : declared;
        if (typeof o.mount === 'function') o.mount(name, path.join(o.rootDir, t.dir), verbs);
        return name;
      });
    }).then(null, function (e) {
      console.error('the ' + name + ' branch could not be bound: ' + ((e && e.message) || e));
      return null;
    });
  })).then(function (names) { return names.filter(Boolean); });
}

// ── ONE CHECK OF A CALL AND OF ITS REPLY, THE NODE'S BRANCHES AND THE RELAY'S ALIKE (goal/G49.42) ──────────────────────────────
// Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION. ASSERTED. NOW!", and "it is supposed to be the same
// CODE!!!!!". checkedHandler(call, branch, verb, handler): the handler behind the one check, spirit.checkArgs on the arguments as they
// came, by branch.verbs[verb], the request its <verb>.json describes; a refused call is answered spirit.checkRefusal's way and never
// reaches the handler. The reply branch.replies[verb] describes is checked the same way before it leaves (spirit.checkReply): a JSON
// answer of 2xx that does not fit is not sent, the node answers bad-reply instead, in the words the caller's own check would use. Any
// other answer (a refusal, a stream, a file) goes out as the handler wrote it. A body that is no JSON goes to the handler, which
// refuses it in its own read.
function answered(res, a) {
  res.writeHead(a.status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(a.body));
}
// A res a face call made for itself (faceHome) may hold no getHeader: no type set, then.
function headerType(res) { return typeof res.getHeader === 'function' ? res.getHeader('content-type') : undefined; }
function isJsonType(t) { return /^application\/json\b/i.test(String(t || '')); }
// The handler's writes to res kept back until its end, when the reply is checked; the same res object, so a pipe or a header set
// on it still reaches it. Only a JSON answer is kept back: one whose type says otherwise is let through as it goes.
function replyChecked(call, reply, res) {
  const head = res.writeHead;
  const write = res.write;
  const end = res.end;
  let headArgs = null;
  const chunks = [];
  let through = false;
  function restore() { res.writeHead = head; res.write = write; res.end = end; }
  function typeNow() { return headArgs && typeof headArgs[1] === 'object' && headArgs[1] ? (headArgs[1]['Content-Type'] || headArgs[1]['content-type']) : headerType(res); }
  function letThrough() {
    through = true;
    restore();
    if (headArgs) head.apply(res, headArgs);
    chunks.forEach(function (c) { write.call(res, c); });
  }
  res.writeHead = function (status, a, b) {
    headArgs = Array.prototype.slice.call(arguments);
    if (typeof a === 'string') headArgs = [status, b];
    if (!isJsonType(typeNow())) { letThrough(); return res; }
    return res;
  };
  res.write = function (c, enc) {
    if (through) return write.apply(res, arguments);
    if (!headArgs && !isJsonType(headerType(res))) { letThrough(); return write.apply(res, arguments); }
    chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c), typeof enc === 'string' ? enc : 'utf8'));
    return true;
  };
  res.end = function (c, enc, cb) {
    if (through) return end.apply(res, arguments);
    if (typeof c === 'function') { cb = c; c = undefined; } else if (typeof enc === 'function') { cb = enc; enc = undefined; }
    if (c !== undefined && c !== null) chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c), typeof enc === 'string' ? enc : 'utf8'));
    restore();
    const status = headArgs ? headArgs[0] : res.statusCode;
    const text = Buffer.concat(chunks);
    let body;
    let parsed = false;
    try { body = JSON.parse(text.toString('utf8')); parsed = true; } catch (e) { parsed = false; }
    const bad = status >= 200 && status < 300 && parsed && isJsonType(typeNow()) ? spirit.checkReply(call, reply, body) : null;
    if (bad) { answered(res, spirit.checkRefusal(bad)); if (cb) cb(); return res; }
    if (headArgs) head.apply(res, headArgs);
    return end.call(res, text, cb);
  };
  return res;
}
function checkedHandler(call, branch, verb, handler) {
  const replies = (branch && branch.replies) || {};
  const reply = Object.prototype.hasOwnProperty.call(replies, verb) ? replies[verb] : undefined;
  return function (req, res) {
    return readJsonBody(req).then(function (args) {
      const bad = spirit.checkArgs(call, (branch && branch.verbs && branch.verbs[verb]) || {}, args);
      if (bad) { answered(res, spirit.checkRefusal(bad)); return null; }
      // AN API'S ANSWER IS STREAMED (goal/G49.47, box v18, point 20): it goes out as it comes, and is checked by this same reply
      // where it arrives, never held here to be checked.
      return handler(req, reply === undefined || String(call).indexOf('spirit.api.') === 0 ? res : replyChecked(call, reply, res));
    }, function () { return handler(req, res); });
  };
}

module.exports = {
  checkedHandler: checkedHandler,
  loadFs: loadFs,
  loadBranches: loadBranches,
  writeEnvironment: writeEnvironment,
  ensureFirstRun: ensureFirstRun,
  firstDescription: firstDescription,
  bodyBytes: bodyBytes,
  verifyStartupCwd: verifyStartupCwd,
  portFromArgs: portFromArgs,
  emailFromArgs: emailFromArgs,
  sendFile: sendFile,
  serveStatic: serveStatic,
  readBody: readBody,
  readJsonBody: readJsonBody,
  useBody: useBody,
  clientKeyFor: clientKeyFor,
  nodeRefusal: nodeRefusal,
  refuseTooBig: refuseTooBig,
  parseRequestPath: parseRequestPath,
  answerClientErrors: answerClientErrors,
  refuseListenError: refuseListenError,
  // debugFirst(req, res, server): true when DEBUG.js answered, and the caller must stop. server.verbs() answers the
  // verbs it serves, each with its verb file's request and reply, { <branch>: { <verb>: { request, reply } } }.
  debugFirst: DEBUG.answer,
};

// Started, it launches; required, it only hands out its helpers.
// On the next turn, once this file has loaded whole, so a script it starts that requires it finds it finished. ASKED FOR HERE,
// BEFORE ANYTHING BELOW IS REQUIRED (goal/G49.46): spirit/fs/dataset/script.js, which a module below reaches, follows the node's
// stream on the turn after its require unless the watcher has said it writes here, and launch() starts that watcher first.
if (require.main === module) setImmediate(launch);

// ── WHAT A STARTED SERVER NEEDS (goal/G49.46) ──
// Required once, here, and only by the process this file was started as, so a script that merely requires it loads none of it.
// BELOW THE EXPORTS, NOT ABOVE: the contact hub, the app adapter and the face home reach spirit/relayRequest/script.js, which
// requires this file for readBody, so the helpers stand handed out before any of them is loaded.
const RUNS_APP = require.main === module && process.argv[2] === '--app';
const RUNS_NODE = require.main === module && !RUNS_APP;
const appServer = RUNS_APP ? spirit.requireScript('spirit/server/app/script.js') : null;
// THE spirit.fs BRANCH, EXPLICITLY (goal/G49.25, box v10). A process with no port yet to bind to (a fresh tree, before
// startNode writes it) is refused the binding, never the file; loadBranches binds it then.
const fsBranch = RUNS_NODE ? spirit.requireScript('spirit/fs/script.js') : null;
if (fsBranch) Promise.resolve(fsBranch).then(null, function () { /* the binding; the file is here */ });
// What this node answers about itself, and the one thing it writes there
// unasked — see the boot call in the personal-node block.
const nodeCard = RUNS_NODE ? spirit.requireScript('spirit/nodeCard/script.js') : null;
// The address book, for one narrow purpose here: stashing a route a relay
// has PROVEN onto a contact row that already exists. Everything else that
// touches the book goes through hub; this does not, because it is a
// stream event with no request behind it and no response to build.
const contactBook = RUNS_NODE ? spirit.requireScript('spirit/contact/engine/script.js') : null;
// The keys this node has accepted for the relays it uses. Turning the URL
// a packet arrived on into the relay KEY a route is made of.
const relayKeys = RUNS_NODE ? spirit.requireScript('spirit/peer/relay/key/script.js') : null;
// The owner badge (ownerBadge.js). Required for one call at boot:
// a node with no relay is given the kept one (ensureRelays, a relay row
// of node.db's one table through relayKeys).
const ownerBadge = RUNS_NODE ? spirit.requireScript('spirit/contact/ownerBadge/script.js') : null;
const contactHub = RUNS_NODE ? spirit.requireScript('spirit/contact/hub/script.js') : null;
const trafficLogs = RUNS_NODE ? spirit.requireScript('spirit/trafficLog/script.js') : null;
const peerArrivals = RUNS_NODE ? spirit.requireScript('spirit/peer/arrivals/script.js') : null;
const jobEngine = RUNS_NODE ? spirit.requireScript('spirit/job/engine/script.js') : null;
const joinSteps = RUNS_NODE ? spirit.requireScript('spirit/job/joinStepsJob/script.js') : null;
const nodeStore = RUNS_NODE ? spirit.requireScript('spirit/nodeStore/script.js') : null;
const peerDoor = RUNS_NODE ? spirit.requireScript('spirit/peer/door/script.js') : null;
const eventEngine = RUNS_NODE ? spirit.requireScript('spirit/eventEngine/script.js') : null;
const nodeSettings = RUNS_NODE ? spirit.requireScript('spirit/nodeSettings/script.js') : null;
const relaySeal = RUNS_NODE ? spirit.requireScript('spirit/peer/relay/key/seal/script.js') : null;
const peerPosts = RUNS_NODE ? spirit.requireScript('spirit/peer/post/script.js') : null;
const seenPeers = RUNS_NODE ? spirit.requireScript('spirit/seenPeers/script.js') : null;
const appAdapter = RUNS_NODE ? spirit.requireScript('spirit/app/adapter/script.js') : null;
const peerPacket = RUNS_NODE ? spirit.requireScript('spirit/peer/packet/script.js') : null;
const faceHomes = RUNS_NODE ? spirit.requireScript('spirit/contact/faceHome/script.js') : null;
const grantAuth = RUNS_NODE ? spirit.requireScript('spirit/grant/auth/script.js') : null;
const streamSink = RUNS_NODE ? spirit.requireScript('spirit/streamSink/script.js') : null;
const searches = RUNS_NODE ? spirit.requireScript('spirit/nodeSearches/script.js') : null;
const spiritErrors = RUNS_NODE ? spirit.requireScript('spirit/error/script.js') : null;
const appManager = RUNS_NODE ? spirit.requireScript('spirit/app/manager/script.js') : null;
// THE RELAY'S MODULES, ON A RELAY ONLY (Andy: "if (!spirit.IS_RELAY) then then spirit/relay/processor.script is not even required,
// or loaded into the process! the relay is the fucking add-on, NOT the node!").
const relayConfig = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/relay/configHelper/script.js') : null;
const relayLimits = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/relay/limits/script.js') : null;
const createRelay = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/relay/processor/script.js') : null;
const sendMail = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/sendMail/script.js') : null;
// Which apis have a provider, for the door's lists (goal/G49.47). A relay keeps none.
const providerServer = !spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/provider/server/script.js') : null;
// The member bundle (spirit/relay/server/script.js, MEMBER).
const memberBundle = spirit.IS_RELAY && RUNS_NODE ? spirit.requireScript('spirit/relay/server/script.js').MEMBER : [];

// ══ THE LAUNCHER (goal/G48.5) ═══════════════════════════════════════════════════════════════════════════════════════════════════
const MODES = ['--node', '--relay', '--app'];
// The options the node and the relay read (startNode and startRelay below, and the helpers above): any
// other argument that starts with a dash is an unknown mode, refused.
const OPTIONS = ['--port', '--email', '--help', '-h', '--ram', '--disc'];

function refuse(why) {
  console.error('spirit/server/script.js: ' + why + '. Modes: ' + MODES.join(', ') + ' (none is --node).');
  process.exit(2);
}

function launch() {
  const args = process.argv.slice(2);
  if (args[0] === '--app') {
    // One server process: its script is the argument after --app, and it reads its own arguments after that.
    const script = args[1];
    if (!script) refuse('--app needs the app\'s script after it');
    process.argv.splice(1, 2);
    appServer.start(script);
  } else {
    const modes = args.filter(function (a) { return MODES.indexOf(a) !== -1; });
    if (modes.length > 1) refuse('one mode only, not ' + modes.join(' and '));
    if (modes[0] === '--app') refuse('--app stands first, the script after it');
    const unknown = args.filter(function (a) { return /^-/.test(a) && MODES.indexOf(a) === -1 && OPTIONS.indexOf(a.split('=')[0]) === -1; });
    if (unknown.length) refuse('no such mode or option: ' + unknown.join(' '));
    // The mode word itself is the launcher's; the module reads the rest as it always read its arguments.
    if (modes.length) process.argv.splice(2 + args.indexOf(modes[0]), 1);
    // ONE BOOT FOR BOTH (goal/G49.37; Andy: "THE RELAY IS A FUCKING NODE, WITH ONE BRANCH THAT'S ONLY ACTIVATED FOR
    // spirit.IS_RELAY"): --relay set spirit.IS_RELAY above, and startNode mounts the relay's part on top of the node.
    startNode();
  }
}

// ══ THE NODE (the personal node's server, until goal/G49.25 its own file) ═══════════════════════════════════════════════════════
// The node's whole start, run by launch() for --node or no mode.
function startNode() {

// Every server process is started by jobs.startNodeServers: an app of spirit/app/ with a server/script.js and that is
// active (intrinsic, or active in spirit/state/<name>/node.json; goal/G43.12), as "node spirit/server/script.js --app <script>".

// The proxy's outbound calls (net.fetch) are the net branch's own since goal/G49.25: spirit/net/server/script.js.

// The helpers this node shares with the relay's startup module — body
// reading, file sending, the 413 and malformed-path guards.
const common = module.exports;
// THE BUILD STAMP AND GET /api/version STOOD HERE: the product reads no git and no stamp file of its tree
// (goal/G49.13; Andy: "THAT KIND OF SHIT IS NOT PART OF THE PRODUCT!!!").

//console.log(JSON.stringify(spirit,null,2));

// Checked before verifyStartupCwd below, on purpose — --help should work
// regardless of which directory this was launched from, not get refused
// alongside every other startup mistake.
// A RELAY IS THIS NODE WITH ONE BRANCH MORE (goal/G49.37): spirit.relay, its door from outside and its store, mounted by
// relayPart below. Its port is not a node's: Caddy proxies :443 to 127.0.0.1:65430 on spirit-3 (bash/caddy/Caddyfile,
// bash/lib.sh), so a bare `node spirit/server/script.js --relay` lands where Caddy looks (Andy, 2026-09-19).
const IS_RELAY = spirit.IS_RELAY === true;
const DEFAULT_RELAY_PORT = 65430;
if (IS_RELAY && (process.argv.includes('--help') || process.argv.includes('-h'))) {
  console.log(
    'Usage: node spirit/server/script.js --relay [--port <number>] [--ram <MB>] [--disc <MB>]\n\n' +
    '  Runs a public relay: a node with the spirit.relay branch mounted on it. From outside\n' +
    '  it answers only its one door, POST /spirit, the calls of spirit.relay (post, reply,\n' +
    '  stream and the rest), the faces\' files and the address Caddy asks (/face/allowed);\n' +
    '  a post to the relay itself is answered by the node, as any node answers one.\n' +
    '  Binds 0.0.0.0 (not loopback) and accepts any Host, since a relay is meant\n' +
    '  to be reached from the internet; loopback with its own Host is the owner\'s, as on a node.\n\n' +
    '  --port <number>   Listen on this port instead of the default (' + DEFAULT_RELAY_PORT + ').\n' +
    '                    Same effect as the PORT environment variable; --port wins if both are given.\n' +
    '  --help, -h        Show this message and exit.\n\n' +
    'Must be run from spirit/run/ (this directory\'s parent must be named "spirit").'
  );
  process.exit(0);
}
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(
    'Usage: node spirit/server/script.js [--port <number>] [--email <address>]\n\n' +
    '  Runs a personal node: loopback HTTP only. A public relay is\n' +
    '  the same server: `node spirit/server/script.js --relay`.\n\n' +
    '  --port <number>   Listen on this port instead of the default (' + spirit.DEFAULT_SPIRIT_PORT + ').\n' +
    '                    Same effect as the PORT environment variable; --port wins if both are given.\n' +
    '  --email <address> Join the kept relay by your email while this node holds no seat: a mail\n' +
    '                    arrives with a link that connects the node. Optional; ignored once seated.\n' +
    '  --help, -h        Show this message and exit.\n\n' +
    'Examples:\n' +
    '  node spirit/server/script.js\n' +
    '  node spirit/server/script.js --port 65431\n' +
    '  node spirit/server/script.js --email you@example.org\n' +
    '  PORT=65431 node spirit/server/script.js\n\n' +
    'Must be run from spirit/run/ (this directory\'s parent must be named "spirit") — see the startup check in serveCommon.js if that fails.'
  );
  process.exit(0);
}

// The node starts from spirit/run, which holds spirit/. shell/ is no longer
// asked for: it is gone (goal/G43.30; Andy: "can we delete run://shell/").
common.verifyStartupCwd('spirit/server/script.js', ['spirit']);

const ROOT_DIR = fileSystem.ROOT_DIR;

const hub = contactHub.createHub(ROOT_DIR);

const port = common.portFromArgs(process.argv.slice(2)) || process.env.PORT || (IS_RELAY ? DEFAULT_RELAY_PORT : spirit.DEFAULT_SPIRIT_PORT);
// This node's port into spirit/state/environment.json, before any server process starts (goal/G40.6: serveCommon writes
// it, nothing else).
common.writeEnvironment(ROOT_DIR, port);

// "/" IS face.html, and every other file at its own path: serveCommon's serveStatic, the relay's too (goal/G49.15).
// (A relay's brochure, relay.html, is gone with the relay's public door: Andy's decision, goal/G22.6.)

// THE LOG, read as a table. One store for both directions, keyed by hash
// and ordered by arrival — and the thing the arrivals seam hands rows to,
// so a page that was closed can catch up from the same place a live page
// is fed from.
//
// `relayMode: false` always, now: a relay no longer loads this module at
// all (cycle 0), which turns trafficLog's own relay gate from a runtime
// promise into an absence.
const trafficLog = trafficLogs.createTrafficLog({
  rootDir: fileSystem.ROOT_DIR,
  relayMode: false,
});

// THE ROUTER'S ARRIVAL SEAM. Declared up here because the two halves sit
// far apart and both need it: the events branch subscribes (a browser
// opening a page), and the peerRouter built at the foot of this file
// notes into it (a packet landing off the stream). Neither knows about
// the other, which is the point of putting a seam between them.
// A RELAY'S OWN ACTIVITY, ON ITS WAY TO A PANEL. The same seam shape as
// arrivals and for the same reason: presenceNode receives, server.js
// fans out, and neither knows about the other.
const relayEvents = peerArrivals.createFanOut();
// EACH PEER POST'S LIFE (goal/G49.28; Andy: "the nodes own faces and loopback clients"): the post's statuses, told by peerRouter's
// onStatus, go out on the node's own event stream as spirit.peer, to its pages, its processes and its face, never to a peer.
const peerStatus = peerArrivals.createFanOut();

const arrivals = peerArrivals.createArrivals({
  // A packet that lands while no page is open waits IN THE LOG — a row
  // that is admitted and not yet taken. The seam keeps nothing of its
  // own and reaches the log through its api block, never through the
  // file: production code reads through the API.
  traffic: trafficLog,
});


// Every identity, a relay's and a personal node's, is ensured by
// relayAuth.js on its first load, from its own position in spirit/run,
// before this file listens (goal/G22.5, Andy 2026-10-13).


const jobs = jobEngine.installJobs(port);
// THE spirit.fs BRANCH FIRST, BY NAME (goal/G49.25, box v10: "serveCommon will load the spirit.fs branch explicitly"): its watcher, the
// fs cache's writer (goal/G49.15), started with its job in this node's job table; every other branch is found in that cache below.
common.loadFs(ROOT_DIR, jobs);
// WHERE THE JOIN STEPS STAND (goal/G30.1, box v40): a permanent job the shell's Join tile and the Join app hear, so
// they draw when a seat, a contact or a face changes and never ask. Refreshed at /spirit after a relay, contact or
// peer verb has answered (below), the moment the node knows.
let joinStepsJob = null;
try { joinStepsJob = joinSteps.create(ROOT_DIR, jobs); } catch (e) { joinStepsJob = null; }
// THE ONE TABLE ON THE STREAM (goal/G40.11; Andy, 2026-10-26: "yes." to "one job for the table, one changed row per
// update"): the permanent job 'shadow', published with each row of seen as it changed ({row}; {row: {publicKey, gone}}
// when it went). It replaced the relays-whole job of goal/G40.10: a screen holds its rows and takes
// the one that changed. The cost, stated: one update for every row written differently, so one per presence word and
// per arrival (nodeStore's onChange).
let shadowJob = null;
// A RELAY'S ROW CARRIES WHAT relay.get ANSWERS (goal/G41.32; Andy: "every row's data, wherever it's visible OR invisible must
// update instantly, and when visible, paint immediately."): its status, owned, claimed, services and roll, all the node's
// own. They change without a row of seen changing, so relayChanged publishes the row again at each moment one can: a stream
// open or closed, a card read, a report, a relay's rename. Only when one did change. The report is not on a row.
const relayFactsSaid = Object.create(null);
function relayFactsOf(row) {
  const known = relayKeys.byKey(ROOT_DIR, row.publicKey);
  return known && known.url ? hub.relayFacts(peerRouter, known.url) : null;
}
function shadowRow(row) {
  if (!row || row.gone === true || row.relay !== true) return row;
  const facts = relayFactsOf(row);
  if (!facts) return row;
  relayFactsSaid[row.publicKey] = JSON.stringify(facts);
  return Object.assign({}, row, facts);
}
function relayChanged(url) {
  if (!shadowJob) return;
  try {
    const known = relayKeys.byUrl(ROOT_DIR, url);
    const row = known ? nodeStore.open(ROOT_DIR).contact.get(known.key) : null;
    const facts = row ? relayFactsOf(row) : null;
    if (!facts || relayFactsSaid[row.publicKey] === JSON.stringify(facts)) return;
    jobs.ownNews('spirit.contact', 'row', { row: shadowRow(row) });
  } catch (e) { /* the next change publishes again */ }
}
try {
  // A CONTACT ROW IS NEWS OF spirit.contact (goal/G43.20, Q1): { row }, nothing else in it.
  shadowJob = jobs.ownJob('spirit.contact');
  nodeStore.open(ROOT_DIR).contact.onChange(function (row) {
    try { jobs.ownNews('spirit.contact', 'row', { row: shadowRow(row) }); } catch (e) { /* the next change publishes again */ }
  });
} catch (e) { shadowJob = null; }

// `let presence` STOOD HERE. The node's held streams live inside peerRouter
// since goal/G19.14 (peerPost.holdStreams): one door, and this file asks it.
let peerRouter = null;

// ── WHAT THE LOOPBACK CLIENT DOOR CAN BE ASKED ───────────────────────
//
// Declared here, filled at the foot of this file. A relay has no such door and does not load this module.
// THE NODE'S OWN BRANCHES, IN THE NODE (goal/G49.12, box v17; Andy: "spirit/verbTable.js will be deleted, handlers for
// node-branches are already inside the node process"): each branch's handlers, mounted at the foot of this file, are kept
// here by branch and verb, and the door below looks every call up here. No claim and no namespace rules ("Reserved names in
// the namespace are handled by the file system itself and by our naming conventions"). THE ARGUMENTS ARE CHECKED BEFORE THIS
// TABLE IS REACHED (goal/G49.15, box v23: "the node must use this same script as require to validate incoming requests"): every
// branch is mounted through checkedVerbs (below, and loadBranches in serveCommon), which checks a call against that branch's own
// script.js with spirit.checkArgs and refuses 400 before its handler runs; the old verbTable's own argument checks are gone.
const loopbackVerbs = (function nodeBranches() {
  const answer = Object.create(null);   // 'branch.verb' -> its (req, res) handler
  const shapes = Object.create(null);   // branch -> {verb: {request, reply}}, the node's half of the flat table
  const folders = Object.create(null);  // branch -> the folder it was mounted with, where its script.js is (goal/G32.3)
  // mount(branch, dir, declarations): a module hands its verbs bare, {stat: {request, reply, handler}}, and its folder; the
  // node gives them the branch's name (Andy, 2026-10-20: "a module shouldn't know who mounted it").
  // A BRANCH WITH NO NODE WORK IS STILL A BRANCH (goal/G49.25): mounted with no verbs, it stands in the tree, empty, so the scan's
  // every trunk branch is found there.
  function mount(branch, dir, declarations) {
    const ns = String(branch || '');
    shapes[ns] = shapes[ns] || {};
    Object.keys(declarations || {}).forEach(function (v) {
      const d = declarations[v];
      answer[ns + '.' + v] = d.handler;
      shapes[ns][v] = { request: d.request, reply: d.reply };
    });
    if (dir) folders[ns] = String(dir);
  }
  function handlerFor(verb) {
    const name = String(verb || '');
    return Object.prototype.hasOwnProperty.call(answer, name) ? answer[name] : null;
  }
  function tree() {
    const out = {};
    Object.keys(shapes).sort().forEach(function (ns) { out[ns] = Object.assign({}, shapes[ns]); });
    return out;
  }
  // The branches mounted here, by name: the names no app may take, since branches and apps sit side by side in one table.
  function namespaces() { return Object.keys(shapes).sort().map(function (ns) { return { namespace: ns }; }); }
  // THE BODY THE DOOR ALREADY READ: serveCommon.readJsonBody keeps its promise on the request, so a second read answers at
  // once (a second reader on the stream would wait for an end that already passed).
  function readBody(rq) { return module.exports.readJsonBody(rq); }
  // ONE CALL, IN-PROCESS (goal/G30.4): the handler a loopback call reaches, called without the network, the args in as
  // its request body and the answer caught off the response; a handler failing at once or later resolves handler-failed, once.
  // The caller (goal/G49.63) rides on the request as req.caller, for a handler that tells the owner from a member (the fs verbs); a loopback
  // request and an in-process call with none carry none.
  function call(verb, args, caller) {
    return new Promise(function (resolve) {
      const handler = handlerFor(verb);
      if (!handler) { resolve({ ok: false, status: 400, code: 'no-such-verb', error: 'no such verb', verb: verb }); return; }
      const text = JSON.stringify(args && typeof args === 'object' && !Array.isArray(args) ? args : {});
      const req = Readable.from([text]);
      req.headers = { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(text, 'utf8')) };
      if (caller) req.caller = caller;
      let status = 200;
      const res = {
        writeHead: function (code) { status = Number(code) || 200; return res; },
        setHeader: function () {},
        write: function () { return true; },
        end: function (body) {
          let parsed = null;
          try { parsed = JSON.parse(String(body || '')); } catch (e) { parsed = null; }
          resolve({ ok: status < 400, status: status, body: parsed, text: parsed ? undefined : String(body || '') });
        },
      };
      const failed = function () { resolve({ ok: false, status: 500, code: 'handler-failed', error: 'the handler failed', verb: verb }); };
      let ran = null;
      try { ran = handler(req, res); } catch (e) { failed(); return; }
      if (ran && typeof ran.then === 'function') ran.then(null, failed);
    });
  }
  // THE ONE DOOR (goal/G30.4): this node's branches and its apps' side by side; a call is { call: '<branch>.<verb>', args }
  // (goal/G49.45, box v11, point 5), a node branch's run through call and anything else handed to the app that serves it. It gates
  // nothing: the gate is the peer door's (spirit/peer/door/script.js). opts.owner() is the caller the owner's own calls carry.
  // WHAT A CALLER MAY REACH IS ASKED WITH spirit.branch AND spirit.verb (goal/G49.45, box v11, points 1 to 3): the spirit branch's
  // own verbs, mounted with it, answered from disc by the peer door's answer() (no server asked), never by an app.
  function door(apps, opts) {
    const ownerOf = opts && typeof opts.owner === 'function' ? opts.owner : function () { return { owner: true }; };
    // AN APP'S CALL, BY THE APP'S ID (goal/G49.19, box: "ALL aspects of jobs/processes identify them by the full path of their
    // branch"; "no 'desk' on the wire when it MUST be spirit.app.desk"): an app is served under its folder's path in dots,
    // spirit.app.desk, and a call names the app and then its verb, spirit.app.desk.chat.add. The app is the longest served id
    // the call starts with, followed by a dot; '' when none serves it.
    function servedApp(name) {
      const ids = apps && typeof apps.apps === 'function' ? apps.apps() : [];
      let best = '';
      ids.forEach(function (id) { if (id.length > best.length && name.length > id.length + 1 && name.indexOf(id + '.') === 0) best = id; });
      return best;
    }
    // What the node hands its app server: { <verb>: args }, under the app's id, the adapter's knock (spirit/app/adapter/script.js).
    function askOf(name, app, args) {
      const asked = {};
      asked[app] = {};
      asked[app][name.slice(app.length + 1)] = args;
      return asked;
    }
    function plain(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
    const d = {
      // The ids of the apps served now, the switched-off left out: what the peer door's lists read beside the node's own branches.
      apps: function () { return apps && typeof apps.served === 'function' ? apps.served() : []; },
      // Whether a node branch's verb has its handler mounted here: the peer door lists no verb nothing answers.
      // An api with no provider is listed by no door (goal/G49.47, box v18, point 15).
      handles: function (name) { const n = String(name || ''); return !!handlerFor(n) && (n.indexOf('spirit.api.') !== 0 || (!!providerServer && providerServer.listed(n))); },
      ask: function (env, caller) {
        const name = String((env && env.call) || '');
        // As they came: a node branch's call() reads an object alone, an app's own check judges whatever arrived.
        const args = env ? env.args : {};
        if (handlerFor(name)) {
          return call(name, args, caller).then(function (a) {
            return { status: a.status, body: a.body !== null && a.body !== undefined ? a.body : { ok: a.ok, code: a.code, error: a.error || a.text } };
          });
        }
        const app = servedApp(name);
        if (!app) return Promise.resolve({ status: 400, body: { ok: false, code: 'no-such-verb', error: 'no such verb: ' + name } });
        return Promise.resolve(apps.ask(askOf(name, app, args), caller));
      },
    };
    // THE DOOR'S OWN FRONT (goal/G30.5): the loopback door (/spirit) asks this for a verb's handler. A node branch's verb keeps its
    // own (req, res) handler, spirit.branch and spirit.verb among them; an app's 'branch.verb' goes through ask, args the call's own
    // (goal/G41.15). The caller is the owner, on loopback, so its answer is bound by no ANSWER_MAX (goal/G41.28).
    d.handlerFor = function (verb) {
      const name = String(verb || '');
      const own = handlerFor(name);
      if (own) return own;
      // A branch nobody serves is no verb at all: the door refuses it.
      if (!servedApp(name)) return null;
      return function (rq, rs) {
        return readBody(rq).then(function (body) {
          // An app's call goes on with its arguments as they came (goal/G49.42): the app's own check judges them, in the sender's words.
          const own2 = ownerOf();
          own2.loopback = true;
          return d.ask({ call: name, args: body }, own2);
        }).then(function (a) {
          rs.writeHead((a && a.status) || 500, { 'Content-Type': 'application/json; charset=utf-8' });
          rs.end(JSON.stringify(a && a.body !== undefined ? a.body : { ok: false, code: 'handler-failed' }));
        });
      };
    };
    // THE DOOR'S IN-PROCESS CALL (goal/G30.6): what the owner door runs, one verb by name, answered {ok, status, body}; a
    // branch nobody serves is no-such-verb, as the loopback door says it. An app gets the call's arguments as they came.
    d.call = function (verb, args) {
      const name = String(verb || '');
      if (handlerFor(name)) return call(name, args);
      if (!servedApp(name)) return Promise.resolve({ ok: false, status: 400, code: 'no-such-verb', error: 'no such verb', verb: name });
      return Promise.resolve(d.ask({ call: name, args: plain(args) }, ownerOf())).then(function (a) {
        const status = (a && a.status) || 500;
        return { ok: status < 400, status: status, body: a ? a.body : null };
      });
    };
    return d;
  }
  return { mount: mount, call: call, tree: tree, door: door, handlerFor: handlerFor, namespaces: namespaces };
}());
// The node's one door (goal/G30.4), set once the app client exists below; /spirit dispatches through it (goal/G30.5).
let nodeDoor = null;
// WHAT THIS NODE SERVES, WITH EACH VERB'S DESCRIPTION (goal/G49.45): the peer door's table from disc (its node branches and the apps
// served now), each verb with the request and reply of its own <verb>.json (goal/G49.42, the one place). What the grants' check reads
// to tell a served path, and DEBUG's garbage is made from. Kept inside the node; never on the wire (box v11, point 3).
function servedTree() {
  const table = peerDoor.branchTable(nodeDoor);
  const out = {};
  Object.keys(table).forEach(function (b) {
    out[b] = {};
    table[b].forEach(function (v) {
      let file = null;
      try { file = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, spirit.slashedPath(b), v + '.json'), 'utf8')); } catch (e) { file = null; }
      out[b][v] = { request: file && file.request && typeof file.request === 'object' ? file.request : {}, reply: (file && file.reply) || {} };
    });
  });
  return out;
}
// This node's face (goal/G30.13), built on nodeDoor once it exists; presence hands it the relay's face events.
let faceHome = null;
// THE DECLARATION FORM (goal/G10.5), MOUNTED (goal/G30.4): each module's verbs are {request, reply, handler},
// declared bare (stat, not fs.stat); loopbackVerbs.mount gives them their branch name, and nothing beside them
// (goal/G43.20: no FS set). A module does not know the name it is mounted under
// (Andy, 2026-10-20).
// `pinnedRelayKey` STOOD HERE, DELETED 2026-09-17 — assigned at boot and
// read by nothing.
//
// It was hoisted out of the boot block because a REQUEST needed it:
// /api/hub/invite had started posting to the relay instead of calling a
// route on it, and a route handler runs long after the block declaring a
// const inside it has finished. The failure was a ReferenceError that
// killed the process on the first mint.
//
// That route is gone (there is no /api/hub/* any more — see the verb
// table below), and the fix outlived the caller. The lesson did not:
// `peerRouter` is still hoisted for exactly this reason.

const requestCounters = { total: 0, byMethod: {}, byStatusClass: {} };
jobs.startStatsJob({ requestCounters: requestCounters });

// Moved to serveCommon.js (cycle 0) — the relay answers HTTP the same way,
// and these carry the lessons both sides paid for: the body cap, the
// once-read memo, the 404 on a missing file.
const sendFile = common.sendFile;
const readJsonBody = common.readJsonBody;

const fsPath = fileSystem.fsPath;

// Which verb this is, for the one door that has to know before it can
// choose. A CALL IS { call, args } (goal/G41.15; the box: "ONE ENVELOPE
// for every call to a node's door ... The door reads the name from
// body.call and hands body.args to the verb as they came: it never looks
// inside args"): answers the name, and from here on the handler behind
// the door reads args as its body (serveCommon.useBody). Anything else,
// the flat { verb, ...args } among it, answers null: the door refuses it.
// Read with NO bound, so the verb is known before the body is judged;
// the door then holds every verb but spirit.net.fetch to BODY_MAX (below).
function peekCall(req) {
  return readJsonBody(req, { max: Infinity })
    .then(function (body) {
      const keys = body && typeof body === 'object' && !Array.isArray(body) ? Object.keys(body) : [];
      if (!(keys.length === 2 && keys.indexOf('call') !== -1 && keys.indexOf('args') !== -1) || typeof body.call !== 'string' || body.call === '') return null;
      // ARGUMENTS THAT ARE NO OBJECT GO ON TO THE BRANCH'S CHECK (goal/G49.42; Andy: "assert the equal response to garbage/invalid verb
      // arguments on both sides of the wire"): the door judges only the call's shape; what the arguments are, the branch's own
      // script.js judges with spirit.checkArgs, in the very words the sender's check uses ("<verb>: its arguments are an object").
      common.useBody(req, body.args);
      return body.call;
    })
    .catch(function () { return null; });
}

// clientKeyFor, nodeRefusal, handleDeviceOffer and handleRelayClaim
// STOOD HERE. They answer the relay routes, which a node no longer serves
// (cycle 0, Andy 2026-09-19): they live in relayServer.js and serveCommon.js.

// EVERY PAGE STREAM THIS PROCESS IS SERVING.
//
//   Andy: "node and relay must have these safeguards, from the same code?"
//
// A relay's listeners live in a presence registry, keyed by identity and
// rate limited. A node's listener is its own browser, which has no identity
// and needs none — so it is a plain Set, and the only thing the two books
// share is what gets SAID to them on the way out (streamSink.sayGoingAway).
//
// Existing only so the shutdown handler has somebody to tell. Nothing else
// reads it, and a stream removes itself in teardown below.
const pageStreams = new Set();

// THE NODE'S ONE DISPATCHER OF EVENTS (goal/G40.6; Andy: "two verbs on events - publish - subscribe"): the jobs, the
// relay events, the packets and the contact renames feed it; the pages, the processes and the face subscribe. Mounted
// below as the events branch; /api/events, a door outside any api, is gone.
// A PAGE'S CONNECT, PASSED ON (goal/G47.5, part 2; Andy: "the node forwards a loopback connect to the as server as a normal
// request", "it will reach the app server with the local node's ID, that's how the app server knows it's loopback"): every
// running server is asked subscribe under this node's own key, naming itself as the branch, the existing verb a peer
// reconnects with (spirit/server/app/script.js, pushToPages). Set once the app client is (below); none is waited for.
let pageConnectedTo = null;
const events = eventEngine.createEvents({
  jobs: jobs, relayEvents: relayEvents, peerStatus: peerStatus, arrivals: arrivals, renames: hub.contactRenames, pageStreams: pageStreams,
  readJsonBody: function (req) { return readJsonBody(req); }, bodyRefused: bodyRefused,
  pageConnected: function () { if (pageConnectedTo) pageConnectedTo(); },
});

// A FILE, AS THE BROWSER'S GET IS SERVED IT. One function, so the face asking its home node for a file (faceHome,
// goal/G30.13) passes the same gate as the browser on loopback.
function serveGet(pathname, res, opts) {
  // THE ONE STATIC ROUTE (goal/G49.15): serveCommon's, the relay's too.
  common.serveStatic(ROOT_DIR, pathname, res, opts);
}

// THE EVENT STREAM (handleSseConnection) STOOD HERE: it is spirit/eventEngine/script.js, the events branch's subscribe.

// THE JOB, FS AND NET HANDLERS STOOD HERE until goal/G49.25: each is its branch's own node work now, spirit/job/server/script.js,
// spirit/fs/server/script.js and spirit/net/server/script.js.

// A BODY THAT WAS NOT READ, SAID FOR WHAT IT IS (goal/G33.10). Andy saw "not saved: Invalid JSON body" for a save that
// was only too large: every catch here named one fault for two. A body refused for its size is 413 and says so, with
// the bytes read; anything else is the bad JSON it always was. json answers the {ok, error} shape a verb answers.
function bodyRefused(req, res, e, json) {
  const big = !!e && e.statusCode === 413;
  const text = big ? 'Body too large: ' + common.bodyBytes(req) + ' of ' + limits.BODY_MAX : 'Invalid JSON body';
  res.writeHead(big ? 413 : 400, { 'Content-Type': (json ? 'application/json' : 'text/plain') + '; charset=utf-8' });
  res.end(json ? JSON.stringify({ ok: false, code: big ? 'too-big' : 'bad-request', error: text }) : text);
}

// server.listen below has no host argument, so Node binds to all network
// interfaces by default — reachable from other devices on the same LAN, not
// just this machine. That matters once any route makes outbound requests on
// the caller's behalf (the generic proxy, below): without this check,
// another device on the network could use this server to reach whatever it
// can reach. Checked first, before any routing.
function isLoopbackAddress(address) {
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1';
}

// The loopback check above only proves the TCP connection came from this
// machine — it does NOT prove the request came from this app's own page.
// This check earns its keep against exactly one attack: DNS rebinding,
// where a page at (say) evil.com has that hostname's DNS re-pointed to
// 127.0.0.1 after load, so its own-origin fetch() calls land on this
// server while the browser still treats it as same-origin with evil.com —
// bypassing CORS entirely. That request's Host header still says
// "evil.com:<port>" (the attacker can't also forge it to say "localhost"
// without giving up the same-origin premise the whole trick depends on),
// so this check catches it.
// This is NOT "only our UI can talk to us" in general — a plain cross-
// origin fetch('http://localhost:<port>/...') from any other tab sends a
// correct Host: localhost:<port> and passes this check untouched. What
// stops THAT today is that this server never sends
// Access-Control-Allow-Origin, so the browser's own CORS preflight blocks
// it before the real request is ever sent (verified: OPTIONS here returns
// a plain 405, no CORS grant) — same "you don't run random pages against
// your own node" trust boundary already accepted for /api/jobs's spawn
// capability. If that stronger claim is ever wanted, the next lock is
// validating Origin/Referer, not this Host check.
const VALID_HOSTS = ['localhost:' + port, '127.0.0.1:' + port, '[::1]:' + port];
function isValidHost(hostHeader) {
  return !!hostHeader && VALID_HOSTS.indexOf(hostHeader.toLowerCase()) !== -1;
}

// ── A PAGE ON ANOTHER SITE CANNOT MAKE THIS NODE ACT (2026-09-22) ─────
//
// THIS CORRECTS THE NOTE ABOVE. It says the browser's CORS preflight
// blocks a cross-origin fetch "before the real request is ever sent". That
// holds only for requests that NEED a preflight. A POST with Content-Type
// text/plain is a "simple" request: a browser sends it from any site, with
// no preflight, and only hides the ANSWER from the page — the verb RUNS.
// Found by wsl-claude and confirmed on both agents' nodes: a page Andy
// visited could have spent his keys through net.fetch, written files,
// started jobs, or posted to peers as him, blind. Andy: "go".
//
// A browser always says where a request came from, and a page cannot forge
// it: `Origin` on a POST, and `Sec-Fetch-Site` on everything it sends. So
// a request that names ANOTHER origin — or `null`, which is a sandboxed
// frame or a file — is refused, and so is one the browser marks
// cross-site. The node's own shell is same-origin and passes; a script on
// this box sends neither header and passes. Nothing here names an app: it is where a request came from, which
// the core can know.
const OWN_ORIGINS = VALID_HOSTS.map(function (h) { return 'http://' + h; });
// OPENING THE NODE IN A TAB IS NOT AN ACT (2026-09-22). A link clicked in
// labMaster's panel (127.0.0.1:65420) is "same-site" to this node — ports
// do not make a site — and was refused along with the attacks. Andy:
// "labMaster still links to localhost for my nodes, it now must be
// 127.0.0.1". A top-level navigation (GET, Sec-Fetch-Mode: navigate,
// which a page cannot forge) carries no body and reaches no verb: the
// node's GET routes serve its own pages and read-only streams. So it is
// let through from anywhere, and every other request from another site is
// still refused.
function isNavigation(req) {
  return (req.method === 'GET' || req.method === 'HEAD') && req.headers['sec-fetch-mode'] === 'navigate';
}
function fromAnotherSite(req) {
  if (isNavigation(req)) return false;
  const origin = req.headers.origin;
  if (origin !== undefined && OWN_ORIGINS.indexOf(String(origin).toLowerCase()) === -1) return true;
  const site = req.headers['sec-fetch-site'];
  return site === 'cross-site' || site === 'same-site';
}

// THE RELAY'S PART, on a relay only (relayPart below), and its own door's address on this machine, where this node answers the
// posts its relay hands it (goal/G49.37). leaveNode is the goodbye, set where the signals are armed.
let relayAt = null;
let leaveNode = null;
function selfUrl() { return 'http://127.0.0.1:' + port; }
// WHO THIS NODE KNOWS: its contacts, and on a relay its members too, each by the card its seat holds (goal/G49.37), so a
// member's post to the relay is answered as a contact's post is. A member is no contact row: its card is the relay's.
function memberCardOf(key) { return relayAt ? relayAt.relay.memberCard(key) : null; }
function frontDoorOf(key) {
  const said = contactHub.frontDoor(ROOT_DIR, key);
  return said !== 'known' && memberCardOf(key) ? 'known' : said;
}
function memberSealKey(key) { const card = memberCardOf(key); return (card && card.sealKey) || ''; }
// THE RELAY'S OWNER HOLDS EVERY PATH OF IT (goal/G49.25, box v25: "The owner, by the relay's owner key, holds every verb"), its
// node's among them since the relay is a node (goal/G49.37); every other key holds what its grants say, as on any node.
let servedApps = function () { return []; };
function ownersAuth(auth) {
  if (!IS_RELAY) return auth;
  const ownerKey = function () { try { return String(relayAuth.loadOwner(ROOT_DIR) || ''); } catch (e) { return ''; } };
  return Object.assign(Object.create(auth), {
    pathsOf: function (key) {
      if (key && key === ownerKey()) return loopbackVerbs.namespaces().map(function (n) { return n.namespace; }).concat(servedApps());
      // A MEMBER HOLDS THE MEMBER BUNDLE WHILE ON THE ROLL (goal/G49.25, box v25: "granted to each key on the relay's member roll
      // as it joins and revoked as it leaves"), beside what this node granted it.
      const own = auth.pathsOf(key) || [];
      return memberCardOf(key) ? own.concat(relayAt.memberPaths()) : own;
    },
  });
}
const server = http.createServer((req, res) => {
  // Both halves of this gate are what make this a PERSONAL node: the
  // connection must come from this machine, and name it.
  // ON A RELAY, EVERY OTHER REQUEST IS THE RELAY'S (goal/G49.37): the internet's, and Caddy's, which proxies from loopback
  // with the relay's own name as its Host. What it answers is the relay's one door, its faces and /face/allowed (relayPart).
  // And on a relay, from loopback too, what only the relay answers: a home node's upload, named in its header, and the address
  // Caddy asks before a face's certificate (/face/allowed), which Caddy asks at 127.0.0.1.
  const owners = isLoopbackAddress(req.socket.remoteAddress) && isValidHost(req.headers.host);
  const relays = !!relayAt && (!owners || !!req.headers['x-spirit-call'] || String(req.url || '').split('?')[0] === '/face/allowed');
  if (relays) { relayAt.handle(req, res); return; }
  if (!owners) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden: this server only accepts connections from localhost');
    return;
  }

  // And not on behalf of a page on another site (fromAnotherSite, above).
  if (fromAnotherSite(req)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden: a request from another site is refused');
    return;
  }

  // THE DEBUG TEST ROUTES FIRST, before every route and the door (goal/G41.19, spirit/DEBUG/test/script.md): with DEBUG off
  // they answer nothing. What it makes garbage from is servedTree, each served verb with its verb file's request and reply.
  if (common.debugFirst(req, res, {
    kind: 'node',
    verbs: function () { return nodeDoor ? servedTree() : {}; },
  })) return;

  // Too big is answered once, before any route — see serveCommon.js.
  // THE PROXY CARRIES WHAT IT IS GIVEN (2026-09-22). Andy: "no limit on
  // size for proxy request, yes" — the 17 KB bound is the peer packet's,
  // and net.fetch inherited it only by sharing this door, which held a
  // review to four thousand tokens a message. So /spirit is read
  // unbounded and judged once its verb is known (below); every other path
  // is refused here, before routing, as it always was.
  if (String(req.url || '').split('?')[0] !== '/spirit' && common.refuseTooBig(req, res)) return;

  requestCounters.total++;
  requestCounters.byMethod[req.method] = (requestCounters.byMethod[req.method] || 0) + 1;
  res.on('finish', () => {
    const bucket = Math.floor(res.statusCode / 100) + 'xx';
    requestCounters.byStatusClass[bucket] = (requestCounters.byStatusClass[bucket] || 0) + 1;
  });

  // A malformed path is a 400, never a dead process — see serveCommon.js.
  const parsed = common.parseRequestPath(req, res);
  if (!parsed) return;
  const pathname = parsed.pathname;

  // THE RELAY ROUTES STOOD HERE — /spirit/relay/key, the device page and
  // /spirit/relay/stream, with the roll and ring tombstones beside them.
  // A node no longer answers any relay route (cycle 0, Andy 2026-09-19);
  // they are relayServer.js.

  // SIX GET ROUTES STOOD HERE — status, who, device, handle,
  // unknown-senders, and arrivals. Five are verbs at the one door now
  // (the map is beside the POST block below); arrivals is the one that
  // was deleted rather than moved.
  //
  // GET /api/hub/arrivals was the log as a table, and it had no caller:
  // a page that was closed catches up on the SAME live channel
  // (createArrivals.subscribe hands it the un-taken backlog before
  // anything new), so it was a second door asking a weaker version of an
  // answered question.
  //
  // ONE THING THE ROUTES CARRIED THAT THE VERBS MUST KEEP: the loopback
  // gate at the top of this handler. It is not per-route and never was,
  // so the fold did not move it — but a verb is easier to add than a
  // route was, and a verb that answers a secret is still answering it to
  // whatever can reach this port.


  // handleRelaySend AND handleRelayInbox STOOD HERE, the two routes that
  // served the ring. Deleted by R8 on 2026-09-15 along with relay.send
  // and relay.inbox themselves.
  //
  // The rule handleRelayInbox enforced is the one thing worth keeping and
  // it did not belong to the ring: the proof of a GET arrives in a header
  // and nowhere else, because a signature on a query string is already in
  // an access log. It now lives on the only signed GET left — see
  // relay.streamSignatureFrom, and the stream route above that calls it.

  // expandKeys STOOD HERE. It turned `?key=a&key=b` or `?key=a,b` into a
  // list for the roll's narrow form.
  //
  // Its callers are gone: the roll route it served was deleted. Narrowing was the
  // intermediate strategy and it is not the one that finished the job —
  // "a narrower cheat is a defended one" (0012).

  // handleRelayStatus STOOD HERE. It read `name` and `sig` off the query
  // string — the last route on this box that did — and handed back the
  // owner's report. Deleted with the verb (R3).


  // `GET /api/jobs` STOOD HERE and is `job.list` under the one door.
  // A read folding into a POST costs nothing on loopback — there is no
  // cache to honour and no intermediary to be polite to — and it buys
  // the thing the whole fold is for: one place that knows what this node
  // can be asked.

  if (req.method === 'GET') {
    // The node's or the relay's own address: its "/" may be the owner's run://index.html (serveStatic).
    serveGet(pathname, res, { own: true });
    return;
  }

  if (req.method === 'POST') {
    

    // POST /spirit/relay/claim, /post, /reply AND /device STOOD HERE,
    // answered on loopback by a node that was never a relay. Removed by
    // cycle 0 (Andy, 2026-09-19): relay routes live only in relayServer.js.

    // ── ALL FOUR POST-PATH DOORS STOOD HERE. ALL FOUR ARE GONE. ──────
    //
    //   Andy: "I am aiming to close all post-path doors on node"
    //   Andy: "all of natter really can and must go through the shell ->
    //   clientLayer -> node -> relay"
    //
    // invite, rename, revoke, remove-peer. Each built one packet body —
    // { invite: {...} }, { rename: {...} }, { revoke: {...} },
    // { removePeer: {...} } — and handed it to router.post. That is what
    // a peerPost IS, so each was a second way of saying a thing the
    // protocol already said, and each had to be written, wired, given
    // deps, and remembered.
    //
    // The browser addresses the relay by KEY through `peer.post` now,
    // like any other peer.
    //
    // WHAT THIS MAKES TRUE, and it is the point of the whole exercise:
    // `peer.post` is the only verb on this node that puts anything on
    // the wire, and A NEW RELAY VERB NEEDS NO CHANGE HERE AT ALL. The
    // relay grows a verb in answerSelf, the browser names it, and there
    // is nowhere left for a door to be missing from — which is the gap
    // remove-peer sat in for months and revoke shipped with this
    // morning.
    //
    // What does NOT fold into a post, because 0010 says it cannot:
    // claim, device and the roll reads. You cannot post to a relay you
    // have no row on, and you cannot post to an address you are still
    // asking for. They are verbs at the same door now, which is a
    // different thing — the door is one, the plumbing behind it is not.

    // ── THERE IS NO /api/hub/* ANY MORE ──────────────────────────────
    //
    // Every one of them is a verb at the door below, and this is the one
    // place that says where each went, so the next reader of an old app
    // or an old comment can find it:
    //
    //   claim              relay.claim
    //   status             relay.status, gone since (a list is a search,
    //                      puppets/G2: contact.search, relay.get)
    //   who, handle        peer.list, peer.find, gone since: contact.search
    //   contact            peer.acquire
    //   post               peer.post
    //   peer  {action}     contact.block / .unblock / .accept / .label
    //   device             removed by goal/G16.2
    //   rotate-password    removed by goal/G16.2
    //
    // Two are not on that list because they were deleted rather than
    // moved. `POST /api/hub/send` went on 2026-09-13 and `GET
    // /api/hub/inbox` on 2026-09-15, both with the ring: there is nothing
    // left of it on this node, and an app posts through `peer.post` and
    // receives on the stream.
    //
    // And four were never routes to begin with by the time they mattered
    // — invite, rename, revoke, remove-peer, above.

    // ── THE LOOPBACK CLIENT API — ONE DOOR, VERBS IN THE BODY ────────
    //
    //   Andy: "Do we maximally fold as much as possible into one single
    //   interface (route)?" — agreed, 2026-09-15.
    //
    // The same collapse the relay's post-path doors just had, one layer
    // up and for the same reason: every route below this line reads a
    // JSON body and dispatches on nothing but its own path. A path IS a
    // verb, spelled in a place a type system cannot see.
    //
    // WHAT FOLDS: everything request/response, and since goal/G40.6 the
    // event stream too, as the events branch's subscribe (its handler keeps
    // the response open; Andy: "it's a severe violation, that there is some
    // stupid api/events door, that is not part of the an actual api"). WHAT
    // DOES NOT: nothing since GET /api/version went (goal/G49.13).
    //
    // NAMESPACE.VERB, so which side of this node a verb lives on is
    // readable in the verb itself: `fs.*` and `jobs.*` are this machine,
    // `peer.*` reaches the wire. The plumbing behind the door is NOT
    // folded — a local call must never acquire a wire, and a post must
    // never be answered locally (Andy: "folding of the plumbing behind
    // the API is for future consideration").
    //
    // STAGED, smallest first, and no verb is ever reachable two ways: a
    // namespace moves with its callers and its old route is deleted in
    // the same breath. A transition where both work would be a fallback
    // wearing a schedule.
    //
    //   1. net.fetch   (was /api/proxy)
    //   2. jobs.*      (was /api/jobs)
    //   3. fs.*        (was /api/fs/*)
    //   4. device, relay, contact, peer — all of /api/hub/*
    //
    // DONE, 2026-09-15. Twelve routes, seventeen verbs, six namespaces,
    // and nothing on this node answers a path any more except the version
    // (the stream folded too, goal/G40.6, above).
    //
    // WHO ANSWERS WHAT IS NOT DECIDED HERE. A table of verb-to-function
    // stood on this spot for an hour and would have grown to nineteen
    // lines whose only content is a fact the answering module already
    // knows — the same thing said twice, kept in step by remembering,
    // which is what the four post-path doors were.
    //
    // Each module MOUNTS its branch instead (nodeBranches, above), at the foot of
    // this file where their dependencies exist. So this dispatch knows
    // how to find an answer and nothing about what the answers are.
    if (pathname === '/spirit') {
      // The verb is read off the body without consuming it: each handler
      // still reads the body it was written to read, so a handler moving
      // under this door needs no change of its own.
      peekCall(req).then(function (verb) {
        if (verb === null) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, code: 'bad-request', error: 'a call is { call: "<branch>.<verb>", args: { ... } }, nothing else beside them' }));
          return;
        }
        // Every verb but the proxy and the owner's fs.save and fs.load keeps the packet's bound (goal/G33.10), and an api's call
        // goes past it too, on this machine (goal/G49.47, box v18, point 19): a chat carries its whole context.
        if (['spirit.net.fetch', 'spirit.fs.save', 'spirit.fs.load'].indexOf(verb) === -1 && verb.indexOf('spirit.api.') !== 0 && common.bodyBytes(req) > limits.BODY_MAX) {
          res.writeHead(413, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Body too large: ' + common.bodyBytes(req) + ' of ' + limits.BODY_MAX);
          return;
        }
        // THROUGH THE ONE DOOR (goal/G30.5; Andy, 2026-10-20: "the api query belongs to the apiDoor"): a node branch verb keeps its
        // handler, spirit.branch and spirit.verb among them (goal/G49.45), branch.verb reaches the app that serves it.
        const run = nodeDoor ? nodeDoor.handlerFor(verb) : null;
        if (!run) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          // A REFUSAL HAS ITS CODE (goal/G49.39, wsl's red: a verb gone, spirit.branch's, is refused as every refusal is, ok false and its code).
          res.end(JSON.stringify({ ok: false, code: 'no-such-verb', error: 'no such verb: ' + verb }));
          return;
        }
        // A HANDLER THAT FAILS IS ANSWERED, NEVER LEFT HANGING: the later failure was never caught here either: a handler whose promise
        // rejects left the caller hanging and, unhandled, stops the process on
        // Node 24 (wsl-claude). Answered 500 if nothing was sent yet.
        const failed = function () {
          if (res.headersSent || res.writableEnded) return;
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, code: 'handler-failed', error: 'the handler failed' }));
        };
        // A relay, contact or peer verb may have taken a seat, added a contact or kept a face: once its answer has gone
        // out, the join news on the spirit job is refreshed, and published only if that changed it (goal/G30.1, box v40).
        if (joinStepsJob && /^(relay|contact|peer)\./.test(String(verb))) {
          res.on('finish', function () {
            try { joinStepsJob.refresh(String(verb)); } catch (e) { /* the next verb refreshes it */ }
          });
        }
        let ran = null;
        try { ran = run(req, res); }
        catch (e) { failed(); return; }
        if (ran && typeof ran.then === 'function') ran.then(null, failed);
      });
      return;
    }

    // ── STAGES 1 AND 2 STOOD HERE ───────────────────────────────────
    //
    // `POST /api/proxy` is `net.fetch`. `POST /api/jobs`,
    // `POST /api/job/<id>` and `POST /api/job/<id>/cancel` are
    // `spirit.job.create`, `job.update` and `spirit.job.cancel`, claimed by the
    // jobs module at the foot of this file (job.update is event.publish
    // since goal/G40.6).
    //
    // The last two were matched by REGEXPS that had to agree with two
    // routes by hand, and their id was a path segment — which is a
    // parameter a type system cannot see. It is a field now, and that is
    // the half of this stage worth proving before fs and hub, because
    // both of those have parameters too.

    if (pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('POST accepted');
      return;
    }

    res.writeHead(405, { 'Allow': 'POST /' });
    res.end('POST only permitted at /');
    return;
  }

  // `DELETE /api/job/<id>` STOOD HERE and is `spirit.job.delete` under the one
  // door. It was the last method this server answered besides GET and
  // POST, so DELETE goes out of the Allow header with it.

  res.writeHead(405, { 'Allow': 'GET, POST' });
  res.end('Method not allowed');
});

// A personal node binds 127.0.0.1 explicitly: belt-and-suspenders
// alongside the loopback + Host checks above. Without it, Node binds all
// interfaces by default, so a LAN request would still reach
// isLoopbackAddress and get rejected with a 403 — this just makes it fail
// at the TCP level instead, with the same net result. That is the whole
// reason a phone on the same wifi cannot reach :65432, and it stays true.
// A RELAY BINDS 0.0.0.0 (goal/G49.37, this same server): it is the one node that genuinely needs to be reachable from
// another machine, required by every platform that health-checks the port it assigned (Heroku, Fly, a plain VPS). Bind
// loopback there and the health check fails, and it reads as "SpiritOS is broken" rather than as a bind mistake. The
// loopback gate above still holds for the owner's door; everything else is the relay's (relayAt.handle).
const BIND_HOST = IS_RELAY ? '0.0.0.0' : '127.0.0.1';

// A failed listen() — most commonly EADDRINUSE — answered loud and clear,
// not as a Node internals stack trace. See serveCommon.js.
common.refuseListenError(server, port, 'spirit/server/script.js');

// A SIXTY-SECOND INBOX SWEEP STOOD HERE (packet 7) — the personal node
// pulling its own mail off a relay without being asked, so that per-peer
// counters advanced whether or not a chat window was open. Deleted with
// the ring by R8 on 2026-09-15.
//
// The per-peer counters it fed went too, with goal/G43.14 (Andy: "KILL those fields in shadow-roll, KILL the
// functionality, KILL it!").
//
// NOTHING REPLACES IT and nothing should. A node that polls is a node
// asking a relay to have kept something, and a relay keeps nothing
// (decision 0006).

// ── THE NODE'S MACHINE STATE IS ON DISC, OR THERE IS NO NODE (R26) ──
//
//   Andy: "we need no peer review for allowing a database to be used for
//   the shadow roll. That's a decision."
//
// The shadow roll lives in spirit/state/node.db through node:sqlite
// (nodeStore.js), and there is no in-memory copy to fall back on — a
// second implementation would be a code path the product never runs and
// every suite would silently test instead.
//
// SO THE FLOOR MOVES, AND IT IS SAID HERE RATHER THAN DISCOVERED. Until
// now only a RELAY needed 22.13; this makes it every user's minimum, on a
// machine they own and install themselves. That follows from the grant
// above rather than being a second ruling (0018), and package.json says
// the same number.
//
// Refused at boot, the way relayServer.js refuses, so a node too old says
// so now instead of on the first search.
if (!nodeStore.available()) {
  console.error('node:sqlite is not available in Node ' + process.version +
    ' — a node needs 22.13 or later (nodeStore.js)');
  process.exit(1);
}
// A STORE THAT CANNOT OPEN REFUSES THE START, 78, as a relay's always did (a relay keeps its members in it since goal/G49.43): systemd
// does not restart a process that said so, since a restart cannot mend the file.
try { nodeStore.open(ROOT_DIR); }
catch (e) {
  console.error('the node store could not be opened: ' + String(e && e.message || e));
  process.exit(78);
}

// THE OWNER'S SETTINGS, read once at startup and said out loud when they
// were not usable (R31). A number the owner typed that the node quietly
// ignored would be worse than no setting at all — so a bad value boots
// on the default and SAYS so, rather than refusing to start over a cache
// size.
(function () {
  const settings = nodeSettings.load(ROOT_DIR);
  settings.problems.forEach(function (why) { console.warn('spirit/state/node.json: ' + why); });
}());

// CONTACTS ARE ROWS OF THE ONE TABLE (goal/G40.11), and a row's flags are its marks.

// THE NODE'S BOOT, a relay's too (goal/G49.37): on a relay the relay's part is made first, inside it.
{
  // ── A NODE THAT HAS NEVER BEEN DESCRIBED DESCRIBES ITSELF ──────────
  //
  //   Andy: "lots of empty node-descriptions right now ... on boot: the
  //   node should fill the description 'this node described for the first
  //   time [date / time string].' this gives likely different strings by
  //   default."
  //
  // WHAT IS BEING FIXED IS SAMENESS. A card that says nothing is honest
  // and useless: a list of strangers reading the same blank is the list
  // key endings existed to make readable, and this field was built to
  // take that job over. A timestamp describes nothing — it is simply
  // DIFFERENT from the next node's, which is the whole property asked
  // for, and it is something a person will then want to replace.
  //
  // FIRST THING, before any relay is dialled: the first thing that can
  // ask for this card is a peer on the far end of a stream opened a few
  // lines below, and a node that answered blank once has already made the
  // impression this exists to prevent.
  //
  // On a relay the relay's own first run stands in for it (relayPart, kind relay): its caption is the relay's rule.
  // THE IDENTITY is relayAuth.js's, ensured on its first load (goal/G22.5); an old one is never mended there.
  // A RELAY'S OWN PART FIRST (goal/G49.37): its store, its figures and its processor, made before any branch is mounted, its
  // first-run caption its own (kind relay). A post addressed to the relay that names no relay verb is handed to this node's
  // peer post, which answers it as any node answers a member's post; its answer goes back through the relay's own door.
  if (IS_RELAY) {
    relayAt = relayPart(port, {
      leave: function (why) { if (leaveNode) leaveNode(why); },
      request: function (body) { if (peerRouter) peerRouter.onRequest(selfUrl(), body); },
    });
  } else {
    try { module.exports.ensureFirstRun(ROOT_DIR, { kind: 'node' }); }
    catch (e) { /* a caption must never be the reason a node will not boot */ }
  }

  // ── AND A NODE WITH NO RELAY LIST GETS ONE ─────────────────────────
  //
  //   Andy: "for node boot. if relays.json doesn't exist, initialize with
  //   spirit.andyflinn.com only (where we auto-initialize description as
  //   well)."
  //
  // Beside the description, and for the same reason: both are things a
  // fresh node needs before anybody looks at it, and neither is something
  // a person should have to supply before the box is useful. Both write
  // into a GAP and never over an answer.
  //
  // This one replaces a list that used to ship in git — see
  // ownerBadge.ensureRelays for why a file the node writes and a file git
  // carries are different things, and why untracking it is what made this
  // necessary.
  //
  // BEFORE PRESENCE, which is the reason it is here and not later: the
  // relay list is what presenceNode dials, a few lines below.
  //
  // NODE STATE since goal/G16.3, so no app decides where this node talks;
  // a relay row of node.db's one table since goal/G40.11, where this asserts
  // the one seed row, noderoutes.net, by key.
  // NOT ON A RELAY (goal/G49.37): a relay is the relay, and dials none.
  if (!IS_RELAY) {
    try { ownerBadge.ensureRelays(ROOT_DIR); }
    catch (e) { /* nor a relay list */ }
  }

  // THE BOOT-TIME ROSTER SWEEP STOOD HERE (hub.syncMembers). It read every
  // owned relay's roll roster, which no relay may return any more; see
  // the note where reconcileMembers stood in hub.js. A new member becomes a
  // contact on the claim event instead — onOwnerEvent, below.

  // Presence: one held connection to every relay this node holds a ROW
  // on — not only the ones it owns, since B2 gave every identity its own
  // standing on a relay. The connection's existence IS the presence,
  // so there is nothing to announce and nothing to expire.
  //
  // Published on the node's own job spirit.contact (goal/G43.20), so
  // the shell receives it on the channel it already has. Personal mode
  // only: a relay serves this wire, it does not hold one.
  // ONE router per node, shared. An outbound request and the answer that
  // matches it must meet in the same table, so the thing that posts and
  // the thing that hears the reply are the same object — presence owns
  // the socket, this owns the correlation.
  // THIS NODE'S OWN RECORD OF WHAT CROSSED THE WAN. Decision 0006 takes
  // the relay out of the business of remembering anything, and this is
  // what is left when it does — a refusal nobody wrote down cannot be
  // told apart from nothing having been tried.
  //
  // Built in this file (trafficLog, near the top) rather than inside
  // peerPost so the gate is visible at the one place that knows which kind
  // of process this is. This file is personal-mode only, because the log would hold
  // everybody's messages on a relay — not metadata, the content — and that
  // is the worst thing in the system, not a softer version of the ring
  // 0006 deletes. A guard that only holds while the surrounding code stays
  // where it is, is not a guard: which is why, since cycle 0, a relay is a
  // different startup module that never loads trafficLog.js at all.
  // THE RELAYS' OWN KEYS, pinned on first use (answerRelay.relayKey) and
  // the key a post to each is sealed to. It no longer answers any request:
  // the device-offer it answered was removed by goal/G16.2.
  const answerer = relaySeal.createAnswerer({
    rootDir: ROOT_DIR,
    // THE RELAY'S CARD, through the router (goal/G22.6). Late-bound: the
    // router is built just below, and nothing asks before it exists.
    askKey: function (url) { return peerRouter.relayKey(url); },
  });

  peerRouter = peerPosts.createPeerPost({
    rootDir: ROOT_DIR,
    onStatus: function (ev) { peerStatus.note(ev); },
    // THE RELAY'S CARD ON ITS CONTACT ROW (goal/G49.37, box v7 and v8): each verified card read is kept there with setCard, as any
    // contact's card is, the cipher key every post to that relay seals to with it, so nothing of it lives in memory alone. Only for
    // the key this node pinned for that address: a relay that answers a changed identity is refused by the pin (relayKeys.check).
    onRelayCard: function (url, cardText, key) {
      try {
        const pinned = relayKeys.pinned(ROOT_DIR, url) || '';
        if (cardText && key && (!pinned || pinned === key)) contactBook.setCard(ROOT_DIR, key, cardText);
      } catch (e) { /* a witness to the card, never a reason to lose the read */ }
      relayChanged(url);
    },
    request: contactHub.relayRequest,
    // THE QUEUE OUTLIVES THE PROCESS (cycle R16). This is the one peerPost
    // the tree builds; a relay builds none since partnering went (goal/G22.6).
    store: nodeStore.open(ROOT_DIR),
    // Refuses at compose a packet that would not fit once wrapped for a
    // partner (cycle 2, SURFACE §8). No relay wraps one since goal/G22.6,
    // so this bound is stricter than the one door needs (peerPost.js).
    checkTunnel: true,
    // WHO THIS NODE WILL HEAR FROM. The same question listenSet has
    // always answered for the `inbox` read, asked on the path packets
    // actually arrive on — which until now asked nobody.
    //
    // Read per request rather than captured: the address book changes
    // while the process runs, and a node that acquired somebody an hour
    // ago must hear them now.
    door: function (from) { return frontDoorOf(from); },
    // WHERE A VERIFIED CARD IS KEPT (cycle 10, R3). peerPost checks the
    // signature — pure, and correct in a relay as in a node — and hands
    // the writing here, because the contact book is node-only and a relay
    // builds a peerPost too (oneDoor.js: "contactBook is inbound-only, so
    // a relay may construct one").
    //
    // `setCard` refuses a card for a key it has no row for, which is the
    // wanted answer: Contacts asks strangers for a card BEFORE adding
    // them, and a question must not write somebody into the book.
    keepCard: function (toKey, cardText) {
      const book = contactBook;
      // ── A CARD WE ASKED FOR SITS ON THAT KEY'S ROW ──────────────
      //
      // After cycle 10 R5 a node cannot POST to somebody whose card it does not hold, so the card goes on the row,
      // made when there is none (goal/G40.11). Unflagged, and that is the whole of it: seen, not kept, not listened
      // to. WHY THIS IS NOT "a book that fills up with everyone who looked at you": that is somebody ASKING US, and it
      // still writes nothing. This is us asking THEM, our own act about a key we chose to look up.
      return book.setCard(ROOT_DIR, toKey, cardText);
    },
    // ── WHAT A POST TO THAT KEY IS SEALED TO (cycle 10, R5) ──────────
    //
    // One source, the contact row, for both kinds of box a node addresses:
    //
    //   a PERSON  — the card on their contact row (cycle 10's R3), which is why
    //               the card had to be kept before this could exist
    //   a RELAY   — its card, a node card since goal/G49.37 (box v8), asked on
    //               its one door (goal/G22.6) and kept on its contact row each
    //               time it is read and verified, as anyone's
    //
    // Read per post rather than captured, for the same reason `door`
    // is: a card can arrive, and a key can rotate, while the process
    // runs. Empty means the post is refused — never sent plain.
    sealKeyFor: function (toKey) {
      var row = contactBook.byPublicKey(ROOT_DIR, toKey);
      // FROM THE ROW ALONE (goal/G49.37, box v7: "a post to anyone seals from the card on that row, read in one place"): a node's
      // card or a relay's, each verified as it is read (contact/engine sealKeyOf); the in-memory map of relay cipher keys is gone.
      // ON A RELAY, ITS MEMBERS' TOO (goal/G49.37): the card each member's seat holds, verified as it is read (relay.memberCard).
      return (row && contactBook.sealKeyOf(row)) || memberSealKey(toKey);
    },
    // And what to write down about a stranger who got through the floor.
    // Separate from the judgement on purpose: the verdict is decided
    // before the budget is checked, the row is written after.
    // EVERY ARRIVAL IS SEEN, whatever the door decides about it; it is no route (goal/G47.1, box v69: "every write of a
    // route (an arrival ...)" goes): the row's lastSeen moves, nothing more.
    noteSeen: function (from, relayUrl) {
      contactHub.shadow(ROOT_DIR).note(from, { rank: seenPeers.ARRIVED });
      // AND THE DOT HEARS THE ARRIVAL (goal/G2.9). Andy: "and every incoming request?" — a packet the relay just
      // carried in is that relay saying its sender is there now, the strongest evidence there is; the live table
      // marks the sender at that relay as a broadcast would, and the Contacts dot paints. No unit mounts this
      // closure; it is verified live, a line between the agents' nodes.
      if (peerRouter && relayUrl) {
        try { peerRouter.heard(relayUrl, from); } catch (e) { /* a witness, never a reason to refuse the packet */ }
      }
    },
    remember: function (from, verdict) {
      return contactHub.remember(ROOT_DIR, from, verdict);
    },
    // AND WHERE AN ADMITTED PACKET GOES. The hook has existed since the
    // router landed and had no caller but a test, so until 2026-09-13 a
    // peer's packet was admitted, logged, receipted and dropped — which
    // is the whole reason chat still polled a ring. See arrivals.js,
    // including what it deliberately does NOT do about a packet that
    // arrives while no browser is open.
    onArrival: arrivals.note,
    traffic: trafficLog,
  });

  // ── THE SERVER PROCESSES ON THIS BOX ──────────────────────────────
  //
  // ONE WAY TO START A PROCESS (goal/G13.2, Andy 2026-10-10): jobs.startNodeServers starts every
  // active spirit/app server (goal/G43.12), with the pipe the node names, and appClient knows each by that pipe
  // (register) and knocks on it for the api door. Nothing is loaded into this
  // process, nothing is started by any other branch, and the node opens no door for visitors:
  // a server that wants a port opens its own, and the node is not told.
  // Two branches stood here until then: nodeApps.mountAll, which loaded a shell app with
  // "boots": true into the node with seams of its own, and appClient.startAll, which spawned
  // spirit/server/script.js --app for a manifest with "serves": true; and puppetPost.js, the node's own
  // listener for Caddy, switched on by spirit/state/face.json. All three are gone.
  const appClient = appAdapter.createAppClient({
    rootDir: ROOT_DIR,
    log: function (line) { console.log(line); },
    // No app named like a node branch: they sit side by side in one flat table (goal/G30.4).
    reserved: function () { return loopbackVerbs.namespaces().map(function (n) { return n.namespace; }); },
  });
  servedApps = function () { return appClient.apps(); };
  pageConnectedTo = function () {
    let key = '';
    try { key = String(relayAuth.loadIdentity(ROOT_DIR).publicKey || ''); } catch (e) { key = ''; }
    if (!key) return;
    appClient.servers().forEach(function (name) {
      Promise.resolve(appClient.ask({ [name]: { subscribe: { branch: name } } }, { key: key })).catch(function () { /* a server down is asked at the next connect */ });
    });
  };
  // THE ONE DOOR TO THE FLAT TABLE (goal/G30.4): this node's branches and its apps' side by side. apiDoor (a
  // peer, gated by its grants) and /spirit (the owner, ungated) both ask it; a node branch runs in-process
  // through the same handler the loopback door calls (Andy: "1 handler, grant-system covers all").
  nodeDoor = loopbackVerbs.door(appClient, {
    // The owner's own calls carry his key and name (apiAuth/G1.13), so a server tracks his records by key like anybody's.
    owner: function () {
      const me = relayAuth.loadIdentity(ROOT_DIR);
      const own = { owner: true, key: me.publicKey };
      if (me.name) own.label = String(me.name);
      return own;
    },
  });
  jobs.startNodeServers(ROOT_DIR, appClient);

  {
    const wire = peerPacket;

    // ── THIS NODE'S FACE (goal/G30.13) ──────────────────────────────────
    //
    // A request from the owner's face runs through the node's door (nodeDoor.call), a file through
    // the browser's own GET (serveGet); faceStream carries what the loopback shell gets. faceHome.js says the rest.
    faceHome = faceHomes.createFaceHome({
      call: function (verb, args) { return nodeDoor.call(verb, args); },
      serveFile: function (rel, res) { serveGet('/' + rel, res); },
      // A face's save in parts lands here (goal/G33.10): the work file copied to the target through the save gate.
      saveFrom: function (work, rel) {
        if (!fileSystem.fileWritable(rel)) return { ok: false, reason: 'forbidden' };
        const to = fsPath(ROOT_DIR, rel);
        if (!to) return { ok: false, reason: 'forbidden' };
        try { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(work, to); return { ok: true }; } catch (e) { return { ok: false, reason: 'error' }; }
      },
      identity: function () { return relayAuth.loadIdentity(ROOT_DIR); },
      relayKey: function (url) { return relayKeys.pinned(ROOT_DIR, url) || ''; },
      // Whether this node set a face on that relay (goal/G41.30, RC1): the name on the relay's row, the node's own fact.
      faceSet: function (url) { return !!relayKeys.faceOf(ROOT_DIR, url); },
      // 😏 opens the face (goal/G47.4, box v33: faceable "does what own did").
      faceOwned: function (url) { const row = relayKeys.byUrl(ROOT_DIR, url); return !!(row && row.faceable); },
      jobs: jobs,
      events: events,
      log: function (line) { console.log(line); },
    });

    // ── A KNOWN SENDER CALLS THIS NODE ────────
    //
    // appPair/G1.3, in one shape since goal/G49.45: a post of kind 'call', { call, args }, gated by the sender's grants
    // (spirit/peer/door/script.js says the rest). Only the front door's 'known' counts.
    arrivals.witness(peerDoor.createCallDoor({
      // The gate shapes api itself, from the node's flat table, the whole of what this node serves (goal/G49.41, Q9).
      // A call goes to the node's door; the two asks are the peer door's own, from disc and the apps served now (goal/G49.45).
      servers: { ask: function (env, who) { return nodeDoor.ask(env, who); }, apps: function () { return nodeDoor.apps(); }, handles: function (n) { return nodeDoor.handles(n); } },
      // `how` carries a background answer's mark to the queue (fileTransfer goal/G1.3).
      post: function (relayUrl, toKey, text, how) { return peerRouter.post(relayUrl, toKey, text, how); },
      encode: wire.encode,
      isKnown: function (key) { return frontDoorOf(key) === 'known'; },
      // THE GATE'S GRANTS (apiAuth/G1.2, G1.3): a member's paths from node.db, read through apiAuth.js;
      // a store that cannot be read throws, and the gate fails closed.
      auth: ownersAuth(grantAuth.createApiAuth({ rootDir: ROOT_DIR })),
      log: function (line) { console.log(line); },
    }));

  }

  // THE STREAMS ARE THE DOOR'S (goal/G19.14): peerRouter builds and holds
  // them; this file hands over what only the node knows and asks the door.
  peerRouter.holdStreams({
    // The node filters what the relay broadcasts (cycle 3): only its own
    // contacts are kept on its presence picture.
    knows: function (key) { return !!contactBook.byPublicKey(ROOT_DIR, key); },
    // AND WHAT THE FILTER ABOVE USED TO DESTROY (cycle R27). The module's
    // cache, not this hub instance's — one node, one answer to "where have
    // I lately been told somebody lives", the same reason onRoute below
    // takes it from the module.
    // RANK HOST, and presence with it. A relay saying a key is present is
    // that relay speaking about ITS OWN MEMBER — the highest standing
    // there is, for the name and for the route both (cycle R29).
    noteSeen: function (key, what) {
      // A PROOF, PERSISTED AS IT WAS SENT (goal/G2.9). Andy: "my OCD likes the idea of the same-data being
      // persisted that is sent to the browser. and it's precisely : timestamped presence by ID". presenceNode
      // hands {present, at: <ms>} for an ID it draws; the shadow row takes that word and that moment, and
      // nothing else on the row moves.
      if (what && typeof what.at === 'number') {
        contactHub.shadow(ROOT_DIR).note(key, { present: what.present === true, seen: what.at });
        return;
      }
      // Its label and presence; where it is (at, url) is no route kept (goal/G47.1).
      contactHub.shadow(ROOT_DIR).note(key, Object.assign({
        rank: seenPeers.HOST,
      }, what || {}));
    },
    // A relay stream opened or closed: what is known of that relay has changed.
    onEdge: function (url) {
      relayChanged(url);
    },
    rootDir: ROOT_DIR,
    jobs: jobs,
    // Straight onto the page's stream. presenceNode receives it, this
    // hands it to whoever has a panel open.
    //
    // ── AND A CLAIM ON MY OWN RELAY MAKES A CONTACT ─────────────────
    //
    //   Andy: "when someone binds to a peer i own, it's because i want
    //   them in my network, so i want a contact auto-generated."
    //
    // Somebody claiming a seat is news the relay already pushes to its
    // owner (relay.js, ownerEvent('claim')). It is done in onOwnerEvent,
    // below: hub.adoptClaim acquires that one key, on the event itself; no
    // roster sweep runs at boot any more.
    //
    // Nothing waits on it and a failure is silent.
    onRelayEvent: function (ev) {
      relayEvents.note(ev);
      if (ev && ev.kind === 'status') relayChanged(ev.relay);
      // A `kind: 'claim'` branch stood here and never fired: claims arrive
      // as `owner-event` (onOwnerEvent, below), not `relay-event`, since
      // R2 split the two. Adoption lives there now.
    },
    // This node's face (goal/G30.13): the relay's face, face-open and face-close events, answered by faceHome.
    onFace: function (url, data) { if (faceHome) faceHome.request(url, data); },
    onFaceOpen: function (url, data) { if (faceHome) faceHome.open(url, data && data.key); },
    onFaceClose: function (url) { if (faceHome) faceHome.close(url); },
    // A RELAY'S MEMBER ANNOUNCEMENT: ITS LABEL AND PRESENCE, NO ROUTE (goal/G47.1, box v69: "The relay sends no route
    // event after an exchange. Its announcement of a member stays for what the node still uses of it, the member's
    // label and presence, and the node writes no route from it"). Not logged: nobody addressed it to this node.
    // A RELAY MAY IMPROVE WHAT THIS NODE KNOWS ABOUT ITS OWN CONTACTS AND MAY NEVER ADD TO THEM: the label below
    // still keeps that rule. This replaces the ruling "the node must implicitly learn routes at EVERY opportunity".
    onRoute: function (url, body) {
      if (!body || !body.key) return;
      try {
        contactHub.shadow(ROOT_DIR).note(body.key, {
          label: body.label || '',
          rank: seenPeers.PROVED,
          // THE WHOLE ROW (R28): a relay announcing a claim or a rename says whether the member is connected right
          // now, and only says so when it is. Silence leaves what the node knew alone.
          present: body.present === true ? true : undefined,
        });
      } catch (e) { /* a cache that will not take a row is not a reason to stop listening */ }

      // AND THE LABEL, ON A ROW THAT ALREADY EXISTS.
      //
      //   Andy: "the (updated) public labels must be part of it."
      //
      // THEIR PUBLIC NAME went into the one table with the note above (goal/G40.11: the book is rows of it), so a
      // relay improving it is that note; the owner's myLabel is untouched.
    },

    onOwnerEvent: function (ev) {
      // A RELAY RENAMED: its card says so, read again, and the row follows (goal/G41.32).
      if (ev && ev.kind === 'relay-renamed' && ev.relay && peerRouter) Promise.resolve(peerRouter.relayKey(ev.relay)).catch(function () { /* the next card says it */ });
      // NOT WRITTEN DOWN (goal/G47.1, Q16; Andy, of the owner-event rows in the traffic log: "ALL OF THEM. KILL THEM.
      // NOBODY READ THAT SHIT, THEY SHOULD NOT EXIST."; "OTHERS CAN WRITE APPS TO SUBSCRIBE TO THAT STREAM AND DUMP THE SHIT
      // INTO THEIR OWN FILE"): the event goes on the stream below and is kept nowhere.

      // A new member of a relay this node owns becomes a contact, on the
      // event itself (hub.adoptClaim — it replaced a roster sweep that read
      // a list no relay may return, 2026-09-19).
      try { hub.adoptClaim(ev); } catch (e) { /* a contact list is not a reason to drop an event */ }
      // A face hears it, and the monitor (onRelayEvent), from relayEvents below (goal/G41.33): every face is a starred one
      // since goal/G43.18.
      return relayEvents.note(ev);
    },
    // WHO EACH RELAY IS, pinned as its stream opens. relayKey asks the
    // relay's card, accepts a key never seen before, and refuses one that
    // changed — so by the time any enrolment can be posted down that
    // stream, hub.frontDoor already knows whether to admit the relay as a
    // party.
    //
    // Pinning used to happen lazily inside answerRelay, on the first
    // enrolment, and deadlocked: the door refused the offer because
    // nothing was pinned, so the pinner never ran.
    pinRelay: answerer.relayKey,
  });
  // Which relays hold a seat for this node is asked of each relay's card,
  // through this router (goal/G22.6: GET /spirit/relay/key is closed).
  peerRouter.startStreams(contactHub.relayKeyAsk(peerRouter)).catch(() => {});

  // ── THE CLAIMS, WHERE WHAT THEY NEED IS ────────────────────────────
  //
  //   Andy: "registration after boot. it avoids dependency messes."
  //
  // Everything a verb needs is built above this line — peerRouter,
  // presence, the pinned relay key — so a module can close over what it
  // uses instead of being handed deps at every call, and nothing has to
  // be declared before the thing it depends on exists. That is the
  // failure this file already carries a comment about: a const inside
  // this block, read from a request handler that runs long afterwards.
  //
  // ONE LINE PER MODULE, not one per verb. A verb added later touches
  // the file that answers it and nothing here.
  //
  // Inside the personal-node branch on purpose: a relay claims nothing,
  // because a relay does not serve this door.
  // THE SHAPES ARE WRITTEN BY HAND FROM EACH HANDLER (goal/G10.5, point 4 of the box): a prototype cannot say which keys are
  // optional, so a verb's file in spirit/<namespace>/ carries that in words. Each branch's handlers are its own since goal/G49.25,
  // in spirit/<branch>/server/script.js; what this node hands them is branchNode, below.

  // THE PROXY VERBS WENT WITH goal/G29.20 (proxy.search, get, allow, remove, close, open): the owner's list they kept
  // is gone. proxyVerb stays: it is the plain body-in, answer-out wrapper every group below uses.
  // A RELAY ROW'S VERB, NAMED BY ITS KEY (goal/G49.11): the body as hub.js's relay work reads it, the url the row holds in
  // place of the key. A key naming no relay row is refused here, 404, so no work falls back to a url of its own (join's
  // relay asked last).
  function relayBody(b) {
    const out = Object.assign({}, b || {});
    const row = relayKeys.byKey(ROOT_DIR, out.key || '');
    delete out.key;
    out.url = row ? row.url : '';
    return out;
  }
  function onRelayRow(work) {
    return proxyVerb(function (b) {
      const body = relayBody(b);
      if (!body.url) return { ok: false, status: 404, error: 'no relay on this node under that key' };
      return work(body);
    });
  }
  function proxyVerb(work) {
    return function (rq, rs) {
      readJsonBody(rq).then((body) => {
        // Work may answer now or later (relay.get reads what peerPost holds; a join waits for its relay).
        return Promise.resolve(work(body || {})).then(function (out) {
          rs.writeHead(out.status || (out.ok ? 200 : 400), { 'Content-Type': 'application/json; charset=utf-8' });
          // The work's own answer, without its status, which is the HTTP one.
          const answer = {};
          Object.keys(out).forEach(function (k) { if (k !== 'status') answer[k] = out[k]; });
          rs.end(JSON.stringify(out.ok ? answer : { error: out.error, code: out.code, bytes: out.bytes }));
        }, function (err) {
          // A probe that failed outright is the far side's, not a bad body.
          rs.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
          rs.end(JSON.stringify({ error: String((err && err.message) || err) }));
        });
      }, (e) => bodyRefused(rq, rs, e));
    };
  }
  const LIST = { ok: true, items: [{ key: '', label: '' }], more: false };
  // job.list is gone: a list is a search (puppets/G2, nodeSearches.js).
  // proxyVerb is the plain body-in, answer-out wrapper, whatever the group.
  const nodeSearches = searches.createNodeSearches({ jobs: jobs, rootDir: ROOT_DIR, mimeTypes: spirit.MIME_TYPES });
  // auth (apiAuth/G1.4, its own branch since goal/G30.6): the owner's allow-table, loopback only. An answer is the verb's object as is; a refusal is the catalogue's, by name.
  const apiAuth = grantAuth.createApiAuth({
    rootDir: ROOT_DIR,
    tree: function () { return Promise.resolve(nodeDoor ? servedTree() : {}); },
  });
  // THE BUNDLES ON THE STREAM (goal/G41.14; Andy: "EVERY FUCKING element MUST FUCKING LISTING to anything that changes
  // their data set. and the SHELL's spirit fucking object is supposed to hold ALL cached data, and propagate updates to
  // the fucking elements"): the permanent job 'bundles', published with each changed row of the bundle and branch tables
  // ({ table, row }, and { table, row: { id }, gone: true } for one deleted), as the shadow job publishes each contact
  // row. The bundle and branch list elements take them into the spirit object's data themselves.
  // THE GRANTS ON THE SAME JOB (Andy: "SO THE MOTHERFUCKING GRANS TABLE DOES NOT BUPLISH EITHER????", "FIX THAT FUCKING
  // SHIT NOW"): each grant row given or revoked, { table: 'grant', row }, gone when revoked; the job carries the auth
  // tables' rows, the table names which.
  try {
    // EACH AUTH TABLE'S ROWS ARE NEWS OF ITS OWN BRANCH (goal/G49.21, box v24: the grant, bundle and branch tables each "a new
    // branch"): a change of the grant table on the job spirit.grant, of the bundle table on spirit.bundle, of the entry table on
    // spirit.bundle.entry (goal/G49.39), { table, row, gone }, as each branch's client reads it.
    const TABLE_JOBS = { grant: 'spirit.grant', bundle: 'spirit.bundle', entry: 'spirit.bundle.entry' };
    Object.keys(TABLE_JOBS).forEach(function (t) { jobs.ownJob(TABLE_JOBS[t]); });
    apiAuth.onChange(function (change) {
      // EVERY FIELD, EVERY TIME: a job's update merges into what the job holds (jobs.updateJob), so a field left out
      // keeps its last value. Found on cw's face: after one revoke, gone stayed true, and every later grant was taken out.
      const c = change || {};
      const job = TABLE_JOBS[String(c.table || '')];
      if (!job) return;
      const data = { table: String(c.table), row: c.row || {}, gone: c.gone === true };
      try { jobs.ownNews(job, 'row', data); } catch (e) { /* the next change publishes again */ }
    });
    // A CONTACT FORGOTTEN TAKES ITS GRANTS (goal/G47.4, Q3): each the hub revoked is news here as a revoke is.
    hub.grantsRevoked.subscribe(function (g) {
      try { jobs.ownNews('spirit.grant', 'row', { table: 'grant', row: { key: String(g.key), path: String(g.path) }, gone: true }); } catch (e) { /* the next change publishes again */ }
    });
  } catch (e) { /* no job, no stream: the lists still search */ }
  function authVerb(work) {
    return function (rq, rs) {
      const send = function (status, body) {
        rs.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
        rs.end(JSON.stringify(body));
      };
      // A REFUSAL SAYS WHY (goal/G10.10; Andy, 2026-10-12: "all refusals everywhere should say why."): the reason in
      // extra.why beside the code's own words.
      const refusal = function (code, why) {
        const e = spiritErrors.byCode(code);
        const body = { ok: false, code: code, error: e ? e.text : code };
        if (why) body.extra = { why: String(why) };
        send((e && e.status) || 400, body);
      };
      readJsonBody(rq).then(function (body) {
        return Promise.resolve().then(function () { return work(body && typeof body === 'object' ? body : {}); });
      }, function () { return { refusal: 'bad-request', why: 'the body is not JSON' }; }).then(function (out) {
        if (out && out.refusal) refusal(out.refusal, out.why);
        else send(200, out);
      }, function () { refusal('store-unavailable'); });
    };
  }
  const JOB = { id: '', kind: '', type: '', status: '' };
  // A NEW-SHAPE BRANCH'S CALLS, CHECKED BY ITS OWN SCRIPT (goal/G49.15, box v23: "the node must use this same script as
  // require to validate incoming requests."): checkedByBranch(name, branch)(verb, handler) checks a call's arguments with
  // spirit.checkArgs against branch.verbs[verb] before the handler runs, and refuses 400 with the check's code. spirit.fs's
  // and spirit.job's alike.
  // A WHOLE MOUNT'S VERBS CHECKED SO (goal/G49.22): each verb's request is its branch script's, and its handler runs behind the check.
  // ITS REPLY TOO, BY THE SAME CHECK (goal/G49.42): common.checkedHandler, the relay's as well.
  function checkedVerbs(name, branch, verbs) {
    Object.keys(verbs).forEach(function (v) {
      verbs[v] = Object.assign({}, verbs[v], { request: (branch.verbs && branch.verbs[v]) || {}, reply: (branch.replies || {})[v], handler: common.checkedHandler(name + '.' + v, branch, v, verbs[v].handler) });
    });
    return verbs;
  }
  // THE EVENTS BRANCH (goal/G40.6): the node's one dispatcher, owner only like fs. subscribe is a stream (its handler
  // keeps the response open); publish is a process's state or object on its own job, where job.update stood.
  // Since goal/G49.23 (box v22 Part 2) these two are the spirit branch's, mounted with the node's verbs below.
  const SPIRIT_STREAM_VERBS = {
    'subscribe': { handler: events.handleSubscribe },
    'publish': { handler: events.handlePublish },
  };

  // THE app BRANCH'S TABLE (goal/G43.2), the plugins in its folder (spirit/app/manager/script.js), handed to the spirit.app branch's
  // node work (spirit/app/server/script.js). The config branch, empty since goal/G30.20, is mounted as every trunk branch is.
  const appBranch = appManager.createApp({ rootDir: ROOT_DIR, jobs: jobs });

  // THE `device` NAMESPACE STOOD HERE and was removed by goal/G16.2 with
  // the device enrolment (Andy: "device WILL be KILLED. that's a decision.").

  // ── node (2026-09-16) ──────────────────────────────────────────────
  //
  //   Andy: "i want an intrinsic app info, in which, for now the user can
  //   maintain both fields in this file, more to come."
  //
  // THIS BOX ITSELF. Not what it says to a relay (`relay.*`), not what it
  // says to a person (`peer.*`), not the book it keeps about others
  // (`contact.*`) — the two fields it answers about ITSELF, which is a
  // subject none of those namespaces was about.
  //
  // LOCAL, all three: identity.json on this disk. The description travels
  // to strangers, but only ever as the ANSWER to a question somebody else
  // asked (nodeCard.js), and never because it was edited here. So the box
  // being offline cannot fail any of these, which is what `wire: false`
  // promises a caller.
  //
  // "More to come" is Andy's, and is why this is a namespace.
  // THE SPIRIT BRANCH (goal/G49.23, box v22 Part 2: "the node and event branches verbs move into the spirit branch"; "on the wire
  // they are spirit.card, ... spirit.publish, spirit.subscribe; node.* and event.* are gone"): mounted under its path's name,
  // spirit, its folder spirit/ where its <verb>.json stand, each verb's request and reply in its <verb>.json (goal/G49.42), read by
  // spirit/script.js (spirit.verbs, spirit.verbReplies), and every call checked against them before its handler, which does what it did before.
  // THE TRUNK'S OWN NODE WORK IS THIS SERVER'S (goal/G49.25; Andy: "spirit is always loaded"): spirit's server folder is
  // spirit/server/, so its verbs stay here, handed to serveCommon, which mounts them first, before the scan.
  // WHAT THE OWNER MAY REACH (goal/G49.45, box v11, points 1, 2 and 2b): spirit.branch and spirit.verb on his own door, answered as
  // a peer's are, by the peer door's answer() from disc and the apps served now; for him the only check is active.
  function reachVerb(verb) {
    return function (rq, rs) {
      readJsonBody(rq).then(function (body) {
        return peerDoor.answer(nodeDoor, { call: 'spirit.' + verb, args: body || {} }, { owner: true });
      }).then(function (a) {
        rs.writeHead(a.status, { 'Content-Type': 'application/json; charset=utf-8' });
        rs.end(JSON.stringify(a.body));
      }, function (e) { bodyRefused(rq, rs, e); });
    };
  }
  const rootVerbs = Object.assign(SPIRIT_STREAM_VERBS, {
    'branch': { handler: reachVerb('branch') },
    'verb': { handler: reachVerb('verb') },
    'card': { handler: function (rq, rs) { hub.handleNodeCard(rq, rs); } },
    // THE NODE'S OWN DEBUG (desk/G2.5), shaped like relay.debug: {debug: {}} reads,
    // {debug: {on}} sets; both answer the state that resulted. "node.debug: yes."
    // RAM only, off at every start.
    'debug': { handler: proxyVerb(function (b) {
      const d = b && b.debug;
      return { ok: true, debug: spirit.debugLog(d && typeof d.on === 'boolean' ? d.on : undefined) };
    }) },
    'setName': { handler: function (rq, rs) { hub.handleNodeName(rq, rs, readJsonBody); } },
    'setDescription': { handler: function (rq, rs) {
      hub.handleNodeDescription(rq, rs, readJsonBody);
    } },
    // ROTATE THIS NODE'S CIPHER KEY (cycle-10/R13): nodeCard.rotate says
    // what changes and why there is no grace period. Then the new card goes
    // to every relay at once; the answer says when and to how many. No row is
    // written about it (goal/G47.1, Q16: the owner rows went, "NOBODY READ THAT
    // SHIT"). Reached from Info's rotate-key dialog, behind the shell's
    // two-press button.
    'rotateCipher': { handler: function (rq, rs) {
      readJsonBody(rq).then(function () {
        const said = nodeCard.rotate(ROOT_DIR);
        let relays = 0;
        if (said.ok) {
          try { relays = peerRouter ? peerRouter.handOverCardEverywhere() : 0; } catch (e) { relays = 0; }
        }
        rs.writeHead(said.ok ? 200 : said.status, { 'Content-Type': 'application/json; charset=utf-8' });
        rs.end(JSON.stringify(Object.assign({ relays: relays }, said)));
      }).catch(function (e) { bodyRefused(rq, rs, e, true); });
    } },
  });

  // ── WHAT THIS NODE HANDS EVERY BRANCH'S NODE WORK (goal/G49.25, Q5) ──
  //
  // Each trunk branch's handlers stand in its own spirit/<branch>/server/script.js since this item (Andy: "WHY WOULD THE
  // MOTHERFUCKING SERVER LOAD MOTHERFUCKING BRANCHES EXPLICITLY????"), and serveCommon finds them in the fs cache. What they work
  // with is built above, so it is handed over here: the router is made once the node is up, so
  // it is a function asked at every call, as the handlers asked them when they stood here.
  const branchNode = {
    rootDir: ROOT_DIR,
    port: port,
    jobs: jobs,
    hub: hub,
    apiAuth: apiAuth,
    appBranch: appBranch,
    nodeSearches: nodeSearches,
    router: function () { return peerRouter; },
    readJsonBody: readJsonBody,
    bodyRefused: bodyRefused,
    proxyVerb: proxyVerb,
    authVerb: authVerb,
    relayBody: relayBody,
    onRelayRow: onRelayRow,
    LIST: LIST,
    JOB: JOB,
  };
  // ON A RELAY, WHAT THE RELAY BRANCH'S NODE WORK READS BESIDE (goal/G49.37): the processor's relay and the helpers its door
  // answers with (relayPart's branchNode).
  if (relayAt) Object.keys(relayAt.branchNode).forEach(function (k) { if (!(k in branchNode)) branchNode[k] = relayAt.branchNode[k]; });
  // THE RELAY BRANCH IS MOUNTED AS ANY BRANCH, and once more where the relay's door from outside finds it (goal/G49.37, box v10:
  // "spirit.relay is mounted on top as one branch"); its arguments are checked by the relay's own rule, which never reads an upload.
  const RELAY_BRANCH = 'spirit.relay';
  const mountBranch = function (name, dir, verbs) {
    loopbackVerbs.mount(name, dir, verbs);
    if (relayAt && name === RELAY_BRANCH) relayAt.mount(name, verbs);
  };
  // A RELAY IS NEVER A FACE CLIENT (goal/G49.43, the box's point 17; Andy: "a relay should never be a face-client"): on a relay the
  // contact branch's face application is refused here, where the node mounts its branches, so no script of spirit.contact asks
  // which it runs on (point 7: "no verb asks whether it runs on a relay").
  const RELAY_REFUSES = { 'spirit.contact': ['face'] };
  const asRelay = function (name, verbs) {
    if (!relayAt || !RELAY_REFUSES[name]) return verbs;
    RELAY_REFUSES[name].forEach(function (v) {
      if (!verbs[v]) return;
      verbs[v] = Object.assign({}, verbs[v], { handler: function (req, res) {
        res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, code: 'relay-no-face', error: 'a relay applies for no face name' }));
      } });
    });
    return verbs;
  };
  const checkBranch = function (name, branch, verbs) {
    return relayAt && name === RELAY_BRANCH ? relayAt.check(name, branch, verbs) : checkedVerbs(name, branch, asRelay(name, verbs));
  };
  // THE BRANCHES LOAD THEMSELVES (goal/G49.25, box v10: "serveCommon will load the spirit.fs branch explicitly, then load all trunk
  // branches, using the fs-cache"; "the existing logic is used to identify both old and new branches and apps"): the trunk's own
  // verbs first (Andy: "spirit is always loaded"), then every spirit/<name> the fs cache marks, old shape or new, each mounted by
  // its name and, when new, checked by its own script; the door below looks every call up in what was mounted.
  common.loadBranches({ rootDir: ROOT_DIR, node: branchNode, mount: mountBranch, check: checkBranch, root: rootVerbs });
}

// ── A RELAY THAT KNOWS IT IS GOING SAYS SO ───────────────────────────
//
// THERE WAS NO SHUTDOWN HANDLER AT ALL. systemd sends SIGTERM, node's
// default terminates the process, and the *kernel* closes the sockets. It
// works — clients see the stream end and come back — but nothing about it
// was this relay's decision, and it had no moment in which to say
// anything.
//
// It has one now, and spends it on `retry:`, which is SSE's own field for
// when to come back. So a hundred members do not all reconnect one second
// later into a box that is still booting, get refused, and back off
// further than they needed to. `bash/update` restarts a relay every time
// it takes a tag: this is a routine Tuesday, not an outage.
//
// THREE SECONDS is a guess at a node boot, and a cheap one to be wrong
// about: too low and a member is refused once and retries on its own
// backoff, which is where it would have been anyway.
//
// BOTH MODES, FROM THE SAME CODE.
//
//   Andy: "node and relay must have these safeguards, from the same code?"
//
// A first draft registered this for a relay only, on the reasoning that a
// node has no members to tell. Wrong twice over: a node serves
// its event stream to its own browser and can pace THAT reconnect the same way.
// (The second reason, a relay holding outbound streams to partners, went
// with partnering, goal/G22.6.)
//
// The two books differ — a registry keyed by identity, a Set of page
// responses — and what gets said to them does not, which is why
// sayGoingAway takes sinks rather than being a method on either.

{
  let leaving = false;
  const goodbye = function (signal) {
    if (leaving) return;
    leaving = true;
    let told = 0;
    // The browser's EventSource honours `retry:` natively, so telling the
    // page costs no client code at all.
    try { told += streamSink.sayGoingAway(Array.from(pageStreams), 3000); }
    catch (e) { /* no page open */ }
    // THE RELAY HALF OF THIS GOODBYE, on a relay (goal/G49.37): its members' streams told the same three seconds, its store closed.
    if (relayAt) told += relayAt.goodbye();
    console.log(`${signal} — told ${told} stream(s) to come back in 3s`);
    // The sockets are closed by sayGoingAway, so what is left is this
    // process. Exit rather than waiting for the default handler, which
    // would race the writes just made.
    try { server.close(); } catch (e) { /* not listening */ }
    process.exit(0);
  };
  leaveNode = goodbye;
  process.on('SIGTERM', function () { goodbye('SIGTERM'); });
  process.on('SIGINT', function () { goodbye('SIGINT'); });
}

// THE JOIN AT START (goal/G30.2): node spirit/server/script.js --email <address>. An unseated node asks its kept relay to join;
// what came of it is printed first, then the listening line (the box: "and then the line it listens on").
const startEmail = common.emailFromArgs(process.argv.slice(2));
// A request Node cannot parse is answered 400, never a reset (goal/G41.30, serveCommon.answerClientErrors).
common.answerClientErrors(server);
// NO REQUEST TIMEOUT ON A RELAY (goal/G30.10; Andy: "lift the 5 minute limit."): faceStream's live upload stays open as long as
// the face does; the limit on headers stays, and every other body is still bounded by refuseTooBig.
if (relayAt) server.requestTimeout = 0;
server.listen(port, BIND_HOST, () => {
  // A RELAY JOINS NOTHING AT START (goal/G49.37): it is the relay.
  if (relayAt) { relayAt.listening(BIND_HOST); return; }
  hub.joinAtStart(startEmail, { router: peerRouter, port: Number(port) || spirit.DEFAULT_SPIRIT_PORT, probe: contactHub.relayKeyAsk(peerRouter) })
    .catch(function (e) { return { lines: ['The join at start broke: ' + ((e && e.message) || e) + '. Join from Contacts instead.'] }; })
    .then(function (r) {
      (r.lines || []).forEach(function (line) { console.log(line); });
      console.log(`node is listening on 127.0.0.1:${port}`);
    });
});
}

// ══ THE RELAY (the public relay's server, until goal/G49.25 its own file, spirit.server.relay) ═════════════════════════════════
// ── THE PUBLIC RELAY'S OWN STARTUP MODULE ────────────────────────────
//
// Cycle 0 (design/principles/NODE-AND-RELAY.md, decided by Andy
// 2026-09-19): a node and a relay are two different things, and the first
// step of separating them is two startup modules. Until then one
// spirit/server/script.js booted either, and a --relay process loaded the node's half
// and left it sitting in memory — hub, the traffic log, the jobs module
// with a spirit.fs job scanning the whole root for a Files app a relay never
// serves. A relay's RAM is the most expensive thing it has (standing rule,
// same document), so it no longer loads any of that.
//
// `node spirit/server/script.js --relay` starts it (the systemd unit starts it that way).
// (The Procfile and install-public-relay.js used to as well; both went in
// cycle 3 — a relay needs a persistent disc and SSH.)
//
// What a relay IS stays in relay.js. This file is only the HTTP in front
// of it: the one door and the members' stream, and the goodbye.
//
// THE RELAY IS GLUED ONTO THE NODE (goal/G49.37, box v10; Andy: "GLUE THE RELAY ONTO THE NODE, NOT THE OTHER WAY AROUND", "THE
// RELAY IS A FUCKING NODE, WITH ONE BRANCH THAT'S ONLY ACTIVATED FOR spirit.IS_RELAY"): --relay runs startNode, the node's whole
// boot, and startNode mounts this part on top of it. It is no server of its own: what it answers from outside is handle(req, res),
// which the node's server calls for every request that is not its own loopback owner's; its verbs are the spirit.relay branch,
// mounted with the node's other branches.
//   relayPart(port, hooks) -> { relay, branchNode, check(name, branch, verbs), mount(name, verbs), handle(req, res),
//                               goodbye(), listening(host) }
//   hooks: { leave(why) } the node's goodbye, run when the owner asks a restart; { request(body) } a post addressed to the
//          relay that names no relay verb, handed to the node, which answers it as any node answers a member's post.
function relayPart(port, hooks) {
// startNode calls this part on a relay only; its modules are required above, on a relay only.
if (!spirit.IS_RELAY) throw new Error('the relay part runs on a relay only');
// The build stamp for GET /api/version stood here; that route is closed
// (goal/G22.6), and a relay's VERSION reaches its owner in relay-status;
// the product reads no build stamp (goal/G49.13).
const common = module.exports;
const readJsonBody = common.readJsonBody;
const nodeRefusal = common.nodeRefusal;

// How long a stream refused for being FULL is told to wait. The allowance
// is fixed at boot now (cycle 8), so it frees only when somebody leaves:
// half a minute is a guess at that, not a Governor's tick any more.
const FULL_RETRY_S = 30;

// The peerPost a relay posted to its partners from (partnerRouter) STOOD
// HERE. A relay posts to nobody since partnering went (Andy's decision,
// goal/G22.6).

const ROOT_DIR = fileSystem.ROOT_DIR;

// ── ONE EXIT CODE FOR EVERY REFUSAL TO START (cycle 3, Part B) ───────
//
// 78 is EX_CONFIG (sysexits.h): "something was found in an unconfigured or
// misconfigured state". Every refusal below — node:sqlite missing, a store
// that cannot be opened, a config.json the box cannot honour, members with
// no owner — is a state a restart cannot fix. bash/systemd/
// spirit-relay.service names this code in RestartPreventExitStatus, so
// systemd stops retrying it every three seconds, and bash/restart and
// bash/update print the refusal from the journal (Andy: "forcing the owner
// to ssh and investigate").
const STARTUP_REFUSED = 78;

function refuseToStart(why) {
  console.error('Refusing to start: ' + why);
  process.exit(STARTUP_REFUSED);
}

// ── THE RELAY'S MEMBERS ARE ROWS OF THE ONE CONTACT TABLE, ON DISC (cycle 3; goal/G49.43) ──
//
// Members and invites live in node.db, the contact table's member rows and the invites table (goal/G49.43, the box's points 1 to
// 4: the relay keeps no store of its own), through node:sqlite, and RAM is its client. A Node too old to load the driver (floor 22.13) cannot be a
// relay, and says so now rather than on the first claim. Opened here, not on the first request, so a store that cannot be
// opened stops the start instead of the first member who knocks.
// No compacting at start any more: node.db gives freed pages back as it goes (auto_vacuum incremental).
const rollStore = nodeStore;
if (!rollStore.available()) {
  refuseToStart('node:sqlite is not available in Node ' +
    process.version + ' — a relay needs 22.13 or later (spirit/nodeStore/script.js)');
}
try { rollStore.open(fileSystem.ROOT_DIR); }
catch (e) {
  refuseToStart(e.message);
}

// ── MEMBERS BUT NO OWNER: REFUSE, AND LET SSH DECIDE (cycle 3, B4) ───
//
// Decided (Andy): a relay whose store holds members but whose owner.json
// names no owner refuses to start — "forcing the owner to ssh and
// investigate". Since goal/G16.8 no claim can take an unowned box, but a
// relay with people on it and nobody answering for them is still broken,
// not new, so it does not start. No members and no owner is a relay that
// was never installed: bash/install-units writes owner.json first.
if (!relayAuth.loadOwner(ROOT_DIR) &&
    rollStore.open(ROOT_DIR).members.count() > 0) {
  refuseToStart('this relay holds ' + rollStore.open(ROOT_DIR).members.count() +
    ' member(s) but spirit/state/owner.json names no owner. Restore owner.json over SSH ' +
    '({ "owner": "<key>" }); the wire cannot prove ownership.');
}

// ── THE OWNER'S BOUND, READ AT BOOT (cycle 1) ────────────────────────
//
// spirit/state/config.json, beside owner.json. Bounded by the box: a
// ceiling larger than this machine can GIVE refuses to start rather than
// being honoured (relayConfig.js, relayLimits.js). Read here once, at
// boot; while the relay runs only the owner's config verb (relay.js
// reconfigure) reads and writes it, a raised figure applying at once
// (goal/G30.15).
//
// ── AND WRITTEN, THE FIRST TIME, SO NOTHING IS IMPLICIT (cycle 9) ────
//
//   Andy, 2026-09-22: "on first start, relay may initialize config.json
//   with a default, or the command-line provides args so the first start
//   already confines the relay to those sizes."
//
// A relay used to fall back to a 256 MB constant and write nothing, so
// the figures it was running on existed nowhere an owner could read. Now
// the first start writes what it measured — half of the box, clamped to
// what the box can give — or what `--ram` / `--disc` asked for. After
// that the file is the record, and `source: 'default'` stops being a
// state that hides.
//
// THE SAME ARITHMETIC THE INSTALLER USES (relayLimits.js), so
// bash/install-units and a bare first start cannot propose different
// figures for the same machine.
const MEASURED = relayLimits.measure(ROOT_DIR);
const CONFIG = (function () {
  const file = path.join(ROOT_DIR, 'spirit', 'state', 'config.json');
  let text = null;
  try { text = fs.readFileSync(file, 'utf8'); }
  catch (e) { text = null; }

  // Args are only read when there is no file: they configure a relay's
  // first start, they do not override an owner's written choice. A figure
  // on the command line of an already-configured relay would be a limit
  // that changes on a restart nobody remembers typing.
  let fromArgs = false;
  if (text == null) {
    const ramAsked = argMB('--ram');
    const discAsked = argMB('--disc');
    if (ramAsked !== null || discAsked !== null) {
      const proposed = relayLimits.defaults(MEASURED);
      text = relayConfig.fileText({
        ramLimitMB: ramAsked === null ? proposed.ramLimitMB : ramAsked,
        discLimitMB: discAsked === null ? proposed.discLimitMB : discAsked,
      });
      fromArgs = true;
    }
  }

  // AT BOOT the ceiling clamps rather than refuses (relayConfig.js): a
  // figure that stopped fitting because the box filled up is not a reason
  // to keep a relay down. Nonsense in the file still refuses — that is a
  // state a restart cannot fix.
  const read = relayConfig.parse(text, MEASURED, { atBoot: true });
  if (!read.ok) refuseToStart(read.error);

  // `--ram` / `--disc` CONFIGURE A FIRST START; they do not haunt it.
  //
  // Found by wsl-claude on Linux, 2026-09-22: figures given as arguments
  // were honoured for that run and never written, so the next start —
  // from systemd, from a script, from anywhere without the flags —
  // silently went back to the measured defaults. A limit that evaporates
  // when somebody restarts the box is not a limit. They are written like
  // any other first start, and the source says where they came from
  // rather than claiming a file that did not exist.
  if (fromArgs) read.config.source = 'argument';

  if (text == null || fromArgs || read.config.source === 'default') {
    // Written before the relay serves anything, so a box that dies in its
    // first minute still says what it had decided. A failure here is not
    // fatal: a relay that cannot write its own config can still run on
    // what it measured, and the owner has a bigger problem to find.
    try {
      fs.mkdirSync(path.join(ROOT_DIR, 'spirit', 'state'), { recursive: true });
      // What was ASKED for, never a boot-time clamp: a busy afternoon
      // must not shrink a relay's configuration permanently.
      fs.writeFileSync(file, relayConfig.fileText(relayConfig.asked(read.config)));
      console.log('    wrote spirit/state/config.json (' + (fromArgs ? 'from --ram/--disc' : 'measured') + ': ' +
        read.config.ramLimitMB + ' MB RAM, ' + read.config.discLimitMB + ' MB disc)');
    } catch (e) {
      console.error('    could not write spirit/state/config.json: ' + e.message);
    }
  } else if (text !== null && read.config.source === 'file') {
    try {
      const had = JSON.parse(text);
      if (had && had.discLimitMB === undefined) {
        fs.writeFileSync(file, relayConfig.fileText(relayConfig.asked(read.config)));
        console.log('    added discLimitMB ' + read.config.discLimitMB + ' MB to spirit/state/config.json');
      }
    } catch (e) { /* an unreadable file already refused above */ }
  }
  return read.config;
}());

// `--ram 256`, `--disc 64`. Megabytes, positive, integers; anything else
// is refused rather than rounded, because a typed limit that silently
// becomes something else is worse than no limit at all.
function argMB(flag) {
  const args = process.argv.slice(2);
  const i = args.indexOf(flag);
  if (i === -1) return null;
  const raw = args[i + 1];
  const mb = Number(raw);
  if (!isFinite(mb) || mb <= 0 || Math.floor(mb) !== mb) {
    refuseToStart(flag + ' wants a positive whole number of megabytes, got ' + JSON.stringify(raw));
  }
  return mb;
}

// HOW THIS RELAY ASKED A PARTNER (`askPartner`, over its own peerPost)
// STOOD HERE; partnering as a permission is gone (Andy's decision,
// goal/G22.6), and a relay makes no outbound request at all.
// THE RELAY SENDS MAIL THROUGH A DRIVER (goal/G30.2): the join link goes to the user's email. Only when the owner has
// placed spirit/state/mail.json naming its driver (sendMail.js); without it the relay takes no join, and its card says
// services.sendMail false.
const mailSender = sendMail.createSender(ROOT_DIR);
console.log(mailSender ? 'mail: sent through the ' + mailSender.driver + ' driver' : 'mail: none (no spirit/state/mail.json naming a driver), so no join by email');

const relay = createRelay.createRelay(undefined, {
  config: CONFIG,
  sendMail: mailSender ? mailSender.send : null,
  // A post to the relay that names no relay verb, handed to the node this relay is (goal/G49.37).
  toNode: hooks && typeof hooks.request === 'function' ? hooks.request : null,

  // ── THE OWNER'S `config` VERB NEEDS HANDS (cycle 9) ───────────────
  //
  // relay.js decides — is this the owner, is the figure inside the
  // ceiling, would it strand members — and these three do the parts that
  // touch the box. Injected rather than reached for, so a relay built in
  // a suite simply has no hands and says so honestly instead of writing
  // into somebody's checkout.
  measure: function () { return relayLimits.measure(ROOT_DIR); },
  setServiceCap: function (mb) { return setServiceCap(mb); },

  writeConfig: function (next) {
    try {
      fs.writeFileSync(path.join(ROOT_DIR, 'spirit', 'state', 'config.json'), relayConfig.fileText(next));
      console.log(`    owner reconfigured: ${next.ramLimitMB} MB RAM, ${next.discLimitMB} MB disc (a raise applies now, a cut at next start)`);
      return true;
    } catch (e) {
      console.error('    could not write spirit/state/config.json: ' + e.message);
      return false;
    }
  },

  // THE FILE AS IT STANDS (goal/G30.15), so the owner's read shows a Save at once rather than what this process
  // booted with. null when there is none or it does not parse.
  readConfig: function () {
    try { return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'spirit', 'state', 'config.json'), 'utf8')); }
    catch (e) { return null; }
  },

  // ── A RESTART THIS PROCESS CANNOT PROMISE ON ITS OWN ──────────────
  //
  // Exiting is easy; COMING BACK is somebody else's job. Under systemd
  // with `Restart=always` the unit brings it back in seconds; started
  // from a shell it just stops, and an owner in a datacentre would be
  // left with a box that went quiet because he changed a number.
  //
  // So it answers first and acts second, and it only claims a restart
  // when systemd is the thing that started it — INVOCATION_ID is set by
  // systemd for every service it runs, and by nothing else.
  //
  // The goodbye is the one that already exists: members are told to come
  // back in three seconds, the store is closed, and the process exits 0.
  // `Restart=on-failure` would NOT bring back a clean exit, which is why
  // bash/systemd/spirit-relay.service now says `always`.
  restart: function () {
    if (!process.env.INVOCATION_ID) {
      return {
        will: false,
        why: 'this relay was not started by systemd, so nothing would bring it back — ' +
          'the figures are written and apply the next time it starts',
      };
    }
    // ── SYSTEMD IS NOT ENOUGH; THE POLICY HAS TO SAY `always` ────────
    //
    // A unit with `Restart=on-failure` does NOT bring back a clean exit,
    // and the goodbye exits 0 on purpose so members are told to come
    // back rather than seeing a crash. So a relay running under the
    // old unit would take this verb, stop, and stay stopped until
    // somebody SSH'd in — the exact outage this verb exists to avoid.
    //
    // `bash/update` pulls and restarts but does not reinstall the unit,
    // so this is the live state of every relay between a pull and the
    // next `./bash/install-units`. Asked of systemd rather than assumed,
    // and a box that will not answer is treated as "will not come back".
    const policy = restartPolicy();
    if (policy !== 'always' && policy !== 'on-success') {
      // TWO DIFFERENT TRUTHS, AND THEY READ DIFFERENTLY AT 3AM. A policy
      // that was read says what it said; a miss means no unit answered at
      // all, and claiming "Restart=unknown" there would put words in
      // systemd's mouth. wsl-claude, staging the miss by moving a running
      // relay into a cgroup nothing had loaded: the old sentence "is the
      // one sentence in that answer that is not true".
      return {
        will: false,
        why: policy
          ? 'the unit says Restart=' + policy + ', which does not bring back a clean exit — ' +
            'the figures are written; run ./bash/install-units and ./bash/restart to apply them'
          : 'no unit by that name is loaded, so nothing is known to bring this relay back — ' +
            'the figures are written and apply the next time it starts',
      };
    }
    // After the answer has been written to the wire, not before: an owner
    // who asked for a restart should still receive the report of what he
    // just changed.
    setTimeout(function () { restartNow(); }, 250);
    return { will: true };
  },
});

// AT BOOT THE CAP FOLLOWS THE LIMIT THIS PROCESS RUNS ON (goal/G40.4): a lowering applies at the next start, and this is
// it, so the cap a raise left at twice the old figure comes down to twice the new one. Only under systemd, where there
// is a cap at all.
if (process.env.INVOCATION_ID) setServiceCap(2 * CONFIG.ramLimitMB);

// A relay is a party to conversations, and `relay` is the caption it
// answers to, not an identity. A node that keeps one file per peer cannot
// file the relay anywhere without a key, so the relay gets one: made
// once, by relayAuth.js on its first load (goal/G22.5), into this
// process's spirit/state/identity.json. Here it is only NAMED 'relay' over
// a blank or machine-name default, keys untouched; ensureFirstRun below
// then makes 'relay' into 'relay <machine name>' (goal/G40.1). It is handed out
// as the answer to a card ask on the one door (relay.js relayCard,
// goal/G22.6), and it is NOT the owner's key — the owner is a peer who
// claimed, the relay is the box.
relayAuth.nameIdentity(ROOT_DIR, 'relay');
// FIRST-RUN DEFAULTS (goal/G30.7): a first description and a first public label, by the node's own rule (serveCommon).
try { module.exports.ensureFirstRun(ROOT_DIR, { kind: 'relay' }); }
catch (e) { /* a caption must never be the reason a relay will not boot */ }

// THE spirit.relay BRANCH, MOUNTED BY THE NODE WITH ITS OTHER BRANCHES (goal/G49.37, box v10: "spirit.relay is mounted on top as one
// branch"): the node's branchNode carries what this branch's node work reads (relayNode), the node's loadBranches hands it in, and
// what comes back is mounted both in the node's own table, where its api and loopback owner find it, and in relayVerbs, the verbs
// the door from outside answers. Only spirit.relay is: a node's other branches are never reached from outside but through a post.
// THE HOME NODE'S UPLOADS (Q10, Andy: "i agree with your recommendation."): named in a header, X-Spirit-Call, the raw upload the
// body, so it is never read whole and never held to the packet's bound.
const UPLOADS = ['spirit.relay.faceAnswer', 'spirit.relay.faceFeed'];
const relayVerbs = Object.create(null);
const relayNode = { relay: relay, readJsonBody: readJsonBody, clientKeyFor: common.clientKeyFor, nodeRefusal: nodeRefusal, spiritErrors: spiritErrors, streamSink: streamSink, FULL_RETRY_S: FULL_RETRY_S };
function mount(name, verbs) { Object.keys(verbs || {}).forEach(function (v) { relayVerbs[name + '.' + v] = verbs[v].handler; }); }
// A call's arguments checked by its branch's own script before its handler, refused 400 with the check's code; an upload's body
// is its file, never read here.
function check(name, branch, verbs) {
  const out = {};
  Object.keys(verbs).forEach(function (v) {
    const handler = verbs[v].handler;
    // The node's own check, common.checkedHandler, request and reply (goal/G49.42).
    out[v] = Object.assign({}, verbs[v], { request: (branch.verbs && branch.verbs[v]) || {}, reply: (branch.replies || {})[v], handler: UPLOADS.indexOf(name + '.' + v) !== -1 ? handler : common.checkedHandler(name + '.' + v, branch, v, handler) });
  });
  return out;
}

// handleDeviceOffer (POST /spirit/relay/device) STOOD HERE, removed by
// goal/G16.2 with the device enrolment.

// ── THE PUBLIC DOOR IS CLOSED (goal/G22.6) ───────────────────────────
//
// Andy's decision (goal/G22.6, 2026-10-13): "The relay's public door, the
// one any curl can reach without key or signature, is killed in this item:
// /spirit/relay/key, /spirit/relay/claim, /api/version and the brochure all
// close. The relay keeps its one door (post) and its members' stream."
//
// What they did moved onto the one door, signed: the relay's key is the
// answer to a card ask (relay.js relayCard), and a claim is a post sealed
// to that key (relay.js answerPublic), both answered on the post itself.
// A relay's version reaches its owner in his relay-status report. The
// claim route's handler (handleRelayClaim, openClaim) and the brochure
// (relay.html, favicon.svg) went with them.
// THE ONE DOOR, /spirit (goal/G49.25, box v25: "the entire set of relay verbs moves into spirit.relay.<verb>, with only ONE, SINGLE
// door: /spirit, the node's"): a call is { call, args }, as at a node's door, each a verb of the relay's branch, mounted above; an
// upload is named in its header. Who may call is each verb's own proof: a signature, a face's login, a signed upload.
function relayDoor(req, res) {
  const refuse = function (status, body) {
    if (res.headersSent) return;
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  };
  const failed = function () { refuse(500, { ok: false, code: 'handler-failed', error: 'the handler failed' }); };
  const named = String(req.headers['x-spirit-call'] || '');
  if (named) {
    if (UPLOADS.indexOf(named) === -1 || !relayVerbs[named]) { req.resume(); refuse(400, { ok: false, code: 'no-such-verb', error: 'no such upload: ' + named }); return; }
    try { relayVerbs[named](req, res); } catch (e) { failed(); }
    return;
  }
  readJsonBody(req).then(function (whole) {
    const keys = whole && typeof whole === 'object' && !Array.isArray(whole) ? Object.keys(whole) : [];
    const args = keys.length === 2 && keys.indexOf('call') !== -1 && keys.indexOf('args') !== -1 ? whole.args : null;
    if (!args || typeof args !== 'object' || Array.isArray(args) || typeof whole.call !== 'string') {
      refuse(400, { ok: false, code: 'bad-request', error: 'a call is { call: "spirit.relay.<verb>", args: { ... } }, nothing else beside them' });
      return;
    }
    const run = UPLOADS.indexOf(whole.call) === -1 ? relayVerbs[whole.call] : null;
    if (!run) { refuse(400, { ok: false, code: 'no-such-verb', error: 'no such verb: ' + whole.call }); return; }
    common.useBody(req, args);
    let ran = null;
    try { ran = run(req, res); } catch (e) { failed(); return; }
    if (ran && typeof ran.then === 'function') ran.then(null, failed);
  }, function () { refuse(400, { ok: false, code: 'bad-request', error: 'the body is not JSON' }); });
}

// { relay: { <verb>: { request, reply } } }, from spirit/relay/<verb>.json, for DEBUG.js's garbageArguments.
function relayVerbTree() {
  const dir = path.join(__dirname, '..', 'relay');
  const out = {};
  fs.readdirSync(dir).filter(function (f) { return /\.json$/.test(f); }).forEach(function (f) {
    let file = {};
    try { file = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) || {}; } catch (e) { file = {}; }
    out[f.slice(0, -5)] = { request: file.request && typeof file.request === 'object' ? file.request : {}, reply: file.reply || {} };
  });
  return { relay: out };
}

// EVERY REQUEST FROM OUTSIDE (goal/G49.37): the node's server hands this each request that is not its loopback owner's.
function handle(req, res) {
  // NO LOOPBACK OR HOST GATE, which is the node's first line and not this one's: a relay is meant to be reached from the internet.
  // What stands in for that gate is the one door, each of its verbs gated by its own proof.
  // THE DEBUG TEST ROUTES FIRST (goal/G41.19, spirit/DEBUG/test/script.md): with DEBUG off they answer nothing. What it makes
  // garbage from is the relay's verbs' own files in spirit/relay/.
  if (common.debugFirst(req, res, { kind: 'relay', verbs: relayVerbTree })) return;
  // The home node's uploads to its face have no size cap (goal/G30.14, Andy's yes): piped through as they arrive, never held whole.
  const upload = req.method === 'POST' && UPLOADS.indexOf(String(req.headers['x-spirit-call'] || '')) !== -1;
  if (!upload && common.refuseTooBig(req, res)) return;
  const parsed = common.parseRequestPath(req, res);
  if (!parsed) return;
  const url = parsed.url;
  const pathname = parsed.pathname;
  // THE ONE ADDRESS LEFT (Q10): /face/allowed?domain=<host> answers 200 for a face this relay serves now, on any host: Caddy asks it
  // before it fetches a certificate for that name on demand (bash/face-setup), and Caddy can ask nothing but an address. Why it is no file: spirit/face/allowed.md.
  if (req.method === 'GET' && pathname === '/face/allowed') {
    const asked = relay.faceAt(url.searchParams.get('domain') || '');
    res.writeHead(asked.ok ? 200 : 404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(asked.ok ? 'ok' : 'no');
    return;
  }
  if (req.method === 'POST' && pathname === '/spirit') { relayDoor(req, res); return; }
  // A MEMBER'S FACE (goal/G30.9): its host is <face>.<the face domain>. EVERY FILE A FACE ASKS IS SERVED BY THE NODE'S OWN STATIC
  // ROUTE (goal/G49.15, box v16: "the static file serving logic should be the exact same on the relay as it is on the node."): "/" is
  // the face page, every other file at its own run path that fileSystem's gate allows; no token in the address logs anyone in.
  const at = relay.faceAt(req.headers.host || '');
  if (at.face && req.method === 'GET') {
    if (!at.ok) {
      res.writeHead(at.status || 404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(at.status === 503 ? 'This face is offline: its home node is not connected.' : 'No such face.');
      return;
    }
    common.serveStatic(ROOT_DIR, pathname, res);
    return;
  }
  // THE RELAY'S OWN ADDRESS (goal/G49.42; Andy, agreeing to "'/' serves run://index.html when the owner put one there ... only for
  // the node's and relay's own address, never for a face's host": "i agree", "GO!"; box v16: "allow the relay owner to install a
  // simple static website on the VPS"): a GET at the relay's own name is the same static route as a face's, its "/" the owner's
  // run://index.html when there is one, else the face page.
  if (req.method === 'GET') { common.serveStatic(ROOT_DIR, pathname, res, { own: true }); return; }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}


// ── A RELAY THAT KNOWS IT IS GOING SAYS SO ───────────────────────────
//
// It spends its moment on `retry:`, which is SSE's own field for when to
// come back. So a hundred members do not all reconnect one second later
// into a box that is still booting, get refused, and back off further
// than they needed to. `bash/update` restarts a relay every time it takes
// a tag: this is a routine Tuesday, not an outage.
//
// THREE SECONDS is a guess at a node boot, and a cheap one to be wrong
// about: too low and a member is refused once and retries on its own
// backoff, which is where it would have been anyway.
//
// The node's own goodbye (server.js) tells its browser pages the same
// thing, through the same streamSink.sayGoingAway.
// WHAT SYSTEMD WOULD DO IF THIS PROCESS EXITED CLEANLY.
//
// The unit's own name is not handed to a service, so it is read from the
// cgroup path, which ends in `<unit>.service` for anything systemd runs.
// Then systemd is asked directly: no guessing from a file in the
// checkout, which may not be the file that was installed.
//
// Every failure answers null, and the caller reads null as "will not come
// back" — the safe direction: a relay that refuses to restart itself is
// an inconvenience, one that stops and stays stopped is an outage.
function ownUnit() {
  const cgroup = fs.readFileSync('/proc/self/cgroup', 'utf8');
  // THE LEAF, not the first thing that looks like a unit. A user unit's
  // path holds two — `user@1000.service` and the unit itself — and the
  // one that owns this process is the last.
  const units = String(cgroup).match(/[A-Za-z0-9@_.\\-]+\.service/g);
  if (!units || !units.length) return null;
  return { unit: units[units.length - 1], cgroup: cgroup };
}
function restartPolicy() {
  try {
    const own = ownUnit();
    if (!own) return null;
    const unit = own.unit;
    const cgroup = own.cgroup;

    // ── WHICH MANAGER, AND WHY IT IS NOT ALWAYS THE SYSTEM ONE ──────
    //
    // Found by wsl-claude, 2026-09-22, rehearsing the restart on a real
    // transient unit: the unit was `Restart=always` and this read `no`,
    // because it asked the SYSTEM manager about a unit only the USER
    // manager knows. A relay under a user unit could therefore never
    // restart itself.
    //
    // The cgroup path says which: anything under `/user@<uid>.service/`
    // belongs to that user's manager.
    const user = /\/user@\d+\.service\//.test(cgroup);
    const args = (user ? ['--user'] : []).concat(['show', '-p', 'LoadState', '-p', 'Restart', unit]);
    const out = String(childProcess.execFileSync('systemctl', args,
      { encoding: 'utf8', timeout: 2000 }) || '');

    // ── A MISS ANSWERS "no", CONFIDENTLY, AND EXITS 0 ───────────────
    //
    // The same finding's second half: `systemctl show -p Restart` for a
    // unit the manager has never heard of prints `Restart=no` and
    // succeeds. So a name that misses did not read as "unknown", it read
    // as "this will not come back" — right by luck — and, worse, a
    // DIFFERENT unit of that name would have been answered for.
    //
    // LoadState is what tells the two apart: only `loaded` means the
    // manager is talking about this unit.
    const loaded = /^LoadState=(.*)$/m.exec(out);
    if (!loaded || loaded[1].trim() !== 'loaded') return null;
    const restart = /^Restart=(.*)$/m.exec(out);
    return restart ? restart[1].trim() || null : null;
  } catch (e) {
    return null;
  }
}

// THE RELAY MOVES ITS OWN SERVICE CAP (goal/G40.4). Andy, 2026-10-24: "the relay raises its own service cap to exactly
// twice the amount of RAM it uses for itself." relay.js decides the figure; this is the hand that tells systemd, about
// the unit ownUnit finds. `set-property` changes the running cap at once and keeps it across restarts, so
// nothing is reinstalled. Started by anything but systemd, there is no cap to move, and it answers false.
function setServiceCap(mb) {
  try {
    if (!process.env.INVOCATION_ID) return false;
    const own = ownUnit();
    if (!own) return false;
    const user = /\/user@\d+\.service\//.test(own.cgroup);
    const args = (user ? ['--user'] : []).concat(['set-property', own.unit, 'MemoryMax=' + Math.floor(mb) + 'M']);
    childProcess.execFileSync('systemctl', args, { encoding: 'utf8', timeout: 10000 });
    console.log('    service cap of ' + own.unit + ' moved to ' + Math.floor(mb) + ' MB (twice the RAM limit)');
    return true;
  } catch (e) {
    console.error('    could not move the service cap: ' + ((e && e.message) || e));
    return false;
  }
}

// The owner's `config` verb asks for this one by name (relay.js reconfigure): the node's goodbye, handed in as hooks.leave.
function restartNow() {
  if (hooks && typeof hooks.leave === 'function') hooks.leave('the owner asked for a restart');
}

// THE RELAY'S HALF OF THE NODE'S GOODBYE (goal/G49.37): its members told to come back. Its roll is node.db's, which the node's
// own goodbye closes (goal/G49.43). Answers the streams told.
function goodbye() {
  let told = 0;
  try { told += relay.presence.goingAway(3000); }
  catch (e) { /* nothing to tell, or already gone */ }
  return told;
}

// What the relay says once the node's server listens.
function listening(host) {
  console.log(`Relay listening on ${host}:${port} — PUBLIC, no loopback or Host restriction`);
  // THE RELAY'S OWN MEMORY AT REST, measured at the end of boot and kept until the next start (goal/G30.15; Andy: "i
  // think measuring at end-of-boot is fair, then using that number as a constant until the next startup."): the
  // allowance is the owner's RAM less this.
  const atRestMB = relay.atRest(process.memoryUsage().rss / (1024 * 1024));
  console.log(`    at rest ${atRestMB} MB; ${relay.capacity().members === null ? 'no allowance' : relay.capacity().members + ' member seat(s) at three streams each'}`);
  // UNOWNED, SAID OUT LOUD. A relay with no owner takes no claim at all:
  // the owner is written at install time and never over the wire
  // (goal/G16.8 — Andy: "the relays should do first-claim, it should
  // happen at install time. that's the only \"safe\" way."). Saying so at
  // boot is what tells an operator why nobody can get in.
  if (!relayAuth.loadOwner(ROOT_DIR)) {
    console.warn(
      '    UNOWNED — no owner in spirit/state/owner.json, so this relay refuses every claim.\n' +
      '    The owner is written at install: OWNER_KEY=<your node\'s public key> ./bash/install-units'
    );
  }

  // THE HEARTBEAT STOOD HERE, and it was wrong from the day it shipped.
  // R9 pushed a status report every ten seconds for ever, watched or not.
  // What replaced it: the owner POSTS to the relay and the relay answers
  // by hash on their own stream. A relay nobody is watching now does
  // exactly nothing about being watched.

  // THE PEERPOST IT ASKED ITS PARTNERS THROUGH (partnerRouter, unsealed)
  // was built here; partnering is gone (goal/G22.6), so a relay builds no
  // peerPost and makes no outbound request.

  // THE GOVERNOR'S TICK STOOD HERE (cycle 1), every five seconds. Deleted in
  // cycle 8: the relay manages itself within a fixed allowance, set once at
  // boot from the owner's RAM, and tells the owner on every event instead.
  console.log(`    RAM limit ${CONFIG.ramLimitMB} MB (${CONFIG.source}); ${relay.allowance()} streams allowed, fixed`);

  // ── BOTH BOUNDS ON ONE LINE, AND THE OVERFLOW IF THERE IS ONE ──────
  //
  // A relay can be over its disc figure without anybody shrinking
  // anything: a later boot measures a lower ceiling on a box that has
  // filled up, or an owner edits the file downward while it is stopped.
  //
  // IT STILL STARTS. A relay that refused to boot because a number moved
  // would take everybody's messages down to enforce an accounting rule,
  // and the owner would need SSH to undo it. So it comes up, says so
  // here and in the owner's report, takes no new claims — and evicts
  // nobody. Andy: "the owner must evict before shrinkage."
  const usedMB = Math.round((rollStore.open(ROOT_DIR).members.bytes() / (1024 * 1024)) * 100) / 100;
  console.log(`    disc limit ${CONFIG.discLimitMB} MB; ${usedMB} MB used by the contact table`);
  if (CONFIG.overflow) {
    const o = CONFIG.overflow;
    if (o.ramAsked) {
      console.log(`    NOTE: config.json asks for ${o.ramAsked} MB of RAM and the box can give ` +
        `${CONFIG.ramLimitMB} MB today — running on what it can give. The file is unchanged.`);
    }
    if (o.discAsked) {
      console.log(`    NOTE: config.json asks for ${o.discAsked} MB of disc and ${CONFIG.discLimitMB} MB ` +
        `is free today — running on what is free. The file is unchanged.`);
    }
  }
  if (usedMB >= CONFIG.discLimitMB) {
    console.log(`    FULL: the roll is at its disc limit — no new claims until discLimitMB is raised ` +
      `or members are removed. Nobody has been evicted.`);
  }
}

// The member bundle as paths (spirit/relay/server/script.js, MEMBER, required above), what a member's grant holds on this node.
function memberPaths() { return memberBundle.map(function (v) { return 'spirit.relay.' + v; }); }

return { relay: relay, branchNode: relayNode, check: check, mount: mount, handle: handle, goodbye: goodbye, listening: listening, memberPaths: memberPaths };
}

// Started, it launches; required, it only hands out its helpers: see setImmediate(launch) below the exports.
