'use strict';



const auth = spirit.requireScript('spirit/relayAuth/script.js');
const relayUpload = spirit.requireScript('spirit/relayRequest/script.js').relayUpload;
const seal = spirit.requireScript('spirit/seal/script.js');
const nodeFs = require('fs');
const nodePath = require('path');
const limits = spirit.requireScript('spirit/limits/script.js');
const tempFolder = spirit.requireScript('spirit/tempFolder/script.js');
const fileSystem = spirit.requireScript('spirit/fs/fileSystem/script.js');

const FACE_PRIORITY = { fs: 2, presence: 3, app: 4, stats: 5 };
const FACE_PIECE = 64 * 1024;

function isCall(x) {
  return !!x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === 2 &&
    typeof x.call === 'string' && x.call !== '' && !!x.args && typeof x.args === 'object' && !Array.isArray(x.args);
}
const NEVER_ON_THE_FACE = ['spirit.contact.faceable'];
function faceRefuses(request) {
  const verb = String((request && request.call) || '');
  return NEVER_ON_THE_FACE.indexOf(verb) !== -1 ? verb + ' is never asked from a face' : '';
}

function createFaceQueue(sink, encode) {
  const outLine = typeof encode === 'function' ? encode : function (line) { return line; };
  let waiting = {};
  let busy = false;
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
  function beat(ms) {
    if (busy || anyWaiting() || Date.now() - wroteAt < ms) return false;
    return push(FACE_PRIORITY.stats, { event: 'beat', data: {} });
  }
  return { push: push, beat: beat };
}
const FACE_BEAT_MS = 1000;
const FACE_SLICE = 32;

