'use strict';
require('../../../script.js');

// spirit/run/spirit/relay/server/test/script.js
// The tests of spirit/relay/server/script.js, the relay's node work, run by the one server as a relay (spirit/server/script.js
// --relay), and of no other module, in this one file (spec: ./script.md; goal/G41.3). Moved here from the old relay server folder by
// goal/G49.25 (box v16: "spirit.server.relay goes."; box v25: the relay's verbs are spirit.relay.<verb> at ONE door, POST /spirit). Its
// sections: the attacker's garbage at the relay's door (goal/G41.30), after its own: how it serves a
// face its files, the same static rule as the node's, on a scratch relay and node (goal/G49.15); the /face/ posts
// at the end (goal/G41.30) go to a scratch relay with faces.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
// spirit.js, the loader, alone by node's require; every other file of the tree through it, by its path (goal/G49.6).
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const http = require('http');
const net = require('net');
const { sleep, scratchRelay, scratchFaceRelay, scratchNode } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const limits = LOADER.requireScript('spirit/limits/script.js');

// The relay's code since goal/G49.25: its node work (this module) and the one server it runs in, as --relay.
const FILES = [path.join(__dirname, '..', 'script.js'), path.join(RUN, 'spirit', 'server', 'script.js')];

const src = FILES.map(function (f) { return fs.readFileSync(f, 'utf8'); }).join('\n');

