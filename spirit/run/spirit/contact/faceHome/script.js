'use strict';
require('../../script.js');

// spirit/run/spirit/contact/faceHome/script.js
// THE HOME NODE ANSWERS ITS FACE (goal/G30.13, step 2 of goal/G30.10). The box, Andy's:
//   - The home node answers face requests through the same door a puppeteer uses on it: the local shell's whole
//     interface. (Since goal/G43.18 a face is whole or none: only 😏, contact.faceable, is refused; below.)
//   - It streams to the face what it streams to its loopback shell.
//   - faceStream has its own serializing queue, in priority order: 1. face requests, 2. the spirit.fs job stream, 3. the
//     presence stream, 4. the app servers' streams, 5. stats, dropped whenever the queue is busy. (The node-monitor
//     this box held back is sent since goal/G41.33, which overruled it: every job and relay event, at 4.) Route
//     updates go only to the home node, never to the face.
//   - One event a line. An answer to a face request goes out on its own, at once. All other events are bundled:
//     whatever is waiting goes out together in the next write, each still its own whole line. Nothing is merged, the
//     spirit.fs's events are never dropped, and a face that falls behind catches up in one write.
//   - Presence peer by peer: one event for each peer whose presence changed, not the whole table each time.
//
// HOW IT RIDES THE RELAY (goal/G30.14, relay.js faceCall .. faceFeed): the relay puts the face's request on this
// node's stream as a 'face' event { id, request } (presenceNode hands it here). The answer is its own upload to
// /spirit/relay/face/answer?id=, signed relayAuth.faceMessage for that id, so a request is item 1 by never waiting behind
// anything. face-open starts one long upload to /spirit/relay/face/stream (signed for 'stream'), carrying the queue's
// lines; face-close ends it.
//
// A request { get: path } is a file, served by the node's own GET (serveFile, the gate the browser's GET passes);
// any other is { verb, ...args } through call (nodeDoor.call, the puppeteer's door).

// THE SEALED LINK (goal/G30.11). A face that can seal (shell/seal.js, the node's own seal in WebCrypto) makes one key for
// its session and sends each request as { sealed: 1, e, n, c, k }, sealed from its key k to this node's key; the answer
// is ndjson, each line sealed from this node to k: first { status, type }, then the body in pieces of FACE_PIECE bytes,
// each piece's text its bytes in base64. Its stream is sealed to k line by line, k handed over by face-open. A face
// that cannot seal is answered as before, unsealed; it was warned that the relay can read it.

const auth = spirit.requireScript('spirit/relayAuth/script.js');
// Every upload goes out through the one outbound door (goal/G30.10): relayRequest.relayUpload, streamed.
const relayUpload = spirit.requireScript('spirit/relayRequest/script.js').relayUpload;
const seal = spirit.requireScript('spirit/seal/script.js');
const nodeFs = require('fs');
const nodePath = require('path');
const limits = spirit.requireScript('spirit/limits/script.js');
const tempFolder = spirit.requireScript('spirit/tempFolder/script.js');
const fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');

const FACE_PRIORITY = { fs: 2, presence: 3, app: 4, stats: 5 };
const FACE_PIECE = 64 * 1024;

// A call as the door takes it (goal/G41.15): exactly { call, args }, call a name, args a plain object.
function isCall(x) {
  return !!x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === 2 &&
    typeof x.call === 'string' && x.call !== '' && !!x.args && typeof x.args === 'object' && !Array.isArray(x.args);
}
// A FACE IS WHOLE, OR THERE IS NONE (goal/G43.18, box v29; Andy: "we remove ALL the star shit, like this,", "on the home node,
// NO face is offered (faceForm hides itself) for a relay without star."). The home node answers a face only from a starred
// relay, one check (request and open, below), and a face it answers is a full face: what the loopback screen gets. So whoever
// holds a starred relay, or the login mail, can run programs on this machine until G42 (goal/G41.30, Andy's compromise).
// The one thing never asked from a face is 😏 itself (box v29: "Starring is never asked from a face (contact.own), or a
// face could star a second relay and open a full face there"; goal/G47.4, box v33: contact.faceable "does what own did").
const NEVER_ON_THE_FACE = ['spirit.contact.faceable'];
function faceRefuses(request) {
  const verb = String((request && request.call) || '');
  return NEVER_ON_THE_FACE.indexOf(verb) !== -1 ? verb + ' is never asked from a face' : '';
}