function createFaceHome(opts) {
  const o = opts || {};
  const say = typeof o.log === 'function' ? o.log : function () {};
  const upload = o.upload || relayUpload;
  const jobs = o.jobs;
  const faces = Object.create(null);
  let presence = Object.create(null);

  function signed(url, id) {
    const me = o.identity();
    return {
      'x-spirit-from': me.publicKey,
      'x-spirit-sig': auth.sign(me.privateKey, auth.faceMessage(me.publicKey, o.relayKey(url) || '', id)),
    };
  }

  function answerInto(url, id) {
    let req = null;
    return {
      writeHead: function (status, headers) {
        const h = headers || {};
        req = upload(url, '/spirit', Object.assign(signed(url, id), {
          'x-spirit-call': 'spirit.relay.face.answer',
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

  const uploads = new Map();
  const UPLOAD_IDLE_MS = 60 * 60 * 1000;
  const UPLOAD_ID = /^[A-Za-z0-9_-]{8,64}$/;
  const nowMs = function () { return typeof o.now === 'function' ? o.now() : Date.now(); };
  function dropUpload(id) {
    const u = uploads.get(id);
    uploads.delete(id);
    if (u) { try { nodeFs.rmSync(u.dir || u.file, { recursive: true, force: true }); } catch (e) {  } }
  }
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
    if (u.written !== u.size) { try { nodeFs.rmSync(u.dir, { recursive: true, force: true }); } catch (e) {  } json(res, 400, { ok: false, code: 'bad-part', error: u.written + ' bytes came, ' + u.size + ' were named' }); return; }
    let out = null;
    try { out = typeof o.saveFrom === 'function' ? o.saveFrom(u.file, u.path) : { ok: false, reason: 'error' }; } catch (e) { out = { ok: false, reason: 'error' }; }
    try { nodeFs.rmSync(u.dir, { recursive: true, force: true }); } catch (e) {  }
    if (out && out.ok) json(res, 200, { ok: true });
    else json(res, out && out.reason === 'forbidden' ? 403 : 500, { ok: false, code: (out && out.reason) || 'error', reason: (out && out.reason) || 'error', error: 'not saved: ' + ((out && out.reason) || 'error') });
  }

  function faceIsHere(url) { return typeof o.faceSet === 'function' && o.faceSet(url) === true; }
  function faceIsOwned(url) { return typeof o.faceOwned === 'function' && o.faceOwned(url) === true; }

  function request(url, data) {
    const d = data || {};
    const id = String(d.id || '');
    if (!id) return;
    let r = {};
    try { r = typeof d.request === 'string' ? JSON.parse(d.request) : (d.request || {}); } catch (e) { r = {}; }
    if (!r || typeof r !== 'object' || Array.isArray(r)) r = {};
    let res = answerInto(url, id);
    if (!faceIsHere(url)) { json(res, 403, { ok: false, code: 'no-face-here', error: 'this node set no face on this relay' }); return; }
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
    if (r.keys === 1) {
      const self = o.identity() || {};
      json(res, 200, { publicKey: String(self.publicKey || ''), sealKey: String(self.sealPublicKey || ''), name: String(self.name || '') });
      return;
    }
    if (typeof r.get === 'string') { o.serveFile(r.get.replace(/^\/+/, ''), res); return; }
    if (r.upload && typeof r.upload === 'object') { uploadPart(r.upload, res); return; }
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

  function priorityOf(job) {
    if (!job) return 0;
    if (job.id === 'spirit.fs') return FACE_PRIORITY.fs;
    if (job.id === 'spirit' && job.data && job.data.stats) return FACE_PRIORITY.stats;
    if (job.id === 'spirit.contact') return FACE_PRIORITY.presence;
    if (/^spirit\.app\.[^.]+$/.test(String(job.id || '')) && (job.kind === 'server' || (job.app && typeof job.app === 'object'))) return FACE_PRIORITY.app;
    return 0;
  }
  function toFaces(priority, event) {
    Object.keys(faces).forEach(function (url) {
      if (!faceIsHere(url)) { close(url); say('face: ' + url + ' is no longer held, its stream is closed'); return; }
      if (!faceIsOwned(url)) return;
      if (faces[url].pending) faces[url].pending.push([priority, event]);
      else faces[url].queue.push(priority, event);
    });
  }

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
    const c = job && job.id === 'spirit.fs' && job.data ? job.data.command : null;
    if (c && c.path && !fileSystem.fileServable(String(c.path))) return;
    toFaces(priorityOf(job) || FACE_PRIORITY.app, { event: 'job-updated', data: job });
  }
  if (o.events && typeof o.events.subscribe === 'function') {
    o.events.subscribe(function (kind, data) {
      if (kind === 'job-updated') onJob(data);
      else if (kind === 'job-deleted' || kind === 'relay-event') toFaces(FACE_PRIORITY.app, { event: kind, data: data });
      else if (kind === 'spirit.peer') toFaces(FACE_PRIORITY.app, { event: kind, data: data });
      else if (kind === 'contact.rename' && data && data.key) toFaces(FACE_PRIORITY.presence, { event: 'contact.rename', data: data });
    }, { packets: 'none' });
  }

  function open(url, k) {
    close(url);
    if (!faceIsHere(url)) { say('face: ' + url + ' asked for a stream, and this node set no face there'); return; }
    if (!faceIsOwned(url)) { say('face: ' + url + ' asked for a stream, and that relay has no star: refused'); return; }
    const req = upload(url, '/spirit', Object.assign(signed(url, 'stream'), { 'x-spirit-call': 'spirit.relay.face.feed' }));
    if (!req) return;
    const key = String(k || '');
    const me = key ? o.identity() : null;
    const encode = key ? function (line) { return JSON.stringify(seal.seal(key, me.publicKey, key, line)); } : null;
    const face = { req: req, queue: createFaceQueue(req, encode), pending: [] };
    face.beating = setInterval(function () { if (faces[url] !== face) { clearInterval(face.beating); return; } if (faceIsOwned(url)) face.queue.beat(FACE_BEAT_MS); }, FACE_BEAT_MS / 4);
    if (typeof face.beating.unref === 'function') face.beating.unref();
    faces[url] = face;
    if (typeof req.on === 'function') {
      req.on('error', function (e) { say('face: the stream to ' + url + ' failed: ' + e.message); });
      req.on('close', function () { clearInterval(face.beating); if (faces[url] === face) { delete faces[url]; say('face: the stream to ' + url + ' ended'); } });
    }
    const all =(jobs && typeof jobs.listJobs === 'function') ? jobs.listJobs() : [];
    const fsJob = all.filter(function (j) { return j.id === 'spirit.fs'; })[0];
    if (fsJob) {
      const servable = fileSystem.fileServable;
      spirit.requireScript('spirit/fs/dataset/script.js').commands().forEach(function (command) {
        if (!servable(String(command.path))) return;
        face.pending.push([FACE_PRIORITY.fs, { event: 'job-updated', data: Object.assign({}, fsJob, { data: { command: command } }) }]);
      });
      face.pending.push([FACE_PRIORITY.fs, { event: 'job-updated', data: Object.assign({}, fsJob, { data: { treeComplete: true } }) }]);
    }
    const contact = all.filter(function (j) { return j.id === 'spirit.contact'; })[0];
    const table = contact && typeof jobs.newsOf === 'function' ? jobs.newsOf(contact).map(function (one) { return one.data; }).filter(function (d) { return d && d.presence; })[0] : null;
    const now = (table && table.presence) || {};
    presence = Object.assign(Object.create(null), now);
    Object.keys(now).forEach(function (key) {
      face.pending.push([FACE_PRIORITY.presence, { event: 'presence', data: { key: key, present: now[key].present === true, at: now[key].at } }]);
    });
    all.forEach(function (j) {
      if (j.id === 'spirit.fs' || j.id === 'spirit.contact') return;
      (j.kind === 'permanent' && typeof jobs.newsOf === 'function' ? jobs.newsOf(j) : [j]).forEach(function (one) { face.pending.push([priorityOf(one) || FACE_PRIORITY.app, { event: 'job-updated', data: one }]); });
    });
    drain(url, face);
  }

  function drain(url, face) {
    if (faces[url] !== face || !face.pending) return;
    face.pending.splice(0, FACE_SLICE).forEach(function (p) { face.queue.push(p[0], p[1]); });
    if (face.pending.length) { setImmediate(function () { drain(url, face); }); return; }
    face.pending = null;
  }

  function close(url) {
    const face = faces[url];
    if (!face) return;
    clearInterval(face.beating);
    delete faces[url];
    try { face.req.end(); } catch (e) {  }
  }

  return { request: request, open: open, close: close, sweepUploads: sweepUploads };
}

module.exports = {
  createFaceHome: createFaceHome, createFaceQueue: createFaceQueue, faceRefuses: faceRefuses, FACE_PRIORITY: FACE_PRIORITY, FACE_PIECE: FACE_PIECE,
};