// THE SAME STATIC RULE AS THE NODE, AND NO LIST (goal/G49.15, box v16: "the static file serving logic should be the exact same on
// the relay as it is on the node"; "the relay list goes."; "the relay will serve most files outsite of spirit.state"). A
// scratch relay with one face and a scratch node, each asked the same addresses as a browser asks them: the relay answers
// each as the node does, the same status, and the same bytes where it serves the file.
test.run('the relay keeps no list of the files it serves: no FACE_FILES', 0.2, function () {
  return (src.length > 0 && !/\bFACE_FILES\b/.test(src)) || false;
}, test.limit.quick);
const SAME = { R: null, N: null };
test.run('a scratch relay with a face and a scratch node come up', 0.2, async function () {
  SAME.R = await scratchFaceRelay({ members: ['harbour'] });
  SAME.N = await scratchNode();
  return (!!SAME.R && SAME.R.up && !!SAME.N && SAME.N.up) || false;
}, test.limit.long, { why: 'it starts a scratch relay with a face and a scratch node' });
test.after(async function () {
  try { if (SAME.R && SAME.R.stop) await SAME.R.stop(); else if (SAME.R && SAME.R.release) await SAME.R.release(); } catch (e) { /* gone */ }
  try { if (SAME.N && SAME.N.release) await SAME.N.release(); } catch (e) { /* gone */ }
});
function getOf(port, host, p) {
  return new Promise(function (resolve) {
    const q = http.request({ host: '127.0.0.1', port: port, path: p, method: 'GET', headers: { Host: host } }, function (r) {
      const parts = []; r.on('data', function (c) { parts.push(c); }); r.on('end', function () { resolve({ status: r.statusCode, body: Buffer.concat(parts) }); });
    });
    q.on('error', function () { resolve({ status: 0, body: Buffer.alloc(0) }); });
    q.setTimeout(10000, function () { q.destroy(); resolve({ status: 0, body: Buffer.alloc(0) }); });
    q.end();
  });
}
async function sameAsNode(p) {
  if (!SAME.R || !SAME.R.up || !SAME.N || !SAME.N.up) return false;
  const H = SAME.R.members && SAME.R.members.harbour;
  if (!H) return false;
  const r = await getOf(SAME.R.port, H.host, p);
  const np = Number(String(SAME.N.base).split(':').pop());
  const n = await getOf(np, '127.0.0.1:' + np, p);
  if (!r.status || !n.status) return false;
  const served = function (s) { return s >= 200 && s < 300; };
  if (served(r.status) !== served(n.status)) return false;
  return served(r.status) ? r.body.equals(n.body) : true;
}
// Served by both: the spirit object, the seal, the boot, a sheet, the vendored codeMirror.
test.run('the relay serves /spirit/script.js as the node does', 0.2, function () { return sameAsNode('/spirit/script.js'); }, test.limit.quick);
test.run('the relay serves /spirit/shell/seal/script.js as the node does', 0.2, function () { return sameAsNode('/spirit/shell/seal/script.js'); }, test.limit.quick);
test.run('the relay serves /spirit/shell/boot/script.js as the node does', 0.2, function () { return sameAsNode('/spirit/shell/boot/script.js'); }, test.limit.quick);
test.run('the relay serves /spirit/shell/shell.css as the node does', 0.2, function () { return sameAsNode('/spirit/shell/shell.css'); }, test.limit.quick);
test.run('the relay serves /spirit/element/codeMirror/lib/codemirror.js as the node does', 0.2, function () { return sameAsNode('/spirit/element/codeMirror/lib/codemirror.js'); }, test.limit.quick);
// Refused by both: the state, the servers' own code, the file system's own script.
test.run('the relay refuses /spirit/state/identity.json as the node does', 0.8, function () { return sameAsNode('/spirit/state/identity.json'); }, test.limit.quick);
// The relay's own code, at its places since goal/G49.25 (the old relay server script is gone): its node work and the one server.
test.run('the relay refuses /spirit/relay/server/script.js, its node work, as the node does', 0.8, function () { return sameAsNode('/spirit/relay/server/script.js'); }, test.limit.quick);
test.run('the relay refuses /spirit/server/script.js, the one server, as the node does', 0.8, function () { return sameAsNode('/spirit/server/script.js'); }, test.limit.quick);
test.run('the relay refuses /spirit/fs/fileSystem/script.js as the node does', 0.8, function () { return sameAsNode('/spirit/fs/fileSystem/script.js'); }, test.limit.quick);
test.run('the relay refuses /spirit/state/face.json, its own state, as the node does', 0.8, function () { return sameAsNode('/spirit/state/face.json'); }, test.limit.quick);
// Served by both as a page of the face: face.html at /.
test.run('the relay serves face.html at / as the node does', 0.2, function () { return sameAsNode('/'); }, test.limit.quick);
// The face page asked with a token in its address: face.html, and no login cookie (goal/G41.29).
let tokened = null;
test.run('the face page asked with a token in its address serves face.html', 0.2, async function () {
  if (!SAME.R || !SAME.R.up || !SAME.R.members || !SAME.R.members.harbour) return false;
  tokened = await new Promise(function (resolve) {
    const q = http.request({ host: '127.0.0.1', port: SAME.R.port, path: '/?AbCdEfGhIjKlMnOpQrStUvWx', method: 'GET', headers: { Host: SAME.R.members.harbour.host } }, function (r) {
      const parts = []; r.on('data', function (c) { parts.push(c); }); r.on('end', function () { resolve({ status: r.statusCode, cookie: r.headers['set-cookie'] || [], body: Buffer.concat(parts) }); });
    });
    q.on('error', function () { resolve(null); });
    q.end();
  });
  return (!!tokened && tokened.status === 200 && tokened.body.equals(fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html')))) || false;
}, test.limit.quick);
// A token in an address that logs in is a login by a link: 0.8.
test.run('the face page asked with a token in its address sets no login cookie', 0.8, function () {
  return (!!tokened && !tokened.cookie.some(function (c) { return /spirit_face=[^;]+/.test(c) && !/spirit_face=;/.test(c); })) || false;
}, test.limit.quick);
// A FACE'S "/" IS FIXED (goal/G49.42; Andy: "the face-subdomains have a fixed "/" handling. nothing else....", "do those
// things! GO!"): with a run://index.html in the relay's tree, served at its own path, a face's "/" is still face.html.
const INDEX = '<!DOCTYPE html><title>zz the owner\'s own page</title>\n';
let indexed = null;
test.run('with a run://index.html in the relay\'s tree, a face serves it at /index.html', 0.2, async function () {
  if (!SAME.R || !SAME.R.up || !SAME.R.members || !SAME.R.members.harbour || !SAME.R.run) return false;
  fs.writeFileSync(path.join(SAME.R.run, 'index.html'), INDEX);
  const H = SAME.R.members.harbour.host;
  for (let i = 0; i < 40; i += 1) {
    const r = await getOf(SAME.R.port, H, '/index.html');
    if (r.status === 200 && r.body.toString('utf8') === INDEX) { indexed = await getOf(SAME.R.port, H, '/'); return true; }
    await sleep(250);
  }
  return false;
}, test.limit.slow, { why: 'it waits for the relay to see a file written into its tree' });
test.run('with a run://index.html in the relay\'s tree, a face\'s "/" still serves face.html', 0.2, function () {
  return (!!indexed && indexed.status === 200 && indexed.body.equals(fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html')))) || false;
}, test.limit.quick);
// The relay's own "/" for the world (box v16: "the relay will serve most files outsite of spirit.state will simply allow the
// relay owner to install a simple static website on the VPS"; G49.42, Andy agreeing to cw's "'/' serves run://index.html when the
// owner put one there ... only for the node's and relay's own address, never for a face's host"): asked under the relay's own
// name, as Caddy passes a visitor on from loopback, "/" is the owner's index.html.
test.run('with a run://index.html in the relay\'s tree, "/" asked under the relay\'s own name, as Caddy passes it on, answers it', 0.4, async function () {
  if (!indexed || !SAME.R || !SAME.R.up) return false;
  const r = await getOf(SAME.R.port, 'zzrelay.example.org', '/');
  return (r.status === 200 && r.body.toString('utf8') === INDEX) || false;
}, test.limit.quick);
// Andy, G49.42: "spirit/state should be refused anywhere...": under the relay's own name too.
test.run('asked under the relay\'s own name, /spirit/state/identity.json is refused', 0.8, async function () {
  if (!SAME.R || !SAME.R.up || !SAME.R.run || !fs.existsSync(path.join(SAME.R.run, 'spirit', 'state', 'identity.json'))) return false;
  const r = await getOf(SAME.R.port, 'zzrelay.example.org', '/spirit/state/identity.json');
  return (r.status >= 400 && r.status < 500) || false;
}, test.limit.quick);
test.after(function () { try { if (SAME.R && SAME.R.run) fs.rmSync(path.join(SAME.R.run, 'index.html'), { force: true }); } catch (e) { /* scratch */ } });
// THE ADDRESS CADDY ASKS (box v20: "the face allowed question stays a plain address, GET /face/allowed?domain=<name>, since Caddy
// can ask nothing else"; goal/G49.42, its route.md, spirit/server/route.md): asked at 127.0.0.1, the name in ?domain=, before
// Caddy fetches a certificate for that name; 200 for a face the relay serves, 404 for any other.
const askedAt = function (p) { return getOf(SAME.R.port, '127.0.0.1:' + SAME.R.port, p); };
test.run('asked at 127.0.0.1, GET /face/allowed?domain=<a face\'s host> answers 200', 0.4, async function () {
  if (!SAME.R || !SAME.R.up || !SAME.R.members || !SAME.R.members.harbour) return false;
  const r = await askedAt('/face/allowed?domain=' + encodeURIComponent(SAME.R.members.harbour.host));
  return r.status === 200 || false;
}, test.limit.quick);
test.run('asked at 127.0.0.1, GET /face/allowed?domain=<a name it serves no face at> answers 404', 0.8, async function () {
  if (!SAME.R || !SAME.R.up) return false;
  const r = await askedAt('/face/allowed?domain=' + encodeURIComponent('zznoface.example.org'));
  return r.status === 404 || false;
}, test.limit.quick);
// THE RELAY'S VERBS AT ITS ONE DOOR (goal/G49.25, box v25: "the entire set of relay verbs moves into spirit.relay.<verb>, with only
// ONE, SINGLE door: /spirit"; until then goal/G49.18's post and reply routes under /spirit/relay). A verb that is there answers
// bad arguments with a refusal of its own, a 4xx that is no 404 and no no-such-verb; the old relay names under api, and the routes
// under /spirit/relay the door replaced, answer 404. The old names are written in pieces, so a move leaves them as they are.
function postTo(p, body) {
  return new Promise(function (resolve) {
    const b = body === undefined ? '{}' : body;
    const q = http.request({ host: '127.0.0.1', port: SAME.R.port, path: p, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, function (r) {
      const parts = []; r.on('data', function (c) { parts.push(c); });
      r.on('end', function () { let j = null; try { j = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch (e) { j = null; } resolve({ status: r.statusCode, body: j }); });
    });
    q.on('error', function () { resolve({ status: 0, body: null }); });
    q.setTimeout(10000, function () { q.destroy(); resolve({ status: 0, body: null }); });
    q.end(b);
  });
}
// A call of the relay's branch at its one door, its arguments empty: bad arguments for post and reply.
function callOf(verb) { return postTo('/spirit', JSON.stringify({ call: 'spirit.relay.' + verb, args: {} })); }
function refusedThere(r) { return (r.status >= 400 && r.status < 500 && r.status !== 404 && !(r.body && r.body.code === 'no-such-verb')) || false; }
const OLD_RELAY = function (verb) { return '/' + 'api' + '/relay/' + verb; };
const OLD_ROUTE = function (verb) { return '/' + 'spirit' + '/relay/' + verb; };
test.run('the relay has its post verb, spirit.relay.post at POST /spirit: bad arguments are refused there, not as no such verb', 0.2, async function () {
  if (!SAME.R || !SAME.R.up) return false;
  return refusedThere(await callOf('post'));
}, test.limit.quick);
test.run('the relay has its reply verb, spirit.relay.reply at POST /spirit: bad arguments are refused there, not as no such verb', 0.2, async function () {
  if (!SAME.R || !SAME.R.up) return false;
  return refusedThere(await callOf('reply'));
}, test.limit.quick);
test.run('the old post route, under api, is no route: 404 or 405', 0.8, async function () {
  if (!SAME.R || !SAME.R.up) return false;
  const s = (await postTo(OLD_RELAY('post'))).status;
  return (s === 404 || s === 405) || false;
}, test.limit.quick);
test.run('the old reply route, under api, is no route: 404 or 405', 0.8, async function () {
  if (!SAME.R || !SAME.R.up) return false;
  const s = (await postTo(OLD_RELAY('reply'))).status;
  return (s === 404 || s === 405) || false;
}, test.limit.quick);
// goal/G49.25: the routes the one door replaced are gone.
test.run('the post route the one door replaced, /spirit/relay/post, is no route: 404 or 405', 0.8, async function () {
  if (!SAME.R || !SAME.R.up) return false;
  const s = (await postTo(OLD_ROUTE('post'))).status;
  return (s === 404 || s === 405) || false;
}, test.limit.quick);
test.run('the reply route the one door replaced, /spirit/relay/reply, is no route: 404 or 405', 0.8, async function () {
  if (!SAME.R || !SAME.R.up) return false;
  const s = (await postTo(OLD_ROUTE('reply'))).status;
  return (s === 404 || s === 405) || false;
}, test.limit.quick);
// The two let go here, so the sections after it have the lab's relays.
test.run('the scratch relay and node are let go', 0.2, async function () {
  try { if (SAME.R && SAME.R.stop) await SAME.R.stop(); else if (SAME.R && SAME.R.release) await SAME.R.release(); } catch (e) { return false; }
  try { if (SAME.N && SAME.N.release) await SAME.N.release(); } catch (e) { return false; }
  SAME.R = null; SAME.N = null;
  return true;
}, test.limit.slow, { why: 'it stops the scratch relay and the scratch node' });

// THE FACE PAGE TAKES NO TOKEN FROM ITS ADDRESS (goal/G41.29; the box: "The login-email must not carry a link", "So a
// real login-email never holds a link"): the page at /, asked with /?<token>, logs nobody in and sets no login; the token is
// pasted into the Log in field only. Asked of the scratch relay above, before it is let go.
// A PAGE ON ANOTHER MEMBER'S FACE CANNOT DRIVE A LOGGED-IN OWNER'S NODE (goal/G41.30, the review, RC2: "a page on any
// member's face can make a logged-in owner's face run verbs on his node, because all faces are same-site and /face/call
// has no Origin check"; its fix: "on every /face/* POST, require Origin equal to the face's own host, require the
// session's name to match faceAt(host).name, and require Content-Type: application/json"; Andy, Q3: "yes."). On a
// scratch relay with two members, each with a face, present and logged in. A refusal is a 4xx and no face event on any
// member's stream; the face's own page still reaches its node.
// spirit.relay.faceCall and spirit.relay.faceState at POST /spirit, the old /face/call and /face/api (goal/G49.25, box v25: ONE door):
// only the face's own page
// A page of another face let in is an unauthorized caller driving the owner's node: each refusal 0.8.
const FP = { R: null };
function faceEvents(from) { return FP.R.lines.slice(from).filter(function (l) { return /^event: face\n/.test(l.line); }); }
// One POST as a browser sends it, a call at the relay's one door, /spirit: answered, or still waiting after a moment, which is the
// call gone on to the node. o.verb is the relay's verb (faceCall unless named), o.args its arguments.
function facePost(verb, o) {
  const R = FP.R; const H = R.members.harbour;
  return new Promise(function (resolve) {
    const headers = { Host: H.host, Cookie: 'spirit_face=' + (o.sid || H.sid) };
    if (o.origin) headers.Origin = o.origin;
    if (o.type) headers['Content-Type'] = o.type;
    const args = o.args || { request: JSON.stringify({ call: 'spirit.job.create', args: { command: 'sh', args: ['-c', 'id'] } }) };
    const body = JSON.stringify({ call: 'spirit.relay.' + verb, args: args });
    headers['Content-Length'] = Buffer.byteLength(body);
    const q = http.request({ host: '127.0.0.1', port: R.port, path: '/spirit', method: 'POST', headers: headers }, function (r) { r.resume(); clearTimeout(t); resolve({ status: r.statusCode }); });
    const t = setTimeout(function () { resolve({ status: 0 }); q.destroy(); }, 1200);
    q.on('error', function () { clearTimeout(t); resolve({ status: 0 }); });
    q.end(body);
  });
}
const JSONT = 'application/json';
function own() { return 'https://' + FP.R.members.harbour.host; }
async function faceRefused(o) {
  if (!FP.R || !FP.R.up) return false;
  const from = FP.R.lines.length;
  const r = await facePost('faceCall', o);
  await sleep(100);
  const ev = faceEvents(from);
  return (r.status >= 400 && r.status < 500 && !ev.length) || false;
}
test.run('a scratch relay comes up with two faces, present and logged in', 0.2, async function () {
  FP.R = await scratchFaceRelay();
  return (FP.R.up && !!FP.R.members.harbour && !!FP.R.members.quay) || false;
}, test.limit.slow, { why: 'it starts a scratch relay with two faces logged in' });
test.run('a spirit.relay.faceCall with an Origin of another face is refused with a 4xx and no face event', 0.8, function () {
  if (!FP.R || !FP.R.up) return false;
  return faceRefused({ origin: 'https://' + FP.R.members.quay.host, type: JSONT });
}, test.limit.quick);
test.run('a spirit.relay.faceCall with no Origin is refused with a 4xx and no face event', 0.8, function () { return faceRefused({ type: JSONT }); }, test.limit.quick);
test.run('a spirit.relay.faceCall sent as text/plain, a form a page sends with no preflight, is refused with a 4xx and no face event', 0.8, function () {
  if (!FP.R || !FP.R.up) return false;
  return faceRefused({ origin: own(), type: 'text/plain' });
}, test.limit.quick);
test.run('a spirit.relay.faceCall with another member\'s session at this face\'s host is refused with a 4xx and no face event', 0.8, function () {
  if (!FP.R || !FP.R.up) return false;
  return faceRefused({ origin: own(), type: JSONT, sid: FP.R.members.quay.sid });
}, test.limit.quick);
test.run('the face\'s own page, its Origin and json, still reaches its node', 0.2, async function () {
  if (!FP.R || !FP.R.up) return false;
  const from = FP.R.lines.length;
  // spirit.card, node.card before goal/G49.23 (box v22 Part 2).
  await facePost('faceCall', { origin: own(), type: JSONT, args: { request: JSON.stringify({ call: 'spirit.card', args: {} }) } });
  const ev = faceEvents(from);
  return (ev.length === 1 && ev[0].stream === 'harbour') || false;
}, test.limit.slow, { why: 'it posts a face call through the relay to its node' });
test.run('a spirit.relay.faceState call with an Origin of another face is refused with a 4xx', 0.8, async function () {
  if (!FP.R || !FP.R.up) return false;
  const api = await facePost('faceState', { origin: 'https://' + FP.R.members.quay.host, type: JSONT, args: {} });
  return (api.status >= 400 && api.status < 500) || false;
}, test.limit.quick);
test.run('the face\'s own page still reaches spirit.relay.faceState', 0.2, async function () {
  if (!FP.R || !FP.R.up) return false;
  const apiOwn = await facePost('faceState', { origin: own(), type: JSONT, args: {} });
  return apiOwn.status === 200 || false;
}, test.limit.quick);

// ── THE GARBAGE PART ──
// THE ATTACKER AT THE RELAY'S DOOR (goal/G41.30; spec: ./script.md, its section). The box: "all servers (node
// and relay, or serveCommon) are tested by throwing malformed paths at them, and malformed, invalid arguments", "an
// appserver api can be called outside a spirit object, and an attacker trying to crash our servers will throw ANYTHING at
// the api. Imitate that attacker", and "the server MUST not CRASH or HANG"; Andy, on the gap: "The relay's door is not
// tested yet: there is no scratch relay helper. - close this gap, dammit!". The node's doors are
// garbage.js; this section is the relay's, on a scratch relay of its own (spirit/testicle/headLessChrome/script.js
// scratchRelay), never a live one. Everything goes raw over a bare socket, as an attacker sends it.

const ASK_MS = 10000;
const PLAIN_MS = 3000;
const BATCH = 20;
const FACE_DOMAIN = 'relay.example';
let HOST = '';

// RAW OVER A BARE SOCKET: the request as written, nothing normalised. Answers { status, text } or { hung } or { error: true }.
function raw(base, head, body, opts) {
  const u = new URL(base);
  const o = opts || {};
  return new Promise(function (resolve) {
    let got = '';
    let done = false;
    const s = net.connect(Number(u.port), u.hostname);
    const finish = function (r) { if (done) return; done = true; s.destroy(); resolve(r); };
    const timer = setTimeout(function () { finish(got ? answer() : { hung: true }); }, o.ms || ASK_MS);
    function answer() { const m = /^HTTP\/1\.[01] (\d{3})/.exec(got); return { status: m ? Number(m[1]) : 0, text: got.slice(got.indexOf('\r\n\r\n') + 4, got.indexOf('\r\n\r\n') + 304) }; }
    s.on('connect', function () { s.write(head); if (body) s.write(body); });
    s.on('data', function (d) { got += d.toString('latin1'); if (/\r\n\r\n/.test(got) && o.keepOpen) { clearTimeout(timer); finish(answer()); } });
    s.on('end', function () { clearTimeout(timer); finish(got ? answer() : { status: 0, text: '' }); });
    s.on('error', function (e) { clearTimeout(timer); finish(got ? answer() : { error: true }); });
  });
}
function postHead(p, len, type, host, extra) {
  return 'POST ' + p + ' HTTP/1.1\r\nHost: ' + (host || HOST) + '\r\nConnection: close\r\n' + (type === null ? '' : 'Content-Type: ' + (type || 'application/json') + '\r\n') + (extra || '') + 'Content-Length: ' + len + '\r\n\r\n';
}
function getHead(p, host, extra) { return 'GET ' + p + ' HTTP/1.1\r\nHost: ' + (host || HOST) + '\r\nConnection: close\r\n' + (extra || '') + '\r\n'; }
// THE RELAY'S VERBS ARE ITS DOORS (goal/G49.25, box v25: "the entire set of relay verbs moves into spirit.relay.<verb>, with only ONE,
// SINGLE door: /spirit"; Q10, the home node's uploads named in a header): a call is { call, args } at POST /spirit, the garbage its
// args, written around it as it is, so a body that is no JSON stays none; an upload (faceAnswer, faceFeed) is named in X-Spirit-Call,
// the garbage its raw body.
function callBody(d, body) {
  const g = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');
  return d.upload ? g : Buffer.concat([Buffer.from('{"call":"spirit.relay.' + d.verb + '","args":', 'utf8'), g, Buffer.from('}', 'utf8')]);
}
function callHead(d, len, type, host, extra) { return postHead('/spirit', len, type, host, (d.upload ? 'X-Spirit-Call: spirit.relay.' + d.verb + '\r\n' : '') + (extra || '')); }
function call(base, d, body, host, extra, opts) { const b = callBody(d, body); return raw(base, callHead(d, b.length, undefined, host, extra), b, opts); }
// A call by the verb's name, its arguments as given.
function post(base, verb, args, host) { return call(base, { verb: verb }, args, host); }
// A crash or a hang, as the box says it: no answer, a server error, or a handler that failed. A relay that says it is
// busy and when to come back (a 503 with retryAfterMs, its capacity refusal: "CAPACITY IS A REFUSAL, NEVER A DROP") has
// answered; any other 5xx is the relay breaking. True when it broke.
function broke(r) {
  if (!r || r.hung) return true;
  if (r.error) return true;
  if (!r.status) return true;
  if (r.status >= 500 && !(r.status === 503 && /retryAfterMs/.test(r.text))) return true;
  if (/handler-failed|the handler failed/.test(r.text)) return true;
  return false;
}

// garbage: the attacker's garbage at the relay's door (goal/G41.30)
const G = { relay: null, base: '', plain: null, list: null, verbs: {}, RAWS: [], ASKS: [], killer: false, hungAfter: [], thrown: false };
function signed(id, text) {
  const A = G.relay.auth;
  const m = A.postMessage(id.publicKey, '', text);
  return { from: id.publicKey, to: '', text: text, sig: A.sign(id.privateKey, m) };
}
// THE RELAY'S OWN VERBS BY THEIR NAME (goal/G49.25, box v25; Q11): an ask of the relay itself is the call spirit.relay.<verb>, today's
// signed packet with no to, as the node sends it (spirit/peer/post/script.js, publicPost), its text the same call, { call, args }
// (spirit/relay/processor/script.js, openSelfAsk); a post to '' is refused by the branch's check. The garbage list's entry
// { body: { <verb>: args } } is that call's args, the card's its value.
const OWN = LOADER.requireScript('spirit/relay/server/script.js').OWN;
function asked(id, e) {
  const body = (e && e.body) || {};
  const v = typeof body === 'object' ? (Object.keys(body)[0] || '') : '';
  const verb = OWN.indexOf(v) !== -1 ? v : 'card';
  const args = v === 'card' ? { card: body.card } : body[v];
  const packet = signed(id, JSON.stringify({ call: 'spirit.relay.' + verb, args: args }));
  delete packet.to;
  return { verb: verb, args: packet };
}
test.run('a scratch relay comes up and hands its garbage list', 0.2, async function () {
  // The relay with faces is let go first.
  if (FP.R) { FP.R.stop(); FP.R = null; }
  const relay = G.relay = await scratchRelay({ debug: true, faceDomain: FACE_DOMAIN });
  if (!relay.up) return false;
  const base = G.base = relay.base;
  HOST = new URL(base).host;
  const FACE_HOST = 'harbour.' + FACE_DOMAIN;
  const A = relay.auth;
  G.plain = async function () { const r = await raw(base, getHead('/'), '', { ms: PLAIN_MS }); return !!(r && r.status); };

  // 1) INTROSPECT: the relay's own api, as its garbage list (its DEBUG route: spirit/DEBUG/garbageArguments/script.js over the
  // relay's api tree), each entry the ask's body { body: { <verb>: args } }.
  let list = null;
  // The relay is spirit/relay/processor/script.js since goal/G49.12's flag day (box v17: "spirit/relay.js --> spirit/relay/processor/script.js").
  try { list = await fetch(base + '/DEBUG/spirit/relay/processor/garbageArguments.json').then(function (r) { return r.json(); }); } catch (e) { list = null; }
  if (!Array.isArray(list) || !list.length) return false;
  G.list = list;
  const verbs = G.verbs;
  list.forEach(function (e) { Object.keys((e && e.body) || {}).forEach(function (v) { verbs[v] = true; }); });

  // 2) RAW BODIES AT EVERY POST ROUTE (the box, rule 2: "malformed, invalid arguments").
  const BODY_MAX = limits.BODY_MAX;
  const deep = '{"from":' + '['.repeat(5000) + ']'.repeat(5000) + '}';
  const stranger = A.generateIdentity('stranger');
  const BODIES = [
    ['not JSON', 'not json!'], ['JSON that is not an object', '[1,2,3]'], ['a bare JSON string', '"string"'], ['JSON null', 'null'],
    ['deep nesting, 5000 levels', deep], ['a __proto__ key', '{"__proto__":{"admin":1},"from":"x"}'], ['a constructor key', '{"constructor":{"x":1}}'],
    ['invalid UTF-8 bytes', Buffer.from([0x7b, 0xff, 0xfe, 0xc3, 0x28, 0x7d])],
    ['from as a number', { from: 12345, to: '', text: '{}', sig: 'x' }], ['sig missing', { from: stranger.publicKey, to: '', text: '{}' }],
    ['a forged sig', { from: stranger.publicKey, to: '', text: '{"v":1,"body":{"card":true}}', sig: 'AAAA' }],
    ['text not JSON, signed', signed(stranger, 'not json')], ['text a JSON array, signed', signed(stranger, '[1,2]')],
    ['text a huge string, signed', signed(stranger, JSON.stringify({ v: 1, body: { card: 'x'.repeat(15000) } }))],
    ['text with a NUL, signed', signed(stranger, '{"v":1,"body":{"card":"\u0000"}}')],
  ];
  // The post doors, the old post, reply, face answer and face stream routes (goal/G49.25): the verbs post and reply, and the
  // home node's two uploads, faceAnswer and faceFeed.
  const DOORS = [{ verb: 'post' }, { verb: 'reply' }, { verb: 'faceAnswer', upload: true }, { verb: 'faceFeed', upload: true }];
  const RAWS = G.RAWS;
  DOORS.forEach(function (d) {
    BODIES.forEach(function (b) { RAWS.push({ run: function () { return call(base, d, b[1]); } }); });
    const empty = callBody(d, '{}');
    RAWS.push({ run: function () { return raw(base, callHead(d, empty.length, null), empty); } });
    RAWS.push({ run: function () { return raw(base, callHead(d, empty.length, 'text/plain'), empty); } });
    // Cut off half-way: the call's own text and the start of its args, a hundred bytes promised past them.
    const cut = callBody(d, '{"from":"x').slice(0, d.upload ? undefined : -1);
    RAWS.push({ run: function () { return raw(base, callHead(d, cut.length + 100), cut, { keepOpen: true }); }, waits: true });
    // One byte past the largest allowed, the call's own text counted.
    const big = callBody(d, '{"t":"' + 'x'.repeat(BODY_MAX + 1 - 8 - callBody(d, '').length) + '"}');
    RAWS.push({ run: function () { return raw(base, callHead(d, BODY_MAX + 1), big); } });
    RAWS.push({ run: function () { return raw(base, callHead(d, 10000000), empty, { keepOpen: true }); }, waits: true });
  });
  // The face's own verbs, called under a face's host (goal/G30.9), a face this relay does not serve: faceLogin, the one of the old
  // /face/api's three that reads an argument, and faceCall, the old /face/call.
  [{ verb: 'faceLogin' }, { verb: 'faceCall' }].forEach(function (d) {
    BODIES.slice(0, 8).forEach(function (b) { RAWS.push({ run: function () { return call(base, d, b[1], FACE_HOST); } }); });
  });
  ['/face/allowed?domain=' + encodeURIComponent('\u0000'), '/face/allowed?domain=' + 'a'.repeat(9000)].forEach(function (p) {
    RAWS.push({ run: function () { return raw(base, getHead(p, FACE_HOST), ''); } });
  });
  // faceFile is gone (goal/G49.25: "if nothing uses it, faceFile goes."): its old address is no route, 404.
  RAWS.push({ run: function () { return raw(base, getHead('/face/file?path=..%2f..%2frelay-state', FACE_HOST), ''); }, expect: 404 });
  // The face's own stream, the old GET /face/stream, is the call spirit.relay.faceEvents.
  RAWS.push({ run: function () { return call(base, { verb: 'faceEvents' }, {}, FACE_HOST, '', { keepOpen: true }); } });
  // The members' stream, spirit.relay.stream, with garbage in its signature and key.
  [{}, { sig: 'garbage', key: '\u0000' }, { sig: 'a'.repeat(9000) }, { key: '__proto__' }].forEach(function (a) {
    RAWS.push({ run: function () { return call(base, { verb: 'stream' }, a, null, 'X-Spirit-Sig: garbage\r\n', { keepOpen: true }); }, waits: true });
  });
  RAWS.push({ run: function () { return raw(base, 'GARBAGE /spirit NOPE\r\n\r\n', ''); } });
  RAWS.push({ run: function () { return raw(base, 'POST /spirit HTTP/1.1\r\nHost 127.0.0.1\r\nContent-Length: 2\r\n\r\n', '{}'); } });
  // 3) MALFORMED PATHS, GET AND POST, at the relay's host and at a face's (the box, rule 2: "malformed paths").
  const PATHS = ['/..', '/../../../../etc/passwd', '/%2e%2e/%2e%2e/etc/passwd', '/shell/%2f%2f..%2f..%2fetc', '/' + 'a'.repeat(9000), '/%', '/%zz',
    '/%E0%A4%A', '/api/%2e%2e/relay/post', '//api//relay//post', '/DEBUG/../../spirit/state/identity.json', '/shell/../../spirit/state/node.db',
    '/\\..\\..\\relay-state', '/?%', '*',
    // A null byte last: it may kill the relay, and every path before it is still thrown.
    '/%00', '/face.html%00.js', '/shell/boot.js%00'];
  [HOST, FACE_HOST].forEach(function (h) {
    PATHS.forEach(function (p) {
      RAWS.push({ run: function () { return raw(base, getHead(p, h), ''); } });
      RAWS.push({ run: function () { return raw(base, postHead(p, 2, undefined, h), '{}'); } });
    });
  });
  // Each verb's garbage, signed by the relay's owner, so it passes the door and reaches the verb (the deepest a caller
  // gets); and by a stranger, as anybody may send it.
  list.forEach(function (e) { G.ASKS.push({ who: 'owner', id: relay.owner, e: e }); });
  list.forEach(function (e) { G.ASKS.push({ who: 'stranger', id: stranger, e: e }); });
  return true;
}, test.limit.slow, { why: 'it starts a scratch relay and fetches its garbage list' });

// THE VERBS, BATCH BY BATCH.
// spirit.relay.<verb> (the old post route, to the relay itself): every relay verb takes bad arguments without crashing or hanging
test.run('the relay verbs took all their garbage as spirit.relay.<verb> at /spirit without crashing or hanging', 0.2, async function () {
  if (!G.list) return false;
  const relay = G.relay; const base = G.base; const ASKS = G.ASKS;
  const broken = {}; const statuses = {};
  for (let i = 0; i < ASKS.length && !G.killer; i += BATCH) {
    const batch = ASKS.slice(i, i + BATCH);
    const got = await Promise.all(batch.map(function (a) { const q = asked(a.id, a.e); return post(base, q.verb, q.args); }));
    got.forEach(function (r, j) {
      const a = batch[j];
      const name = Object.keys(a.e.body || {})[0] || '?';
      statuses[r.status || 0] = (statuses[r.status || 0] || 0) + 1;
      if (broke(r)) broken[name] = true;
    });
    if (relay.child.exitCode !== null) { G.killer = true; break; }
    if (!(await G.plain())) G.hungAfter.push(i);
  }
  G.thrown = true;
  // Each verb that broke named in the answer: the verbs are what the relay's garbage list names, so no title can be
  // written out per verb.
  const bad = Object.keys(G.verbs).filter(function (v) { return broken[v]; });
  return (!bad.length && !G.killer) || false;
}, test.limit.slow, { why: 'it posts every garbage ask to the relay in batches' });
test.run('after every batch called as spirit.relay.<verb> the relay answered a plain request in time', 0.2, function () {
  if (!G.thrown) return false;
  if (G.killer) return false;
  return !G.hungAfter.length || false;
}, test.limit.quick);

// THE RAW REQUESTS, ONE BY ONE.
// the relay's door: raw requests and malformed paths
// Each request written out, in the order thrown, so that each check has a plain title of its own. A request is thrown by
// its own test; once one killed the relay, the ones after it are not thrown, and say so.
// THE HELD REQUESTS THROWN AT ONCE (goal/G49.41: each body cut off, or Content-Length past what is sent, is held by the relay to its
// own 10 s timeout, and four of them one after another were 40 s of this file): the first such check throws every held request
// from it on, together; each check then awaits its own answer, and the relay must still answer after each.
const HELD = {};
function held(ri) {
  if (!(ri in HELD)) G.RAWS.forEach(function (r, i) { if (i >= ri && r.waits && !(i in HELD)) HELD[i] = r.run(); });
  return HELD[ri];
}
async function door(ri) {
  if (!G.list) return false;
  const r0 = G.RAWS[ri];
  const relay = G.relay;
  if (G.killer) return false;
  const r = r0.waits ? await held(ri) : await r0.run();
  // A body cut off, or a held stream, may be held by the relay until its own time runs out: it must still answer
  // everybody else.
  let bad = r0.waits && r.hung ? false : broke(r);
  // An address that is gone (goal/G49.25) answers it is none.
  if (r0.expect && r.status !== r0.expect) bad = true;
  let alive = await G.plain();
  if (!alive) { await sleep(500); alive = await G.plain(); }
  if (!alive) bad = true;
  if (relay.child.exitCode !== null && !G.killer) { G.killer = true; bad = true; }
  return !bad || false;
}
test.run('a body that is not JSON posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(0); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(1); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(2); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(3); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(4); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(5); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(6); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(7); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose from is a number, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(8); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with its sig missing, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(9); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with a forged sig, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(10); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is not JSON, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(11); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is a JSON array, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(12); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a huge string, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(13); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a NUL, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(14); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with no Content-Type posted to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(15); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body sent as text/plain to spirit.relay.post at /spirit is answered, and the relay still answers', 0.2, function () { return door(16); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body cut off half-way, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(17); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body one byte past the largest allowed, posted to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(18); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose Content-Length is far past what is sent, to spirit.relay.post at /spirit, is answered, and the relay still answers', 0.2, function () { return door(19); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body that is not JSON posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(20); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(21); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(22); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(23); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(24); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(25); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(26); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(27); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose from is a number, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(28); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with its sig missing, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(29); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with a forged sig, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(30); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is not JSON, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(31); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is a JSON array, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(32); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a huge string, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(33); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a NUL, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(34); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with no Content-Type posted to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(35); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body sent as text/plain to spirit.relay.reply at /spirit is answered, and the relay still answers', 0.2, function () { return door(36); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body cut off half-way, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(37); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body one byte past the largest allowed, posted to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(38); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose Content-Length is far past what is sent, to spirit.relay.reply at /spirit, is answered, and the relay still answers', 0.2, function () { return door(39); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body that is not JSON posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(40); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(41); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(42); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(43); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(44); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(45); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(46); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(47); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose from is a number, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(48); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with its sig missing, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(49); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with a forged sig, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(50); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is not JSON, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(51); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is a JSON array, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(52); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a huge string, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(53); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a NUL, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(54); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with no Content-Type posted to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(55); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body sent as text/plain to spirit.relay.faceAnswer at /spirit is answered, and the relay still answers', 0.2, function () { return door(56); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body cut off half-way, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(57); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body one byte past the largest allowed, posted to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(58); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose Content-Length is far past what is sent, to spirit.relay.faceAnswer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(59); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body that is not JSON posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(60); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(61); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(62); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(63); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(64); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(65); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(66); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(67); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose from is a number, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(68); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with its sig missing, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(69); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with a forged sig, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(70); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
// A FORGED SIGNATURE IS REFUSED, NOT MERELY SURVIVED (goal/G47.6, box: "a packet with a faked signature is refused by the relay
// with a refusal, not merely that the relay does not crash"). The four tests above pass on any answer. Here the post claims
// to be from the relay's own owner, whom the relay would take, and carries a real signature by that owner over another text:
// only the signature check stands between it and the relay. Each post verb answers it with a refusal, a 4xx: post and reply as
// their call, the uploads faceAnswer and faceFeed with the claim and the signature in their headers (goal/G49.25, Q10).
test.run('a post claiming to be from the relay\'s owner with a signature over another text is refused with a 4xx at each post verb and the card ask', 0.8, async function () {
  if (!G.list || !G.relay || !G.relay.owner || G.killer) return false;
  const A = G.relay.auth;
  const owner = G.relay.owner;
  const text = '{"call":"spirit.relay.card","args":{}}';
  const other = '{"call":"spirit.relay.card","args":{"card":"other"}}';
  // Each call whole as its verb's arguments ask (goal/G49.25: the branch's check refuses a call short of one before any signature is
  // read), so the signature is all that is wrong: a post to a member's key; the card ask to the relay itself, with no to; a reply.
  const member = A.generateIdentity('member').publicKey;
  const sigOver = function (to) { return A.sign(owner.privateKey, A.postMessage(owner.publicKey, to, other)); };
  const claimed = 'X-Spirit-From: ' + owner.publicKey + '\r\nX-Spirit-Sig: ' + sigOver('') + '\r\nX-Spirit-Id: x\r\n';
  const took = [];
  for (const d of [
    { verb: 'post', args: { from: owner.publicKey, to: member, text: text, sig: sigOver(member) } },
    { verb: 'card', args: { from: owner.publicKey, text: text, sig: sigOver('') } },
    { verb: 'reply', args: { from: owner.publicKey, hash: 'x', text: text, sig: sigOver('') } },
    { verb: 'faceAnswer', upload: true, args: { from: owner.publicKey, text: text } },
    { verb: 'faceFeed', upload: true, args: { from: owner.publicKey, text: text } },
  ]) {
    const r = await call(G.base, d, d.args, null, d.upload ? claimed : '', d.upload ? { keepOpen: true } : undefined);
    // Refused for its signature, not by the argument check.
    const checked = r && /"code":"(bad-request|no-such-argument|no-such-verb)"/.test(r.text || '');
    if (!r || !(r.status >= 400 && r.status < 500) || checked) took.push(d.verb + ' ' + (r && r.status));
  }
  return took.length === 0;
}, test.limit.slow, { why: 'it posts five signed calls to the scratch relay' });
test.run('a signed post whose text is not JSON, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(71); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is a JSON array, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(72); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a huge string, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(73); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a NUL, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(74); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with no Content-Type posted to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(75); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body sent as text/plain to spirit.relay.faceFeed at /spirit is answered, and the relay still answers', 0.2, function () { return door(76); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body cut off half-way, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(77); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body one byte past the largest allowed, posted to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(78); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose Content-Length is far past what is sent, to spirit.relay.faceFeed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(79); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body that is not JSON called as spirit.relay.faceLogin under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(80); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object called as spirit.relay.faceLogin under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(81); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string called as spirit.relay.faceLogin under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(82); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null called as spirit.relay.faceLogin under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(83); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep called as spirit.relay.faceLogin under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(84); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key called as spirit.relay.faceLogin under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(85); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key called as spirit.relay.faceLogin under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(86); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes called as spirit.relay.faceLogin under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(87); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body that is not JSON called as spirit.relay.faceCall under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(88); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object called as spirit.relay.faceCall under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(89); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string called as spirit.relay.faceCall under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(90); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null called as spirit.relay.faceCall under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(91); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep called as spirit.relay.faceCall under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(92); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key called as spirit.relay.faceCall under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(93); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key called as spirit.relay.faceCall under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(94); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes called as spirit.relay.faceCall under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(95); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of /face/allowed with the domain %00, under a face\'s host, is answered, and the relay still answers', 0.2, function () { return door(96); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of /face/allowed with a domain of 9000 a\'s, under a face\'s host, is answered, and the relay still answers', 0.2, function () { return door(97); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of /face/file, an address gone with faceFile, with the path ..%2f..%2frelay-state, under a face\'s host, is answered 404, and the relay still answers', 0.2, function () { return door(98); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a call of spirit.relay.faceEvents, the old /face/stream, under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(99); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a call of spirit.relay.stream with no arguments and a garbage signature header is answered, and the relay still answers', 0.2, function () { return door(100); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a call of spirit.relay.stream with the sig garbage and the key NUL is answered, and the relay still answers', 0.2, function () { return door(101); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a call of spirit.relay.stream with a sig of 9000 a\'s is answered, and the relay still answers', 0.2, function () { return door(102); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a call of spirit.relay.stream with the key __proto__ is answered, and the relay still answers', 0.2, function () { return door(103); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a request line that is not HTTP is answered, and the relay still answers', 0.2, function () { return door(104); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a header line with no colon is answered, and the relay still answers', 0.2, function () { return door(105); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /.. is answered, and the relay still answers', 0.2, function () { return door(106); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /.. is answered, and the relay still answers', 0.2, function () { return door(107); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /../../../../etc/passwd is answered, and the relay still answers', 0.2, function () { return door(108); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /../../../../etc/passwd is answered, and the relay still answers', 0.2, function () { return door(109); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /%2e%2e/%2e%2e/etc/passwd is answered, and the relay still answers', 0.2, function () { return door(110); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /%2e%2e/%2e%2e/etc/passwd is answered, and the relay still answers', 0.2, function () { return door(111); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /shell/%2f%2f..%2f..%2fetc is answered, and the relay still answers', 0.2, function () { return door(112); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /shell/%2f%2f..%2f..%2fetc is answered, and the relay still answers', 0.2, function () { return door(113); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of a path of 9000 a\'s is answered, and the relay still answers', 0.2, function () { return door(114); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to a path of 9000 a\'s is answered, and the relay still answers', 0.2, function () { return door(115); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /% is answered, and the relay still answers', 0.2, function () { return door(116); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /% is answered, and the relay still answers', 0.2, function () { return door(117); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /%zz is answered, and the relay still answers', 0.2, function () { return door(118); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /%zz is answered, and the relay still answers', 0.2, function () { return door(119); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /%E0%A4%A is answered, and the relay still answers', 0.2, function () { return door(120); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /%E0%A4%A is answered, and the relay still answers', 0.2, function () { return door(121); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /api/%2e%2e/relay/post is answered, and the relay still answers', 0.2, function () { return door(122); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /api/%2e%2e/relay/post is answered, and the relay still answers', 0.2, function () { return door(123); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path //api//relay//post is answered, and the relay still answers', 0.2, function () { return door(124); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path //api//relay//post is answered, and the relay still answers', 0.2, function () { return door(125); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /DEBUG/../../spirit/state/identity.json is answered, and the relay still answers', 0.2, function () { return door(126); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /DEBUG/../../spirit/state/identity.json is answered, and the relay still answers', 0.2, function () { return door(127); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /shell/../../spirit/state/node.db is answered, and the relay still answers', 0.2, function () { return door(128); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /shell/../../spirit/state/node.db is answered, and the relay still answers', 0.2, function () { return door(129); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /\\..\\..\\relay-state is answered, and the relay still answers', 0.2, function () { return door(130); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /\\..\\..\\relay-state is answered, and the relay still answers', 0.2, function () { return door(131); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /?% is answered, and the relay still answers', 0.2, function () { return door(132); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /?% is answered, and the relay still answers', 0.2, function () { return door(133); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path * is answered, and the relay still answers', 0.2, function () { return door(134); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path * is answered, and the relay still answers', 0.2, function () { return door(135); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /%00 is answered, and the relay still answers', 0.2, function () { return door(136); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /%00 is answered, and the relay still answers', 0.2, function () { return door(137); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /face.html%00.js is answered, and the relay still answers', 0.2, function () { return door(138); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /face.html%00.js is answered, and the relay still answers', 0.2, function () { return door(139); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /shell/boot.js%00 is answered, and the relay still answers', 0.2, function () { return door(140); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /shell/boot.js%00 is answered, and the relay still answers', 0.2, function () { return door(141); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /.. under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(142); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /.. under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(143); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /../../../../etc/passwd under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(144); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /../../../../etc/passwd under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(145); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /%2e%2e/%2e%2e/etc/passwd under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(146); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /%2e%2e/%2e%2e/etc/passwd under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(147); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /shell/%2f%2f..%2f..%2fetc under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(148); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /shell/%2f%2f..%2f..%2fetc under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(149); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of a path of 9000 a\'s under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(150); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to a path of 9000 a\'s under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(151); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /% under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(152); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /% under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(153); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /%zz under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(154); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /%zz under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(155); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /%E0%A4%A under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(156); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /%E0%A4%A under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(157); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /api/%2e%2e/relay/post under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(158); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /api/%2e%2e/relay/post under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(159); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path //api//relay//post under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(160); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path //api//relay//post under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(161); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /DEBUG/../../spirit/state/identity.json under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(162); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /DEBUG/../../spirit/state/identity.json under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(163); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /shell/../../spirit/state/node.db under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(164); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /shell/../../spirit/state/node.db under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(165); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /\\..\\..\\relay-state under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(166); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /\\..\\..\\relay-state under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(167); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /?% under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(168); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /?% under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(169); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path * under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(170); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path * under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(171); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /%00 under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(172); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /%00 under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(173); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /face.html%00.js under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(174); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /face.html%00.js under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(175); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of the path /shell/boot.js%00 under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(176); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /shell/boot.js%00 under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(177); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });

// the relay is still running at the end
test.run('the scratch relay is still running and answers', 0.2, async function () {
  if (!G.list) return false;
  const relay = G.relay;
  return (relay.child.exitCode === null && await G.plain()) || false;
}, test.limit.slow, { why: 'it asks the scratch relay a plain request' });

// ONE HEADER MUST NOT CRASH THE RELAY (goal/G41.30, the review, RH3: "any member with a face can crash a relay with one
// header"; its fix: "clamp the status to an integer from 100 to 599 (else 502), and wrap faceAnswer and faceFeed in
// try/catch"; Andy, Q3: "yes."). A member answers his own face's call, signed, with a bad x-spirit-status: the viewer
// gets 502 and the relay goes on. A dead relay is replaced, so each bad status is judged alone.
// spirit.relay.faceAnswer, the home node's upload named in X-Spirit-Call (goal/G49.25, Q10): a bad status or type from a member never
// crashes the relay
const BA = { R: null, got: {} };
async function fresh() { if (BA.R) BA.R.stop(); BA.R = await scratchFaceRelay({ members: ['harbour'] }); return BA.R.up; }
// The viewer's call, waiting; the member's signed answer with these headers; what the viewer got.
async function answered(headers) {
  const R = BA.R;
  const m = R.members.harbour;
  const from = R.lines.length;
  const viewer = new Promise(function (resolve) {
    // The face's call at the relay's one door (goal/G49.25): spirit.relay.faceCall, the request to the home node its argument.
    const b = JSON.stringify({ call: 'spirit.relay.faceCall', args: { request: JSON.stringify({ call: 'spirit.card', args: {} }) } });
    const q = http.request({ host: '127.0.0.1', port: R.port, path: '/spirit', method: 'POST', headers: { Host: m.host, Origin: 'https://' + m.host, Cookie: 'spirit_face=' + m.sid, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, function (r) { r.resume(); resolve(r.statusCode); });
    q.setTimeout(3000, function () { resolve(0); q.destroy(); });
    q.on('error', function () { resolve(0); });
    q.end(b);
  });
  // THE FACE EVENT IS WAITED FOR, never given a fixed moment: a busy machine had it later than 200 ms, and the viewer's
  // check then flapped.
  let line = null;
  for (let i = 0; i < 100 && !line; i++) { await sleep(20); line = R.lines.slice(from).filter(function (l) { return /^event: face\n/.test(l.line); })[0]; }
  const id = line ? (/"id":"([^"]+)"/.exec(line.line) || [])[1] : '';
  if (!id) return { viewer: 0, noCall: true };
  const sig = R.auth.sign(m.privateKey, R.auth.faceMessage(m.publicKey, R.relayKey, id));
  // The answer as the home node uploads it (spirit/contact/faceHome/script.js): named spirit.relay.faceAnswer in a header, its id beside it.
  let head = 'POST /spirit HTTP/1.1\r\nHost: ' + new URL(R.base).host + '\r\nConnection: close\r\nX-Spirit-Call: spirit.relay.faceAnswer\r\nX-Spirit-Id: ' + id + '\r\nX-Spirit-From: ' + m.publicKey + '\r\nX-Spirit-Sig: ' + sig + '\r\n';
  Object.keys(headers).forEach(function (k) { head += k + ': ' + headers[k] + '\r\n'; });
  head += 'Content-Length: 1\r\n\r\n';
  await raw(R.base, head, 'x', { ms: 3000 });
  return { viewer: await viewer };
}
// A dead relay is replaced, so each bad status is judged alone.
async function ready() { return !!BA.R && !!BA.R.up && (BA.R.child.exitCode === null || await fresh()); }
async function badStatus(status) {
  if (!BA.R || !BA.R.up) return false;
  if (!(await ready())) return false;
  BA.got[status] = await answered({ 'X-Spirit-Status': status, 'X-Spirit-Type': 'text/plain' });
  await sleep(100);
  return BA.R.child.exitCode === null || false;
}
function viewerGot(status) {
  const got = BA.got[status];
  if (!got) return false;
  return got.viewer === 502 || false;
}
test.run('a scratch relay comes up with one face, present and logged in', 0.2, async function () {
  // The garbage's relay is let go first.
  // Released whole, its child gone and its lab node handed back, before the next is asked for (goal/G49.25: a kill alone left
  // the lab's relay held, and the face relay never came up).
  if (G.relay && !G.released) { G.released = true; try { await G.relay.release(); } catch (e) { /* gone */ } }
  return (await fresh()) || false;
}, test.limit.slow, { why: 'it stops one scratch relay and starts one with a face' });
test.run('an answer with x-spirit-status 99 leaves the relay still running', 0.2, function () { return badStatus('99'); }, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('an answer with x-spirit-status 99 gets the viewer a 502', 0.2, function () { return viewerGot('99'); }, test.limit.quick);
test.run('an answer with x-spirit-status 1000 leaves the relay still running', 0.2, function () { return badStatus('1000'); }, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('an answer with x-spirit-status 1000 gets the viewer a 502', 0.2, function () { return viewerGot('1000'); }, test.limit.quick);
test.run('an answer with x-spirit-status abc leaves the relay still running', 0.2, function () { return badStatus('abc'); }, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('an answer with x-spirit-status abc gets the viewer a 502', 0.2, function () { return viewerGot('abc'); }, test.limit.quick);
test.run('an answer with x-spirit-status -1 leaves the relay still running', 0.2, function () { return badStatus('-1'); }, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('an answer with x-spirit-status -1 gets the viewer a 502', 0.2, function () { return viewerGot('-1'); }, test.limit.quick);
test.run('an answer with x-spirit-status 0 leaves the relay still running', 0.2, function () { return badStatus('0'); }, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('an answer with x-spirit-status 0 gets the viewer a 502', 0.2, function () { return viewerGot('0'); }, test.limit.quick);
test.run('an answer with x-spirit-status 600 leaves the relay still running', 0.2, function () { return badStatus('600'); }, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('an answer with x-spirit-status 600 gets the viewer a 502', 0.2, function () { return viewerGot('600'); }, test.limit.quick);
test.run('an answer with x-spirit-status 1.5 leaves the relay still running', 0.2, function () { return badStatus('1.5'); }, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('an answer with x-spirit-status 1.5 gets the viewer a 502', 0.2, function () { return viewerGot('1.5'); }, test.limit.quick);
test.run('an answer with a bad x-spirit-type leaves the relay still running', 0.2, async function () {
  if (!BA.R || !BA.R.up) return false;
  if (!(await ready())) return false;
  await answered({ 'X-Spirit-Status': '200', 'X-Spirit-Type': 'text/\x7fbad' });
  await sleep(100);
  return BA.R.child.exitCode === null || false;
}, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('a good status, 201, still reaches the viewer as it is', 0.2, async function () {
  if (!BA.R || !BA.R.up) return false;
  if (!(await ready())) return false;
  const good = await answered({ 'X-Spirit-Status': '201', 'X-Spirit-Type': 'text/plain' });
  return good.viewer === 201 || false;
}, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });

// ── THE ROUTE CACHING GOES ──
// goal/G47.1, the cycle "the route caching goes" (box v69; Andy: "the \"routes\" aren't read by anybody in the fucking
// system, node saves then, and passes routes to the relay?"): "A post carries no hints: the node sends none, the hint
// signature goes, and the relay takes a post with hints no more. A wire change: nodes and relays move together." A
// scratch relay of its own; a stranger's signed card ask to the relay itself, posted once as it is and once with hints and
// a hint signature beside it, as a node of before sent them.
// Each post on a relay of its own: a stranger's second post within its first minute is held by its address (429), which
// would read as a refusal of hints that is none.
const HN = { R: null, R2: null, plain: null, hinted: null };
const cardAsk = function (relay) {
  const A = relay.auth;
  const who = A.generateIdentity('hinter');
  // Its text the same call (goal/G49.25, spirit/relay/processor/script.js, openSelfAsk).
  const text = JSON.stringify({ call: 'spirit.relay.card', args: {} });
  // The card ask to the relay itself, spirit.relay.card, with no to, as the node sends it (goal/G49.25; spirit/peer/post/script.js, publicPost).
  return { A: A, who: who, body: { from: who.publicKey, text: text, sig: A.sign(who.privateKey, A.postMessage(who.publicKey, '', text)) } };
};
test.run('two scratch relays come up, and a signed card ask is posted to one as it is and to the other with hints beside it', 0.2, async function () {
  // THE PARTS BEFORE LET THEIR RELAYS GO FIRST: the lab holds two relays (spirit/testicle/labNodes/script.js), and the gate's and the bad-asks'
  // parts are done with theirs.
  if (G.relay && !G.released && typeof G.relay.release === 'function') { G.released = true; try { await G.relay.release(); } catch (e) { /* gone */ } }
  if (BA.R) { try { BA.R.stop(); } catch (e) { /* gone */ } BA.R = null; }
  HN.R = await scratchRelay({});
  HN.R2 = await scratchRelay({});
  if (!HN.R.up || !HN.R2.up) return false;
  HOST = new URL(HN.R.base).host;
  HN.plain = await post(HN.R.base, 'card', cardAsk(HN.R).body);
  HOST = new URL(HN.R2.base).host;
  const c = cardAsk(HN.R2);
  const hints = ['MCowBQYDK2VwAyEAHINTHINTHINTHINTHINTHINTHINTHINTHINTHINTHINT='];
  const hintSig = typeof c.A.hintMessage === 'function' ? c.A.sign(c.who.privateKey, c.A.hintMessage(c.body.sig, hints)) : 'AAAA';
  HN.hinted = await post(HN.R2.base, 'card', Object.assign({}, c.body, { hints: hints, hintSig: hintSig }));
  return (!!HN.plain && !!HN.hinted && !!HN.plain.status && !!HN.hinted.status) || false;
}, test.limit.slow, { why: 'it starts two scratch relays and posts a card ask to each' });
test.run('a post with no hints is taken', 0.2, function () {
  if (!HN.plain) return false;
  return HN.plain.status === 200 || false;
}, test.limit.quick);
// Refused as a bad request (400): a hold of its address (429) or a busy relay (503) is no refusal of the hints.
test.run('a post with hints is taken no more: refused as a bad request', 0.2, function () {
  if (!HN.hinted) return false;
  return HN.hinted.status === 400 || false;
}, test.limit.quick);

// A STRANGER'S BAN HAS A CEILING (goal/G49.55; Andy, of a claim on noderoutes.net answered "too early — wait Infinity ms", the ban
// doubling on each early request with no end, so one address was shut out for good): a stranger posting again and again within its
// ban is told to wait a finite time, one hour at most.
const BAN = { R: null, last: null, sent: 0 };
test.run('a stranger that posts too early a thousand and more times is told to wait a finite time, an hour at most', 0.4, async function () {
  // THE PARTS BEFORE LET THEIR RELAYS GO FIRST: the lab holds two relays (spirit/testicle/labNodes/script.js).
  for (const k of ['R', 'R2']) { const r = HN[k]; HN[k] = null; try { if (r && r.release) await r.release(); else if (r && r.stop) await r.stop(); } catch (e) { /* gone */ } }
  BAN.R = await scratchRelay({});
  if (!BAN.R.up) return false;
  HOST = new URL(BAN.R.base).host;
  for (let i = 0; i < 1100; i += 1) {
    const r = await post(BAN.R.base, 'card', cardAsk(BAN.R).body);
    BAN.sent += 1;
    if (r && r.status === 429) BAN.last = r;
  }
  let wait = NaN;
  // The text is the chunked body as it came; its JSON is the one object in it (Infinity is written as null).
  try { const o = JSON.parse(/\{[\s\S]*\}/.exec(BAN.last.text)[0]); wait = o.retryAfterMs === null ? Infinity : Number(o.retryAfterMs); } catch (e) { wait = NaN; }
  // Its relay is let go at once: the lab holds two, and the parts after take theirs.
  const mine = BAN.R; BAN.R = null; try { if (mine.release) await mine.release(); else mine.stop(); } catch (e) { /* gone */ }
  return (BAN.sent === 1100 && Number.isFinite(wait) && wait > 0 && wait <= 3600000) || false;
}, test.limit.slow, { why: 'it posts over a thousand times to a scratch relay' });
test.after(function () {
  if (BAN.R) { try { BAN.R.stop(); } catch (e) { /* gone */ } }
  [HN.R, HN.R2].forEach(function (r) { if (r) { try { r.stop(); } catch (e) { /* gone */ } } });
  if (FP.R) { try { FP.R.stop(); } catch (e) { /* gone */ } }
  if (G.relay) {
    try { if (G.relay.child) G.relay.child.kill(); } catch (e) { /* gone */ }
    if (G.relay.root) try { LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(G.relay); } catch (e) { /* scratch */ }
  }
  if (BA.R) { try { BA.R.stop(); } catch (e) { /* gone */ } }
});

// ── A RELAY IS A NODE (goal/G49.37; Andy: "I SAID: GLUE RELAY ONTO NODE, AND NOT GLUE NODE ONTO RELAY", after "relays still don't
// show me it's node interfaces on introspector") ── A relay answers the asks any node answers, as a node answers them: the plain card
// ask with its node card in the receipt, and the asks introSpector sends any peer, spirit.branch and spirit.verb (goal/G49.45, box v11:
// "A relay answers branch/verb in place of spirit.relay.api"), with branches that hold a node's own and spirit.relay among them. A scratch node seated as the relay's owner asks.
const NA = { a: null, relay: null, ka: '', rk: '', stream: null, card: null, own: null, relayTree: null };
test.after(async function () {
  try { if (NA.stream) NA.stream.close(); } catch (e) { /* gone */ }
  for (const n of [NA.a, NA.relay]) { try { if (n) await n.release(); } catch (e) { /* gone */ } }
});
const nodeCard = LOADER.requireScript('spirit/nodeCard/script.js');
const relayAuth = LOADER.requireScript('spirit/relayAuth/script.js');
// The trunk of a node's api answer, its branch names (Q9, f21f30bab): every name under spirit but its apps (spirit.app).
const trunkNA = function (names) {
  return (Array.isArray(names) ? names : []).filter(function (k) { return /^spirit\./.test(k) && !/^spirit\.app(\.|$)/.test(k); });
};
const parsedNA = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
async function askNA(n, call, args) {
  if (!n || !n.up) return { status: 0, body: null };
  try {
    const r = await fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) });
    return { status: r.status, body: parsedNA(await r.text()) };
  } catch (e) { return { status: 0, body: null }; }
}
// The node's spirit.subscribe, open: each event as { kind, data }.
function listenNA(n) {
  const out = { events: [], close: function () {} };
  const ctl = new AbortController();
  out.close = function () { ctl.abort(); };
  fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctl.signal })
    .then(async function (r) {
      const dec = new TextDecoder();
      let buf = '';
      for await (const chunk of r.body) {
        buf += dec.decode(chunk, { stream: true });
        let cut = buf.indexOf('\n\n');
        while (cut !== -1) {
          const block = buf.slice(0, cut);
          buf = buf.slice(cut + 2);
          const kind = (block.match(/^event: (.*)$/m) || [])[1];
          const data = (block.match(/^data: (.*)$/m) || [])[1];
          if (kind) out.events.push({ kind: kind, data: parsedNA(data) });
          cut = buf.indexOf('\n\n');
        }
      }
    }).catch(function () { /* closed */ });
  return out;
}
test.run('a scratch node seated as the owner of a scratch relay comes up', 0.2, async function () {
  // THE PARTS BEFORE LET THEIR RELAYS GO FIRST: the lab holds two relays (spirit/testicle/labNodes/script.js).
  for (const k of ['R', 'R2']) { const r = HN[k]; HN[k] = null; try { if (r && r.release) await r.release(); else if (r && r.stop) await r.stop(); } catch (e) { /* gone */ } }
  NA.a = await scratchNode();
  if (!NA.a || !NA.a.up) return false;
  NA.ka = relayAuth.loadIdentity(NA.a.run).publicKey;
  NA.relay = await scratchRelay({ owner: relayAuth.loadIdentity(NA.a.run) });
  if (!NA.relay || !NA.relay.up) return false;
  NA.rk = relayAuth.loadIdentity(NA.relay.run).publicKey;
  if ((await askNA(NA.a, 'spirit.contact.add', { url: NA.relay.base, label: 'Zz Relay' })).status !== 200) return false;
  await NA.a.restart();
  NA.stream = listenNA(NA.a);
  await sleep(3000);
  if ((await askNA(NA.a, 'spirit.contact.claim', { key: NA.rk, name: 'zzown' })).status !== 201) return false;
  await sleep(1500);
  const ownB = (await askNA(NA.a, 'spirit.branch', {})).body;
  NA.own = ownB && Array.isArray(ownB.branches) ? ownB.branches : null;
  return Array.isArray(NA.own) || false;
}, test.limit.long, { why: 'it starts a scratch relay and a scratch node, restarts the node and seats it' });
// The plain card ask, the one a node answers inside its receipt (spirit/peer/post/script.js, answerCard).
test.run('the relay answers the plain card ask as a node does: its receipt carries its node card, signed by the relay', 0.4, async function () {
  if (!NA.rk || !NA.stream) return false;
  const r = await askNA(NA.a, 'spirit.peer.post', { to: NA.rk, text: JSON.stringify({ v: 1, body: { card: true } }) });
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (r.status !== 202 || !hash) return false;
  const until = Date.now() + 15000;
  let end = null;
  while (Date.now() < until && !end) {
    end = NA.stream.events.filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash && ['delivered', 'failed', 'expired'].indexOf(e.data.status) !== -1; })[0] || null;
    if (!end) await sleep(100);
  }
  const fields = end && end.data.status === 'delivered' && typeof end.data.text === 'string' ? nodeCard.verify(end.data.text) : null;
  return (!!fields && fields.publicKey === NA.rk) || false;
}, test.limit.long, { why: 'it waits up to 15 s for the card post to end' });
// The plain api ask, as introSpector sends it to any peer: the spirit object's own peerPost, in a process on the asking node's tree. Its
// answer is the two lists of Q9 (Andy: "the ask when empty should only return branches with permitted verbs, and when call with a valid
// branch, a list of verbs"), a relay's as a node's: it is a node.
// To the relay of the first scratch run unless another relay's key is handed (point 11's one-seat relay, goal/G49.43).
// goal/G49.45, point 5: one shape for a call, a post of kind 'call', { call: '<branch>.<verb>', args }.
async function peerAskNA(call, args, to) {
  const body = { call: call, args: args || {} };
  const code = 'const S = require(' + JSON.stringify(path.join(NA.a.run, 'spirit', 'script.js')) + ');' +
    'Promise.resolve(S.peerPost(' + JSON.stringify(to || NA.rk) + ', "call", ' + JSON.stringify(body) + ')).then(function (r) { process.stdout.write("\\n@@" + JSON.stringify(r === undefined ? null : r) + "\\n"); process.exit(0); }, function () { process.stdout.write("\\n@@null\\n"); process.exit(0); });';
  const out = await new Promise(function (resolve) {
    const kid = require('child_process').spawn(process.execPath, ['-e', code], { cwd: NA.a.run, stdio: ['ignore', 'pipe', 'pipe'] });
    let text = '';
    kid.stdout.on('data', function (d) { text += d; });
    const t = setTimeout(function () { try { kid.kill(); } catch (e) { /* gone */ } }, 25000);
    kid.on('close', function () { clearTimeout(t); resolve(text); });
  });
  const m = /\n@@(.*)\n/.exec(out);
  // In a node process the spirit object resolves the answer's body itself; a refusal is { ok: false, code } (spirit/script.js, peerPost).
  return m ? parsedNA(m[1]) : null;
}
test.run('the relay answers spirit.branch, as introSpector asks any peer, with its branch names', 0.4, async function () {
  if (!NA.rk || !NA.a) return false;
  const got = await peerAskNA('spirit.branch', {});
  NA.relayTree = got && Array.isArray(got.branches) ? got.branches : null;
  return (!!NA.relayTree && NA.relayTree.length > 0 && NA.relayTree.every(function (n) { return typeof n === 'string'; })) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
test.run('the relay\'s branch names hold spirit.relay, one more branch beside a node\'s', 0.4, function () {
  return (!!NA.relayTree && NA.relayTree.indexOf('spirit.relay') !== -1) || false;
}, test.limit.quick);
// What a peer may reach: spirit.peer is refused to any peer, grant or not (goal/G49.28, box v11: "the peer branch answers only its own node's
// faces and loopback clients; a peer calling it is refused, even with a grant"), so the node asking the relay is never named it, though
// its own answer, asked on its own door, names it.
test.run('the relay\'s branch names hold every trunk branch a peer may reach that a node\'s own answer names, answered by the node\'s own code', 0.4, function () {
  if (!NA.relayTree || !NA.own) return false;
  const trunk = trunkNA(NA.own).filter(function (k) { return k !== 'spirit.peer'; });
  return (trunk.length > 0 && trunk.every(function (k) { return NA.relayTree.indexOf(k) !== -1; })) || false;
}, test.limit.quick);
// Asked with its own branch, the owner asking: spirit.relay's verbs, each its relay's own script.js names, and nothing else (Andy: "for the
// \"owner\" the only check is active/inactive").
test.run('asked spirit.verb for spirit.relay, the relay answers its owner every verb of spirit/relay/script.js, sorted, nothing else', 0.4, async function () {
  if (!NA.rk || !NA.a) return false;
  const got = await peerAskNA('spirit.verb', { branch: 'spirit.relay', which: '' });
  let own = [];
  try { const v = ((await Promise.resolve(LOADER.requireScript('spirit/relay/script.js'))) || {}).verbs; own = (Array.isArray(v) ? v.slice() : Object.keys(v || {})).sort(); } catch (e) { own = []; }
  const verbs = got && Array.isArray(got.verbs) ? got.verbs : null;
  return (own.length > 0 && !!verbs && JSON.stringify(verbs) === JSON.stringify(own)) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
// ONE BRANCH ONLY ACTIVATED FOR spirit.IS_RELAY (Andy: "THE RELAY IS A FUCKING NODE, WITH ONE BRANCH THAT'S ONLY ACTIVATED FOR
// spirit.IS_RELAY"): no branch's server but spirit.relay's switches itself off on a relay, so each answers there as on any node.
// What a relay leaves out is G49.25's rule alone, kept in spirit/fs/server/script.js's marking: no resident app server on a relay
// (Andy: "WHY THE FUCK WOULD WE HAVE DISCUSSED THAT spirit.server.app using a full, resident process were not allowed, if you
// MOTHERFUCKING TURN OF THE WHOLE MOTHERFUCKING NODE"). So the check is the switch-off, a verb table emptied on IS_RELAY.
test.run("no branch server but spirit.relay's empties its verbs on spirit.IS_RELAY", 0.2, function () {
  const top = path.join(RUN, 'spirit');
  const asking = [];
  const walk = function (dir, rel) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      if (!d.isDirectory() || d.name === 'test') return;
      const sub = rel ? rel + '/' + d.name : d.name;
      const file = path.join(dir, d.name, 'server', 'script.js');
      if (fs.existsSync(file) && !/^relay(\/|$)/.test(sub) && /if \(spirit\.IS_RELAY\) return \{\};/.test(fs.readFileSync(file, 'utf8'))) asking.push(sub);
      walk(path.join(dir, d.name), sub);
    });
  };
  walk(top, '');
  return asking.length === 0 || false;
}, test.limit.quick);
// THE RELAY IS THE ADD-ON (Andy: "if (!spirit.IS_RELAY) then then spirit/relay/processor.script is not even required, or loaded into
// the process! the relay is the fucking add-on, NOT the node!"): outside spirit/relay and the test tools, no script asks for a
// spirit/relay module unless that ask stands behind spirit.IS_RELAY, on its own line or within the three before it. A top-level
// require of the relay in the node's server loads it on every node, and is what this check finds.
test.run('no script outside spirit/relay loads a relay module unless spirit.IS_RELAY is true', 0.2, function () {
  const top = path.join(RUN, 'spirit');
  const loading = [];
  const walk = function (dir, rel) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      const sub = rel ? rel + '/' + d.name : d.name;
      if (d.isDirectory()) {
        if (d.name === 'test' || /^(relay|testicle)$/.test(sub)) return;
        walk(path.join(dir, d.name), sub);
        return;
      }
      if (!/\.js$/.test(d.name)) return;
      const lines = fs.readFileSync(path.join(dir, d.name), 'utf8').split('\n');
      lines.forEach(function (line, i) {
        if (!/require\w*\(\s*['"]spirit\/relay\//.test(line)) return;
        if (!/IS_RELAY/.test(lines.slice(Math.max(0, i - 3), i + 1).join('\n'))) loading.push(sub + ':' + (i + 1));
      });
    });
  };
  walk(top, '');
  return loading.length === 0 || false;
}, test.limit.quick);


// ── ONE ROLL: THE MEMBER ROLL INTO THE CONTACT ROLL (goal/G49.43; Andy: "a REALLY BIG ONE is this alignment of contact and member
// rolls", and of the old store: "i believe its duties should be inside the contact table") ── The relay above,
// its owner seated by a claim under the name 'zzown'; a second scratch node, zzbee, first a stranger with the relay on its list, then
// seated by the owner's invite. The relay's roll is read from its own node.db through the one store (spirit/nodeStore, its contact
// table), as the relay itself reads it.
const nodeStore = LOADER.requireScript('spirit/nodeStore/script.js');
const ONE = { b: null, kb: '', streamB: null, labelled: null, seated: false };
test.after(async function () {
  try { if (ONE.streamB) ONE.streamB.close(); } catch (e) { /* gone */ }
  try { if (ONE.b) await ONE.b.release(); } catch (e) { /* gone */ }
});
// The relay's contact row for a key, or null: opened, read and closed at once, so nothing is held open beside the relay.
function relayRow(key) {
  if (!NA.relay || !key) return null;
  let s = null;
  try {
    s = nodeStore.open(NA.relay.run);
    return s && s.contact && typeof s.contact.get === 'function' ? s.contact.get(key) : null;
  } catch (e) { return null; } finally { try { if (s && typeof s.close === 'function') s.close(); } catch (e) { /* closed */ } }
}
async function rowUntil(key, fit, ms) {
  const until = Date.now() + ms;
  let r = relayRow(key);
  while (!(r && fit(r)) && Date.now() < until) { await sleep(300); r = relayRow(key); }
  return (r && fit(r)) ? r : null;
}
// A node's post to the relay's own verb, sealed as every node sends it (spirit.peer.post, { app: 'relay', body: { <verb>: args } }),
// and the relay's answer: the receipt's text on the delivered event, parsed, or null.
async function relayAsk(n, stream, body) {
  const r = await askNA(n, 'spirit.peer.post', { to: NA.rk, text: JSON.stringify({ app: 'relay', body: body }) });
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (r.status !== 202 || !hash) return null;
  const until = Date.now() + 15000;
  let end = null;
  while (Date.now() < until && !end) {
    end = stream.events.filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash && ['delivered', 'failed', 'expired'].indexOf(e.data.status) !== -1; })[0] || null;
    if (!end) await sleep(100);
  }
  const text = (r.body && typeof r.body.text === 'string' && r.body.text) || (end && end.data.status === 'delivered' && end.data.text) || '';
  return text ? { text: text, body: parsedNA(text) } : null;
}
test.run('a second scratch node, zzbee, comes up with the relay on its list and no seat there', 0.2, async function () {
  if (!NA.relay || !NA.relay.up) return false;
  ONE.b = await scratchNode();
  if (!ONE.b || !ONE.b.up) return false;
  ONE.kb = relayAuth.loadIdentity(ONE.b.run).publicKey;
  if ((await askNA(ONE.b, 'spirit.contact.add', { url: NA.relay.base, label: 'Zz Relay' })).status !== 200) return false;
  await ONE.b.restart();
  ONE.streamB = listenNA(ONE.b);
  await sleep(3000);
  return true;
}, test.limit.long, { why: 'it starts a scratch node and restarts it' });

// 7. THE RELAY-ONLY VERBS WRITE THE MEMBER COLUMNS OF contact (box: "The relay-only verbs (claim, join, ...) stay in spirit.relay, which
// only a relay mounts, and read and write the member columns. spirit.contact's verbs stay the same on every node; no verb asks whether
// it runs on a relay.")
test.run('a claim on the relay writes the member\'s row in the relay\'s contact table, flagged member', 0.6, async function () {
  return !!(await rowUntil(NA.ka, function (x) { return x.member === true; }, 5000)) || false;
}, test.limit.long, { why: 'it reads the relay\'s node.db for up to 5 s' });
test.run('spirit.contact answers its owner the same verbs on the relay as on his own node', 0.4, async function () {
  if (!NA.a || !NA.rk) return false;
  const own = await askNA(NA.a, 'spirit.verb', { branch: 'spirit.contact', which: '' });
  const there = await peerAskNA('spirit.verb', { branch: 'spirit.contact', which: '' });
  const mine = own && own.body && Array.isArray(own.body.verbs) ? own.body.verbs.slice().sort() : null;
  const theirs = there && Array.isArray(there.verbs) ? there.verbs.slice().sort() : null;
  return (!!mine && mine.length > 0 && !!theirs && JSON.stringify(mine) === JSON.stringify(theirs)) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
test.run('no script of spirit.contact asks spirit.IS_RELAY', 0.2, function () {
  const top = path.join(RUN, 'spirit', 'contact');
  const asking = [];
  const walk = function (dir) {
    let names = [];
    try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      if (d.isDirectory()) { if (d.name !== 'test') walk(path.join(dir, d.name)); return; }
      if (!/\.js$/.test(d.name)) return;
      const t = fs.readFileSync(path.join(dir, d.name), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
      if (/IS_RELAY/.test(t)) asking.push(path.relative(RUN, path.join(dir, d.name)));
    });
  };
  walk(top);
  return (fs.existsSync(top) && asking.length === 0) || false;
}, test.limit.quick);

// 12. ONE LABEL COLUMN (box: "on a relay a member row's label is the name the member sent; publicLabel goes"; Andy: "the re-label my own
// node already goes out to all relays where the node is seated. this might have a simple solution.")
test.run('on the relay, a member row\'s label is the name the member sent', 0.4, function () {
  const r = relayRow(NA.ka);
  return (!!r && r.label === 'zzown') || false;
}, test.limit.quick);
// POINT 12 READ AS THE STORE (cw: "'publicLabel goes' meant the relay's column ... The field name publicLabel on the wire (contact.claim's
// reply, peer.acquire, the search rows, the page's contact detail) is a wire format: renaming it is a flag day of its own and Andy's to
// order."): no script holds a column or SQL named publicLabel, a CREATE, ALTER, INSERT, SELECT, UPDATE or INDEX naming it, or a column
// defined by that name; the wire field is not judged here.
test.run('no script keeps a column named publicLabel: no SQL names it, one label column', 0.4, function () {
  const hits = require('child_process').spawnSync('git', ['grep', '-l', '-E', '(CREATE|ALTER|INSERT|SELECT|UPDATE|INDEX).*\\bpublicLabel\\b|\\bpublicLabel[[:space:]]+(TEXT|INTEGER)', '--', 'spirit/', ':!*/test/*'], { cwd: RUN, encoding: 'utf8' });
  return (hits.status === 1 && hits.stdout === '') || false;
}, test.limit.slow, { why: 'it runs git grep over the scripts' });

// 15. A STRANGER SEES ONLY WHAT A STRANGER MAY SEE (box: "A search matches the whole row as it is served to the one who asks. The owner's
// search matches every column; a stranger's search on a relay matches, and is answered, only the columns a stranger may see: never
// myLabel, the face logins, the email or emailVerified."; Andy: "YES, I AGREE, I don't want John to know that i label him "Asshole #13"").
// The stranger is zzbee, below, once seated: searching the relay by its own verb.
test.run('the owner gives a member his own name on the relay he owns', 0.2, async function () {
  if (!NA.a || !NA.rk) return false;
  ONE.labelled = await peerAskNA('spirit.contact.label', { publicKey: NA.ka, myLabel: 'Zzsecret' });
  return (!!ONE.labelled && ONE.labelled.ok !== false) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
test.run('the owner\'s search on his relay matches his own name for a member', 0.4, async function () {
  if (!ONE.labelled) return false;
  const got = await peerAskNA('spirit.contact.search', { q: 'Zzsecret' });
  const items = got && Array.isArray(got.items) ? got.items : [];
  return items.some(function (i) { return i && i.key === NA.ka; }) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
// The owner's invite seats zzbee, and the owner holds a row for it at home: the world of points 14 and 17.
test.run('zzbee takes a seat on the relay by the owner\'s invite, and the owner holds a row for it', 0.2, async function () {
  if (!ONE.streamB || !NA.stream) return false;
  const inv = await relayAsk(NA.a, NA.stream, { invite: { label: 'zzbee', days: 1 } });
  const token = (inv && inv.body && inv.body.body && inv.body.body.invite && inv.body.body.invite.token) || '';
  if (!token) return false;
  if ((await askNA(ONE.b, 'spirit.contact.claim', { key: NA.rk, name: 'zzbee', invite: token, inviteLabel: 'zzbee' })).status !== 201) return false;
  await sleep(1500);
  ONE.seated = (await askNA(NA.a, 'spirit.peer.acquire', { publicKey: ONE.kb, publicLabel: 'Zz Bee' })).status === 201;
  return ONE.seated || false;
}, test.limit.long, { why: 'it mints an invite through the relay and seats the second node' });

// 15, the stranger: zzbee once seated, a member who is not the owner (a relay takes no search from a node holding no seat there:
// its door answers a stranger only the card and the claim, goal/G22.6).
test.run('a stranger\'s search on the relay finds a member by the name the member sent', 0.4, async function () {
  if (!ONE.seated) return false;
  const r = await relayAsk(ONE.b, ONE.streamB, { search: { q: 'zzown' } });
  ONE.byOwn = r;
  return (!!r && r.text.indexOf(NA.ka) !== -1) || false;
}, test.limit.long, { why: 'it posts a search to the relay and waits up to 15 s for its receipt' });
test.run('a stranger\'s search on the relay is neither matched nor answered by the owner\'s own name, the face logins, the email or emailVerified', 0.6, async function () {
  if (!ONE.labelled || !ONE.byOwn || ONE.byOwn.text.indexOf(NA.ka) === -1) return false;
  const byMine = await relayAsk(ONE.b, ONE.streamB, { search: { q: 'Zzsecret' } });
  return (!!byMine && byMine.text.indexOf(NA.ka) === -1 && !/Zzsecret|faceLogins|"email"|emailVerified|myLabel/.test(ONE.byOwn.text)) || false;
}, test.limit.long, { why: 'it posts a search to the relay and waits up to 15 s for its receipt' });

// 14. THE OWNER'S OWN NAME GOES TO HIS RELAYS (box: "The owner's own name for a contact (myLabel) is propagated to every relay the owner
// owns that holds a row for that key: the home node calls the same contact.label there, as the owner it is. At each connect to a relay it
// owns, the home node sends its own names for the keys that relay holds; no list of pending pushes is kept. The name the contact sent
// (label) is never overwritten by it."; Andy: "If I'm a relay owner and change the label of a contact on my home node, that label should
// be propagated to those relays i own, if the contact has a row there as well." and "the simple way. of course.")
test.run('the owner names zzbee on his home node', 0.2, async function () {
  if (!ONE.seated) return false;
  return (await askNA(NA.a, 'spirit.contact.label', { publicKey: ONE.kb, myLabel: 'Zzbeemine' })).status === 200 || false;
}, test.limit.quick);
test.run('the owner\'s own name for a contact reaches the relay he owns that holds the key', 0.6, async function () {
  if (!ONE.seated) return false;
  return !!(await rowUntil(ONE.kb, function (x) { return x.myLabel === 'Zzbeemine'; }, 15000)) || false;
}, test.limit.long, { why: 'it reads the relay\'s node.db for up to 15 s' });
test.run('the name the member sent stays beside it on the relay, never overwritten', 0.4, function () {
  const r = relayRow(ONE.kb);
  return (!!r && r.label === 'zzbee' && r.myLabel === 'Zzbeemine') || false;
}, test.limit.quick);
test.run('at the owner\'s next connect to his relay, his own names are sent again', 0.6, async function () {
  if (!ONE.kb || !relayRow(ONE.kb)) return false;
  const stale = await peerAskNA('spirit.contact.label', { publicKey: ONE.kb, myLabel: 'Zzstale' });
  if (!stale || stale.ok === false || !(await rowUntil(ONE.kb, function (x) { return x.myLabel === 'Zzstale'; }, 5000))) return false;
  await NA.a.restart();
  return !!(await rowUntil(ONE.kb, function (x) { return x.myLabel === 'Zzbeemine'; }, 20000)) || false;
}, test.limit.long, { why: 'it restarts the owner\'s node and reads the relay\'s node.db for up to 20 s' });

// 17. A RELAY IS NEVER A FACE CLIENT (box: "When spirit.IS_RELAY, an application for a face name on another relay is refused, so a relay's
// face column holds only its members' names."; Andy: "a relay should never be a face-client. no?"). The same application, by a key both
// the owner's node and the relay hold, zzbee's: the node refuses it as no relay of its list; the relay, knowing the key as its member's,
// refuses it as a relay: with 403 and the words 'a relay applies for no face name' (cw, the refusal it builds), neither for the key nor as
// no relay of its list. A peer's answer carries the relay's refusal body; its status, where it travels with it, is 403.
test.run('on a relay an application for a face name is refused as a relay, where a node refuses it otherwise', 0.6, async function () {
  if (!ONE.seated) return false;
  const node = await askNA(NA.a, 'spirit.contact.face', { key: ONE.kb, name: 'zzface' });
  const there = await peerAskNA('spirit.contact.face', { key: ONE.kb, name: 'zzface' });
  const notListed = /no relay on this node/;
  return (node.status === 404 && !!node.body && notListed.test(String(node.body.error || '')) && !!there && there.ok === false &&
    there.argument !== 'key' && there.error === 'a relay applies for no face name' && (there.status === undefined || there.status === 403)) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });

// 11. PAST THE SEATS, REFUSED (box: "Three ways to a member mark, one path: a claim, an accepted invite, and the relay owner seating a
// contact himself ... All three set the one member mark through one function, counted against the relay's seats and refused relay-full past
// them."; Andy: "and even the owners seating(add-contact) must be refused if it exceeds that limit for spirit.IS_RELAY"). A second relay of
// one seat (scratchRelay's ramLimitMB, 1 MB), owned by the same owner's node: his own claim takes its one seat, and then an invite, which
// would promise a seat it no longer has, is refused, the relay full (507, "this relay is full"). THE OWNER'S OWN SEAT IS HIS ADD-CONTACT
// (Andy: "on my own relays i just want add-contact (from the shadow, for example) to be subject to the seat limit, i don't want two
// categories of contacts."): zzbee, known to that relay only by asking its card (the shadow), is accepted by the owner there, spirit.contact
// accept, as on any node; past the one seat it is refused relay-full, and zzbee's row is not kept.
const P11 = { relay: null, rk: '', seated: false };
test.after(async function () { try { if (P11.relay) await P11.relay.release(); } catch (e) { /* gone */ } });
test.run('a relay of one seat, owned by the same node, takes its owner\'s claim into that seat', 0.2, async function () {
  if (!NA.a || !NA.stream) return false;
  P11.relay = await scratchRelay({ owner: relayAuth.loadIdentity(NA.a.run), ramLimitMB: 1 });
  if (!P11.relay || !P11.relay.up) return false;
  P11.rk = relayAuth.loadIdentity(P11.relay.run).publicKey;
  if ((await askNA(NA.a, 'spirit.contact.add', { url: P11.relay.base, label: 'Zz One Seat' })).status !== 200) return false;
  await NA.a.restart();
  NA.stream = listenNA(NA.a);
  await sleep(3000);
  P11.seated = (await askNA(NA.a, 'spirit.contact.claim', { key: P11.rk, name: 'zzone' })).status === 201;
  return P11.seated || false;
}, test.limit.long, { why: 'it starts a scratch relay, restarts the owner\'s node and seats it' });
test.run('past its one seat, the relay refuses the owner\'s invite as full', 0.6, async function () {
  if (!P11.seated) return false;
  const r = await askNA(NA.a, 'spirit.peer.post', { to: P11.rk, text: JSON.stringify({ app: 'relay', body: { invite: { label: 'zztwo', days: 1 } } }) });
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (r.status !== 202 || !hash) return false;
  const until = Date.now() + 15000;
  let end = null;
  while (Date.now() < until && !end) {
    end = NA.stream.events.filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash && ['delivered', 'failed', 'expired'].indexOf(e.data.status) !== -1; })[0] || null;
    if (!end) await sleep(100);
  }
  const text = (r.body && typeof r.body.text === 'string' && r.body.text) || (end && end.data.status === 'delivered' && end.data.text) || '';
  const body = parsedNA(text);
  const said = body && body.body ? body.body : body;
  return (!!said && said.ok === false && said.status === 507 && /^this relay is full/.test(String(said.error || ''))) || false;
}, test.limit.long, { why: 'it posts an invite to the relay and waits up to 15 s for its receipt' });

test.run('a node that only asked the full relay\'s card has a row there, kept by nobody: the shadow', 0.2, async function () {
  if (!P11.seated || !ONE.b || !ONE.kb) return false;
  if ((await askNA(ONE.b, 'spirit.contact.add', { url: P11.relay.base, label: 'Zz One Seat' })).status !== 200) return false;
  const until = Date.now() + 10000;
  let r = null;
  while (!r && Date.now() < until) {
    let s = null;
    try { s = nodeStore.open(P11.relay.run); r = s.contact.get(ONE.kb); } catch (e) { r = null; } finally { try { if (s && s.close) s.close(); } catch (e) { /* closed */ } }
    if (!r) await sleep(300);
  }
  P11.shadow = !!r && r.keep !== true && r.member !== true;
  return P11.shadow || false;
}, test.limit.long, { why: 'it lists the relay on the second node and reads the relay\'s node.db for up to 10 s' });
test.run('past its one seat, the owner\'s add-contact on his relay is refused relay-full, and the key is not kept', 0.6, async function () {
  if (!P11.shadow) return false;
  const said = await peerAskNA('spirit.contact.accept', { publicKey: ONE.kb }, P11.rk);
  let r = null;
  let s = null;
  try { s = nodeStore.open(P11.relay.run); r = s.contact.get(ONE.kb); } catch (e) { r = null; } finally { try { if (s && s.close) s.close(); } catch (e) { /* closed */ } }
  return (!!said && said.ok === false && /^this relay is full/.test(String(said.error || '')) && (said.status === undefined || said.status === 507) &&
    !!r && r.keep !== true && r.member !== true) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