// THE SERIALIZING QUEUE. One write at a time on the sink; an event pushed while the sink is free is written at once,
// one pushed while it is busy waits, and everything waiting goes out together in the next write, in priority order.
// Stats are dropped whenever the queue is busy.
function createFaceQueue(sink, encode) {
  const outLine = typeof encode === 'function' ? encode : function (line) { return line; };
  let waiting = {};
  let busy = false;
  // When it last wrote anything, so a beat (below) goes only into a quiet second.
  let wroteAt = Date.now();
  function anyWaiting() { return Object.keys(waiting).length > 0; }
  function flush() {
    if (busy || !anyWaiting()) return;
    const out = [];
    Object.keys(waiting).map(Number).sort(function (a, b) { return a - b; }).forEach(function (p) { out.push.apply(out, waiting[p]); });
    waiting = {};
    wroteAt = Date.now();
    if (sink.write(out.join('\n') + '\n') === false) {
      busy = true;
      sink.once('drain', function () { busy = false; flush(); });
    }
  }
  function push(priority, event) {
    if (priority === FACE_PRIORITY.stats && (busy || anyWaiting())) return false;
    let line = '';
    try { line = outLine(JSON.stringify(event)); } catch (e) { return false; }
    if (!line) return false;
    (waiting[priority] = waiting[priority] || []).push(line);
    flush();
    return true;
  }
  // A QUIET NODE IS NEVER TAKEN FOR DEAD ON A FACE (goal/G47.1, box v148: "the node beats each second when it has nothing else to
  // send ... and on a face's (spirit/contact/faceHome/script.js, none today)"): a face resets a stream that brought nothing for 5 s, so a second
  // that wrote nothing ends with one beat line, an event no face takes for news. At stats' place: never ahead of a real event.
  function beat(ms) {
    if (busy || anyWaiting() || Date.now() - wroteAt < ms) return false;
    return push(FACE_PRIORITY.stats, { event: 'beat', data: {} });
  }
  return { push: push, beat: beat };
}
const FACE_BEAT_MS = 1000;

function createFaceHome(opts) {
  const o = opts || {};
  const say = typeof o.log === 'function' ? o.log : function () {};
  const upload = o.upload || relayUpload;
  const jobs = o.jobs;
  const faces = Object.create(null);   // relay url -> { req, queue } while a face is open there
  let presence = Object.create(null);  // key -> { present, at }: what the faces were last told

  function signed(url, id) {
    const me = o.identity();
    return {
      'x-spirit-from': me.publicKey,
      'x-spirit-sig': auth.sign(me.privateKey, auth.faceMessage(me.publicKey, o.relayKey(url) || '', id)),
    };
  }

  // The response a face request is answered into: the upload starts at writeHead, which carries the status and type.
  function answerInto(url, id) {
    let req = null;
    return {
      writeHead: function (status, headers) {
        const h = headers || {};
        // THE RELAY'S ONE DOOR (goal/G49.25, Q10): the call spirit.relay.faceAnswer, named in a header with its id, the raw answer the body.
        req = upload(url, '/spirit', Object.assign(signed(url, id), {
          'x-spirit-call': 'spirit.relay.faceAnswer',
          'x-spirit-id': id,
          'x-spirit-status': String(status || 200),
          'x-spirit-type': String(h['Content-Type'] || h['content-type'] || 'application/octet-stream'),
        }));
        if (req && typeof req.on === 'function') req.on('error', function (e) { say('face: the answer to ' + id + ' could not be sent: ' + e.message); });
        return this;
      },
      write: function (chunk) { return req ? req.write(chunk) : false; },
      end: function (chunk) { if (req) req.end(chunk); },
    };
  }

  function json(res, status, body) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  }

  // An answer sealed to the face's key k: the head as the first sealed line, then the body in sealed pieces as it is
  // written. The relay sees one ndjson answer, status 200, and reads none of it.
  function sealedInto(res, k) {
    const me = o.identity();
    let held = Buffer.alloc(0);
    function line(text) { return JSON.stringify(seal.seal(k, me.publicKey, k, text)) + '\n'; }
    function pieces(final) {
      while (held.length >= FACE_PIECE || (final && held.length)) {
        const piece = held.subarray(0, FACE_PIECE);
        held = held.subarray(piece.length);
        res.write(line(piece.toString('base64')));
      }
    }
    return {
      writeHead: function (status, headers) {
        const h = headers || {};
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
        res.write(line(JSON.stringify({ status: status || 200, type: String(h['Content-Type'] || h['content-type'] || 'application/octet-stream') })));
        return this;
      },
      write: function (chunk) { held = Buffer.concat([held, Buffer.from(chunk)]); pieces(false); return true; },
      end: function (chunk) { if (chunk) held = Buffer.concat([held, Buffer.from(chunk)]); pieces(true); res.end(); },
    };
  }

  // A REQUEST IN PIECES (goal/G33.1). Andy: "not saved: Body too large: 23608 of 23552": the relay takes one face request
  // up to BODY_MAX, and the Icons app sends its whole set, as it must. A request too large for one trip comes as
  // {piece: {id, n, of, text}}, each its own call through the relay, text a run of base64 of the whole request's bytes.
  // The pieces are kept here by id, bounded in count, bytes and time; each but the last is answered 202 {more: true},
  // and once the last is in, the whole is opened and handled as if it had come in one trip.
  const pieces = new Map();
  const PIECES_MAX = 64;
  const PIECE_WAIT_MS = 60000;
  const PIECES_BYTES_MAX = PIECES_MAX * limits.BODY_MAX;
  function piece(p, res) {
    const now = Date.now();
    pieces.forEach(function (v, k) { if (now - v.at > PIECE_WAIT_MS) pieces.delete(k); });
    const pid = String((p && p.id) || '');
    const n = Number(p && p.n);
    const of = Number(p && p.of);
    if (!pid || !Number.isInteger(n) || !Number.isInteger(of) || of < 1 || of > PIECES_MAX || n < 0 || n >= of || typeof p.text !== 'string' || !/^[A-Za-z0-9+/=]*$/.test(p.text)) {
      json(res, 400, { ok: false, code: 'bad-piece', error: 'a piece is {id, n, of, text}: n below of, of at most ' + PIECES_MAX + ', text base64' });
      return null;
    }
    const got = pieces.get(pid) || { of: of, parts: new Array(of), seen: 0, bytes: 0, at: now };
    if (got.of !== of) { pieces.delete(pid); json(res, 400, { ok: false, code: 'bad-piece', error: 'piece ' + n + ' of ' + pid + ' says ' + of + ' pieces, the first said ' + got.of }); return null; }
    if (got.parts[n] === undefined) { got.parts[n] = p.text; got.seen += 1; got.bytes += p.text.length; }
    if (got.bytes > PIECES_BYTES_MAX) { pieces.delete(pid); json(res, 413, { ok: false, code: 'too-large', error: 'a request in pieces may hold ' + PIECES_BYTES_MAX + ' bytes' }); return null; }
    pieces.set(pid, got);
    if (got.seen < got.of) { json(res, 202, { ok: true, more: true, piece: n }); return null; }
    pieces.delete(pid);
    let whole = null;
    try { whole = JSON.parse(Buffer.from(got.parts.join(''), 'base64').toString('utf8')); } catch (e) { whole = null; }
    if (!whole || typeof whole !== 'object' || whole.piece) { json(res, 400, { ok: false, code: 'bad-piece', error: 'the pieces of ' + pid + ' do not make a request' }); return null; }
    return whole;
  }

  // A SAVE FROM THE FACE IN PARTS (goal/G33.10). Andy: "i want fs to be hard-coded owner only, with no size limits on it's
  // loadFile and saveFile....", and on how: "stream it to a disk work-file into some kind of temp folder and then drop
  // them after an hour if the transfer fails", "or even stream them to the users system temp directory...", "we will
  // always copy, then delete the temp file.... but that's what a temp folder is for, if garbage accidentally remains
  // (node-restart etc) the garbage is where it belongs....". A save larger than one trip comes as
  // {upload: {id, n, of, size, path, bytes}}, each part sealed on its own and sent as its own call, bytes a run of the
  // file's bytes in base64, size the whole file's named on every part. Each part is appended to the work file as it
  // arrives, so the file is never whole in memory; on the last, the size is checked, the work file copied to the target
  // through the save gate (o.saveFrom), then deleted. Each but the last is answered 202 {more: true}.
  const uploads = new Map();   // id -> { file, path, size, of, next, written, at }
  const UPLOAD_IDLE_MS = 60 * 60 * 1000;
  const UPLOAD_ID = /^[A-Za-z0-9_-]{8,64}$/;
  const nowMs = function () { return typeof o.now === 'function' ? o.now() : Date.now(); };
  function dropUpload(id) {
    const u = uploads.get(id);
    uploads.delete(id);
    if (u) { try { nodeFs.rmSync(u.dir || u.file, { recursive: true, force: true }); } catch (e) { /* the temp folder keeps it */ } }
  }
  // A transfer with no new part for an hour is dropped, its work file deleted.
  function sweepUploads() {
    const now = nowMs();
    Array.from(uploads.keys()).forEach(function (id) { if (now - uploads.get(id).at > UPLOAD_IDLE_MS) dropUpload(id); });
  }
  const sweeper = setInterval(sweepUploads, 60 * 1000);
  if (sweeper.unref) sweeper.unref();
  function uploadPart(p, res) {
    sweepUploads();
    const id = String(p.id || '');
    const n = p.n;
    const of = p.of;
    const size = p.size;
    const rel = String(p.path || '');
    const fine = UPLOAD_ID.test(id) && Number.isInteger(of) && of > 0 && Number.isInteger(n) && n >= 0 && n < of &&
      Number.isInteger(size) && size >= 0 && rel !== '' && typeof p.bytes === 'string';
    if (!fine) { dropUpload(id); json(res, 400, { ok: false, code: 'bad-part', error: 'a part is {id, n, of, size, path, bytes}: n below of, size the whole file\'s bytes, bytes base64' }); return; }
    if (n === 0) {
      dropUpload(id);
      // ITS WORK FILE FROM THE ONE TEMP HELPER (goal/G47.1, the box: "nothing else builds a temp path"): a folder of its own
      // per transfer, spirit/upload/<id> under the node's own temp folder (the node's job is spirit), removed with the transfer.
      const dir = tempFolder.tempFolder('spirit/upload/' + id);
      const file = nodePath.join(dir, 'part');
      try { nodeFs.writeFileSync(file, ''); } catch (e) { json(res, 500, { ok: false, code: 'not-saved', error: 'the work file could not be made: ' + e.message }); return; }
      uploads.set(id, { file: file, dir: dir, path: rel, size: size, of: of, next: 0, written: 0, at: nowMs() });
    }
    const u = uploads.get(id);
    if (!u || n !== u.next || of !== u.of || size !== u.size || rel !== u.path) {
      dropUpload(id);
      json(res, 400, { ok: false, code: 'bad-part', error: 'part ' + n + ' of ' + id + ' does not follow the parts before it' });
      return;
    }
    const bytes = Buffer.from(p.bytes, 'base64');
    if (u.written + bytes.length > u.size) { dropUpload(id); json(res, 413, { ok: false, code: 'too-big', error: 'the parts of ' + id + ' are more than the ' + u.size + ' bytes named' }); return; }
    try { nodeFs.appendFileSync(u.file, bytes); } catch (e) { dropUpload(id); json(res, 500, { ok: false, code: 'not-saved', error: 'the work file could not be written: ' + e.message }); return; }
    u.written += bytes.length;
    u.next += 1;
    u.at = nowMs();
    if (u.next < u.of) { json(res, 202, { ok: true, more: true, part: n }); return; }
    uploads.delete(id);
    if (u.written !== u.size) { try { nodeFs.rmSync(u.dir, { recursive: true, force: true }); } catch (e) { /* the temp folder keeps it */ } json(res, 400, { ok: false, code: 'bad-part', error: u.written + ' bytes came, ' + u.size + ' were named' }); return; }
    let out = null;
    try { out = typeof o.saveFrom === 'function' ? o.saveFrom(u.file, u.path) : { ok: false, reason: 'error' }; } catch (e) { out = { ok: false, reason: 'error' }; }
    try { nodeFs.rmSync(u.dir, { recursive: true, force: true }); } catch (e) { /* the temp folder keeps it */ }
    if (out && out.ok) json(res, 200, { ok: true });
    else json(res, out && out.reason === 'forbidden' ? 403 : 500, { ok: false, code: (out && out.reason) || 'error', reason: (out && out.reason) || 'error', error: 'not saved: ' + ((out && out.reason) || 'error') });
  }

  function faceIsHere(url) { return typeof o.faceSet === 'function' && o.faceSet(url) === true; }
  function faceIsOwned(url) { return typeof o.faceOwned === 'function' && o.faceOwned(url) === true; }

  function request(url, data) {
    const d = data || {};
    const id = String(d.id || '');
    if (!id) return;
    // THE REQUEST COMES AS ITS TEXT (goal/G49.52, the type sealed): the relay passed it on unread; it is read here.
    let r = {};
    try { r = typeof d.request === 'string' ? JSON.parse(d.request) : (d.request || {}); } catch (e) { r = {}; }
    if (!r || typeof r !== 'object' || Array.isArray(r)) r = {};
    let res = answerInto(url, id);
    // A RELAY WHERE THIS NODE SET NO FACE GETS NOTHING (goal/G41.30, the review's RC1: "accept face* events only from a
    // relay where this node set a face"): any relay this node is connected to can send a face event. Refused before a
    // piece is kept or a seal is opened. No faceSet given is no face: closed, not open.
    if (!faceIsHere(url)) { json(res, 403, { ok: false, code: 'no-face-here', error: 'this node set no face on this relay' }); return; }
    // AND ONLY FROM A STARRED RELAY (goal/G43.18, box v29: "The home node answers a face only from a starred relay, one
    // check"): nothing at all, not its keys, not a file, not node.card.
    if (!faceIsOwned(url)) { json(res, 403, { ok: false, code: 'no-star', error: 'this node answers a face only from a relay its owner starred' }); return; }
    if (r && r.piece) {
      r = piece(r.piece, res);
      if (!r) return;
    }
    if (r.sealed === 1) {
      const k = String(r.k || '');
      const me = o.identity();
      const got = k ? seal.open(me.sealPrivateKey, k, me.publicKey, r) : null;
      let inner = null;
      try { inner = got ? JSON.parse(got.text) : null; } catch (e) { inner = null; }
      if (!inner || typeof inner !== 'object') { json(res, 400, { ok: false, code: 'not-opened', error: 'the sealed request did not open' }); return; }
      r = inner;
      res = sealedInto(res, k);
    }
    // THE HOME NODE'S KEYS (goal/G30.10): what the face seals to. Answered here, before the door, from the node's own
    // identity; node.card does not carry the seal key and is not changed for this.
    if (r.keys === 1) {
      const self = o.identity() || {};
      // And its name, for the face's tab title (goal/G30.15: "the browser tab shows the ID's label"). No star, and no relay
      // key to follow it by: a face answered at all is a starred one (goal/G43.18, box v29: "No shell is told the star").
      json(res, 200, { publicKey: String(self.publicKey || ''), sealKey: String(self.sealPublicKey || ''), name: String(self.name || '') });
      return;
    }
    if (typeof r.get === 'string') { o.serveFile(r.get.replace(/^\/+/, ''), res); return; }
    // A save in parts writes a file.
    if (r.upload && typeof r.upload === 'object') { uploadPart(r.upload, res); return; }
    // A CALL IS { call, args } (goal/G41.15; the box: "ONE ENVELOPE for every call to a node's door"): the name and the
    // arguments apart, and nothing else beside them; the arguments go to the verb as they came.
    if (!isCall(r)) { json(res, 400, { ok: false, code: 'bad-request', error: 'a call is { call: "<branch>.<verb>", args: { ... } }, nothing else beside them' }); return; }
    const no = faceRefuses(r);
    if (no) { json(res, 403, { ok: false, code: 'not-from-the-face', error: no }); return; }
    const verb = r.call;
    const args = r.args;
    Promise.resolve(o.call(verb, args)).then(function (a) {
      const status = (a && a.status) || 500;
      if (a && a.body !== undefined && a.body !== null) json(res, status, a.body);
      else { res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(String((a && a.text) || '')); }
    }, function (e) { json(res, 500, { ok: false, code: 'handler-failed', error: String((e && e.message) || e) }); });
  }

  // What the loopback shell gets, sorted into the box's priorities; anything else answers 0, and its callers send it at
  // the app servers' priority (goal/G41.33: every job reaches a face). The node's own jobs by their route (goal/G43.20).
  function priorityOf(job) {
    if (!job) return 0;
    if (job.id === 'spirit.fs') return FACE_PRIORITY.fs;
    if (job.id === 'spirit' && job.data && job.data.stats) return FACE_PRIORITY.stats;
    // THE CONTACT JOB (goal/G40.11, goal/G30.19; Andy: "onBoards face https://master.noderoutes.net/ did not update its relay
    // dropdowns"): its rows and its search hits, so the forms, Info and Contacts on the face redraw as at home.
    if (job.id === 'spirit.contact') return FACE_PRIORITY.presence;
    // EVERY APP SERVER'S STATUS AND WHAT IT PUBLISHES (goal/G41.1, box v14: "the node streams each appServer's status to
    // the face shell"), so the face shows an app only while its server runs (goal/G27.16).
    if (/^spirit\.app\.[^.]+$/.test(String(job.id || '')) && (job.kind === 'server' || (job.app && typeof job.app === 'object'))) return FACE_PRIORITY.app;
    return 0;
  }
  // EVERY OPEN FACE ON A STARRED RELAY (goal/G43.18, box v29: "The home node answers a face only from a starred relay"): no
  // stream opens without the star (open, Q19); one whose star is gone hears nothing more. A face this node no longer
  // holds is closed here at the next event: "A star taken off a relay that has a face takes that face away (Q21)".
  function toFaces(priority, event) {
    Object.keys(faces).forEach(function (url) {
      if (!faceIsHere(url)) { close(url); say('face: ' + url + ' is no longer held, its stream is closed'); return; }
      if (faceIsOwned(url)) faces[url].queue.push(priority, event);
    });
  }

  // Peer by peer: only the keys whose { present, at } changed, a key gone from the table as not present.
  function presenceChanged(table) {
    const next = table || {};
    const changed = [];
    Object.keys(next).forEach(function (key) {
      const was = presence[key];
      const is = next[key] || {};
      if (!was || was.present !== is.present || was.at !== is.at) changed.push({ key: key, present: is.present === true, at: is.at });
    });
    Object.keys(presence).forEach(function (key) { if (!(key in next)) changed.push({ key: key, present: false }); });
    presence = Object.assign(Object.create(null), next);
    return changed;
  }

  function onJob(job) {
    if (job && job.id === 'spirit.contact' && job.data && job.data.presence) {
      presenceChanged(job.data && job.data.presence).forEach(function (p) { toFaces(FACE_PRIORITY.presence, { event: 'presence', data: p }); });
      return;
    }
    // A FACE GETS WHAT THE LOOPBACK GETS (goal/G41.33, the box: "anything andy gets on his loopback screen, he can get on his
    // face, if he "stars" any relay"; every face is a starred one since goal/G43.18): every job, whole, a job with no place at
    // the app servers' priority.
    // A tree change of a path no page may see is not sent (goal/G49.2).
    const c = job && job.id === 'spirit.fs' && job.data ? job.data.command : null;
    if (c && c.path && !fileSystem.fileServable(String(c.path))) return;
    toFaces(priorityOf(job) || FACE_PRIORITY.app, { event: 'job-updated', data: job });
  }
  // ONE SUBSCRIBER OF THE NODE'S EVENTS (goal/G40.6): the face's home side hears the events branch, as the loopback
  // shell does, and no packets (a face asks its home node, it is posted nothing). A job as it changes; a contact renamed
  // (goal/G30.19), so a contactElement on the face repaints its label like one at home.
  if (o.events && typeof o.events.subscribe === 'function') {
    o.events.subscribe(function (kind, data) {
      if (kind === 'job-updated') onJob(data);
      // goal/G41.33: a job deleted, and every relay event, the monitor's too (the box: "This overrules goal/G30.13").
      else if (kind === 'job-deleted' || kind === 'relay-event') toFaces(FACE_PRIORITY.app, { event: kind, data: data });
      // A peer post's life (goal/G49.28): the owner's face is one of the node's own faces.
      else if (kind === 'spirit.peer') toFaces(FACE_PRIORITY.app, { event: kind, data: data });
      else if (kind === 'contact.rename' && data && data.key) toFaces(FACE_PRIORITY.presence, { event: 'contact.rename', data: data });
    }, { packets: 'none' });
  }

  // The face opened: one long upload, and first what a loopback shell gets on connect, the tree as commands (the events
  // branch's subscribe, event/event.js), presence peer by peer, then every other job.
  // k is the face's key from face-open: given, every line is sealed to it; absent, the face could not seal.
  function open(url, k) {
    close(url);
    // No stream of this node's events to a relay where it set no face (goal/G41.30, RC1).
    if (!faceIsHere(url)) { say('face: ' + url + ' asked for a stream, and this node set no face there'); return; }
    // A RELAY WITHOUT THE STAR GETS NO STREAM (goal/G48.4, Q19; Andy: "absolutely. either there is a face, or there is not.
    // NO inbetween."): refused as every call there is; the star put on opens it.
    if (!faceIsOwned(url)) { say('face: ' + url + ' asked for a stream, and that relay has no star: refused'); return; }
    // THE RELAY'S ONE DOOR (goal/G49.25, Q10): the call spirit.relay.faceFeed, named in a header, the raw stream the body.
    const req = upload(url, '/spirit', Object.assign(signed(url, 'stream'), { 'x-spirit-call': 'spirit.relay.faceFeed' }));
    if (!req) return;
    const key = String(k || '');
    const me = key ? o.identity() : null;
    const encode = key ? function (line) { return JSON.stringify(seal.seal(key, me.publicKey, key, line)); } : null;
    const face = { req: req, queue: createFaceQueue(req, encode) };
    // Looked at four times a second, so no quiet gap grows much past the second; stopped with the face (close, and the relay's end).
    face.beating = setInterval(function () { if (faces[url] !== face) { clearInterval(face.beating); return; } if (faceIsOwned(url)) face.queue.beat(FACE_BEAT_MS); }, FACE_BEAT_MS / 4);
    if (typeof face.beating.unref === 'function') face.beating.unref();
    faces[url] = face;
    if (typeof req.on === 'function') {
      req.on('error', function (e) { say('face: the stream to ' + url + ' failed: ' + e.message); });
      // The relay ending the upload while the face is still open (a refusal, a network drop): said, not retried.
      req.on('close', function () { clearInterval(face.beating); if (faces[url] === face) { delete faces[url]; say('face: the stream to ' + url + ' ended'); } });
    }
    const all =(jobs && typeof jobs.listJobs === 'function') ? jobs.listJobs() : [];
    const fsJob = all.filter(function (j) { return j.id === 'spirit.fs'; })[0];
    if (fsJob) {
      // A face is a page: the servable tree only (goal/G49.2; Andy: "it is at publish-to-clients time that !fileServable be the
      // filter").
      const servable = fileSystem.fileServable;
      spirit.requireScript('spirit/fs/dataset/script.js').commands().forEach(function (command) {
        if (!servable(String(command.path))) return;
        face.queue.push(FACE_PRIORITY.fs, { event: 'job-updated', data: Object.assign({}, fsJob, { data: { command: command } }) });
      });
      face.queue.push(FACE_PRIORITY.fs, { event: 'job-updated', data: Object.assign({}, fsJob, { data: { treeComplete: true } }) });
    }
    const contact = all.filter(function (j) { return j.id === 'spirit.contact'; })[0];
    const table = contact && typeof jobs.newsOf === 'function' ? jobs.newsOf(contact).map(function (one) { return one.data; }).filter(function (d) { return d && d.presence; })[0] : null;
    const now = (table && table.presence) || {};
    presence = Object.assign(Object.create(null), now);
    Object.keys(now).forEach(function (key) {
      face.queue.push(FACE_PRIORITY.presence, { event: 'presence', data: { key: key, present: now[key].present === true, at: now[key].at } });
    });
    // A FACE THAT OPENS GETS THE JOBS A LOOPBACK PAGE GETS ON CONNECT (goal/G41.33, the box's line 1; event.js, the
    // snapshot), the tree and presence as above.
    // Each kind of the node's own news once, as its own event (goal/G43.20), the contact job's presence above and not its
    // rows: a contact row is the one row that changed last, not the table; a face opened reads its relays and contacts as it
    // draws, and hears every change after (goal/G40.11).
    all.forEach(function (j) {
      if (j.id === 'spirit.fs' || j.id === 'spirit.contact') return;
      (j.kind === 'permanent' && typeof jobs.newsOf === 'function' ? jobs.newsOf(j) : [j]).forEach(function (one) { face.queue.push(priorityOf(one) || FACE_PRIORITY.app, { event: 'job-updated', data: one }); });
    });
  }

  function close(url) {
    const face = faces[url];
    if (!face) return;
    clearInterval(face.beating);
    delete faces[url];
    try { face.req.end(); } catch (e) { /* gone */ }
  }

  // A RELAY'S MEMBERSHIP EVENTS (goal/G30.15) reach a face from the node's dispatcher with every other relay event
  // (goal/G41.33): every face is a starred one now (goal/G43.18), so no second way here.
  return { request: request, open: open, close: close, sweepUploads: sweepUploads };
}

module.exports = {
  createFaceHome: createFaceHome, createFaceQueue: createFaceQueue, faceRefuses: faceRefuses, FACE_PRIORITY: FACE_PRIORITY, FACE_PIECE: FACE_PIECE,
};
