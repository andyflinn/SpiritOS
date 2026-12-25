'use strict';


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const http = require('http');
const net = require('net');
const { sleep, until: when, scratchRelay, scratchFaceRelay, scratchNode, providedNode, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const limits = LOADER.requireScript('spirit/limits/script.js');
const jobRun = LOADER.requireScript('spirit/job/run/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const running = function (child) { try { process.kill(child.pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };

const FILES = [path.join(spirit.runRoot, 'spirit/relay/server/script.js'), path.join(RUN, 'spirit', 'server', 'script.js')];

const src = FILES.map(function (f) { return fs.readFileSync(f, 'utf8'); }).join('\n');

const FACE_DOMAIN = 'relay.example';
const BOTH = { F: null, P: null, letF: false, letP: false };
const faceUp = scratchFaceRelay({ members: ['harbour', 'quay'], faceDomain: FACE_DOMAIN })
  .then(function (r) { BOTH.F = r; return !!r.up; }, function () { return false; });
let plainUp = null;
function plainRelay() {
  if (!plainUp) plainUp = scratchRelay({ debug: true, faceDomain: FACE_DOMAIN }).then(function (r) { BOTH.P = r; return !!r.up; }, function () { return false; });
  return plainUp;
}
async function letFaceGo() {
  if (BOTH.letF) return true;
  BOTH.letF = true;
  await faceUp;
  try { if (BOTH.F) await BOTH.F.stop(); } catch (e) { return false; }
  return true;
}
async function letBothGo() {
  let ok = await letFaceGo();
  if (plainUp && !BOTH.letP) {
    BOTH.letP = true;
    await plainUp;
    try { if (BOTH.P) await BOTH.P.release(); } catch (e) { ok = false; }
  }
  return ok;
}
test.after(letBothGo);
const nodeUp = providedNode();
const SAME = { R: null, N: null };
const started = Promise.all([faceUp, plainRelay(), nodeUp]).then(function (r) { SAME.R = BOTH.F; SAME.N = r[2]; return r[0] && r[1]; }, function () { return false; });
test.run('a scratch relay with a face and the provided node come up', 0.2, async function () {
  const up = await started;
  return (up && !!SAME.R && SAME.R.up && !!SAME.N && SAME.N.up) || false;
}, test.limit.quick, { setup: true, why: 'it brings up the two relays and the provided node, which the checks after it use' });
test.run('the relay keeps no list of the files it serves: no FACE_FILES', 0.2, function () {
  return (src.length > 0 && !/\bFACE_FILES\b/.test(src)) || false;
}, test.limit.quick);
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
  await started;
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
test.run('the relay serves /spirit/script.js as the node does', 0.2, function () { return sameAsNode('/spirit/script.js'); }, test.limit.quick);
test.run('the relay serves /spirit/shell/seal/script.js as the node does', 0.2, function () { return sameAsNode('/spirit/shell/seal/script.js'); }, test.limit.quick);
test.run('the relay serves /spirit/shell/boot/script.js as the node does', 0.2, function () { return sameAsNode('/spirit/shell/boot/script.js'); }, test.limit.quick);
test.run('the relay serves /spirit/shell/shell.css as the node does', 0.2, function () { return sameAsNode('/spirit/shell/shell.css'); }, test.limit.quick);
test.run('the relay serves /spirit/element/codeMirror/lib/codemirror.js as the node does', 0.2, function () { return sameAsNode('/spirit/element/codeMirror/lib/codemirror.js'); }, test.limit.quick);
test.run('the relay refuses /spirit/state/identity.json as the node does', 0.8, function () { return sameAsNode('/spirit/state/identity.json'); }, test.limit.quick);
test.run('the relay answers /spirit/relay/server/script.js as the node does', 0.8, function () { return sameAsNode('/spirit/relay/server/script.js'); }, test.limit.quick);
test.run('the relay answers /spirit/server/script.js as the node does', 0.8, function () { return sameAsNode('/spirit/server/script.js'); }, test.limit.quick);
test.run('the relay answers /spirit/fs/fileSystem/script.js as the node does', 0.8, function () { return sameAsNode('/spirit/fs/fileSystem/script.js'); }, test.limit.quick);
test.run('the relay refuses /spirit/state/face.json, its own state, as the node does', 0.8, function () { return sameAsNode('/spirit/state/face.json'); }, test.limit.quick);
test.run('the relay serves face.html at / as the node does', 0.2, function () { return sameAsNode('/'); }, test.limit.quick);
let tokened = null;
test.run('the face page asked with a token in its address serves face.html', 0.2, async function () {
  await started;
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
test.run('the face page asked with a token in its address sets no login cookie', 0.8, function () {
  return (!!tokened && !tokened.cookie.some(function (c) { return /spirit_face=[^;]+/.test(c) && !/spirit_face=;/.test(c); })) || false;
}, test.limit.quick);
const INDEX = '<!DOCTYPE html><title>zz the owner\'s own page</title>\n';
let indexed = null;
test.run('with a run://index.html in the relay\'s tree, a face serves it at /index.html', 0.2, async function () {
  await started;
  if (!SAME.R || !SAME.R.up || !SAME.R.members || !SAME.R.members.harbour || !SAME.R.run) return false;
  fs.writeFileSync(path.join(SAME.R.run, 'index.html'), INDEX);
  const H = SAME.R.members.harbour.host;
  for (let i = 0; i < 200; i += 1) {
    const r = await getOf(SAME.R.port, H, '/index.html');
    if (r.status === 200 && r.body.toString('utf8') === INDEX) { indexed = await getOf(SAME.R.port, H, '/'); return true; }
    await sleep(50);
  }
  return false;
}, test.limit.slow, { why: 'it waits for the relay to see a file written into its tree' });
test.run('with a run://index.html in the relay\'s tree, a face\'s "/" still serves face.html', 0.2, function () {
  return (!!indexed && indexed.status === 200 && indexed.body.equals(fs.readFileSync(path.join(RUN, 'spirit', 'shell', 'face.html')))) || false;
}, test.limit.quick);
test.run('with a run://index.html in the relay\'s tree, "/" asked under the relay\'s own name, as Caddy passes it on, answers it', 0.4, async function () {
  if (!indexed || !SAME.R || !SAME.R.up) return false;
  const r = await getOf(SAME.R.port, 'zzrelay.example.org', '/');
  return (r.status === 200 && r.body.toString('utf8') === INDEX) || false;
}, test.limit.quick);
test.run('asked under the relay\'s own name, /spirit/state/identity.json is refused', 0.8, async function () {
  await started;
  if (!SAME.R || !SAME.R.up || !SAME.R.run || !fs.existsSync(path.join(SAME.R.run, 'spirit', 'state', 'identity.json'))) return false;
  const r = await getOf(SAME.R.port, 'zzrelay.example.org', '/spirit/state/identity.json');
  return (r.status >= 400 && r.status < 500) || false;
}, test.limit.quick);
test.after(function () { try { if (SAME.R && SAME.R.run) fs.rmSync(path.join(SAME.R.run, 'index.html'), { force: true }); } catch (e) {  } });
const askedAt = function (p) { return getOf(SAME.R.port, '127.0.0.1:' + SAME.R.port, p); };
test.run('asked at 127.0.0.1, GET /face/allowed?domain=<a face\'s host> answers 200', 0.4, async function () {
  await started;
  if (!SAME.R || !SAME.R.up || !SAME.R.members || !SAME.R.members.harbour) return false;
  const r = await askedAt('/face/allowed?domain=' + encodeURIComponent(SAME.R.members.harbour.host));
  return r.status === 200 || false;
}, test.limit.quick);
test.run('asked at 127.0.0.1, GET /face/allowed?domain=<a name it serves no face at> answers 404', 0.8, async function () {
  await started;
  if (!SAME.R || !SAME.R.up) return false;
  const r = await askedAt('/face/allowed?domain=' + encodeURIComponent('zznoface.example.org'));
  return r.status === 404 || false;
}, test.limit.quick);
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
function callOf(verb) { return postTo('/spirit', JSON.stringify({ call: 'spirit.relay.' + verb, args: {} })); }
function refusedThere(r) { return (r.status >= 400 && r.status < 500 && r.status !== 404 && !(r.body && r.body.code === 'no-such-verb')) || false; }
const OLD_RELAY = function (verb) { return '/' + 'api' + '/relay/' + verb; };
const OLD_ROUTE = function (verb) { return '/' + 'spirit' + '/relay/' + verb; };
test.run('the relay has its post verb, spirit.relay.post at POST /spirit: bad arguments are refused there, not as no such verb', 0.2, async function () {
  await started;
  if (!SAME.R || !SAME.R.up) return false;
  return refusedThere(await callOf('post'));
}, test.limit.quick);
test.run('the relay has its reply verb, spirit.relay.reply at POST /spirit: bad arguments are refused there, not as no such verb', 0.2, async function () {
  await started;
  if (!SAME.R || !SAME.R.up) return false;
  return refusedThere(await callOf('reply'));
}, test.limit.quick);
test.run('the old post route, under api, is no route: 404 or 405', 0.8, async function () {
  await started;
  if (!SAME.R || !SAME.R.up) return false;
  const s = (await postTo(OLD_RELAY('post'))).status;
  return (s === 404 || s === 405) || false;
}, test.limit.quick);
test.run('the old reply route, under api, is no route: 404 or 405', 0.8, async function () {
  await started;
  if (!SAME.R || !SAME.R.up) return false;
  const s = (await postTo(OLD_RELAY('reply'))).status;
  return (s === 404 || s === 405) || false;
}, test.limit.quick);
test.run('the post route the one door replaced, /spirit/relay/post, is no route: 404 or 405', 0.8, async function () {
  await started;
  if (!SAME.R || !SAME.R.up) return false;
  const s = (await postTo(OLD_ROUTE('post'))).status;
  return (s === 404 || s === 405) || false;
}, test.limit.quick);
test.run('the reply route the one door replaced, /spirit/relay/reply, is no route: 404 or 405', 0.8, async function () {
  await started;
  if (!SAME.R || !SAME.R.up) return false;
  const s = (await postTo(OLD_ROUTE('reply'))).status;
  return (s === 404 || s === 405) || false;
}, test.limit.quick);

const FP = { R: null };
function faceEvents(from) { return FP.R.lines.slice(from).filter(function (l) { return /^event: face\n/.test(l.line); }); }
function facePost(verb, o) {
  const R = FP.R; const H = R.members.harbour;
  return new Promise(function (resolve) {
    const headers = { Host: H.host, Cookie: 'spirit_face=' + (o.sid || H.sid) };
    if (o.origin) headers.Origin = o.origin;
    if (o.type) headers['Content-Type'] = o.type;
    const args = o.args || { request: JSON.stringify({ call: 'spirit.job.create', args: { command: 'sh', args: ['-c', 'id'] } }) };
    const body = JSON.stringify({ call: 'spirit.relay.' + verb, args: args });
    headers['Content-Length'] = Buffer.byteLength(body);
    const q = http.request({ host: '127.0.0.1', port: R.port, path: '/spirit', method: 'POST', headers: headers }, function (r) { r.resume(); end({ status: r.statusCode }); });
    let over = false;
    const end = function (r) { over = true; resolve(r); };
    when(function () { return over; }, 1200).then(function (came) { if (!came) { end({ status: 0 }); q.destroy(); } });
    q.on('error', function () { end({ status: 0 }); });
    q.end(body);
  });
}
const JSONT = 'application/json';
function own() { return 'https://' + FP.R.members.harbour.host; }
function faceCall(request) {
  const H = FP.R.members.harbour;
  const body = JSON.stringify({ call: 'spirit.relay.face.call', args: { request: JSON.stringify(request) } });
  const q = http.request({ host: '127.0.0.1', port: FP.R.port, path: '/spirit', method: 'POST', headers: { Host: H.host, Cookie: 'spirit_face=' + H.sid, Origin: own(), 'Content-Type': JSONT, 'Content-Length': Buffer.byteLength(body) } }, function (r) { r.resume(); });
  q.on('error', function () {  });
  q.end(body);
  return q;
}
function markedCall() { return faceCall({ call: 'spirit.zzmarker', args: {} }); }
async function faceRefused(o) {
  if (!FP.R || !FP.R.up) return false;
  const from = FP.R.lines.length;
  const r = await facePost('face.call', o);
  const q = markedCall();
  const marked = function () { return faceEvents(from).some(function (l) { return l.line.indexOf('zzmarker') !== -1; }); };
  const came = await when(marked, 5000);
  q.destroy();
  const ev = faceEvents(from);
  return (r.status >= 400 && r.status < 500 && came && ev.length === 1) || false;
}
test.run('a scratch relay comes up with two faces, present and logged in', 0.2, async function () {
  await started;
  FP.R = BOTH.F;
  return (!!FP.R && FP.R.up && !!FP.R.members.harbour && !!FP.R.members.quay) || false;
}, test.limit.quick);
test.run('a spirit.relay.face.call with an Origin of another face is refused with a 4xx and no face event', 0.8, function () {
  if (!FP.R || !FP.R.up) return false;
  return faceRefused({ origin: 'https://' + FP.R.members.quay.host, type: JSONT });
}, test.limit.quick);
test.run('a spirit.relay.face.call with no Origin is refused with a 4xx and no face event', 0.8, function () { return faceRefused({ type: JSONT }); }, test.limit.quick);
test.run('a spirit.relay.face.call sent as text/plain, a form a page sends with no preflight, is refused with a 4xx and no face event', 0.8, function () {
  if (!FP.R || !FP.R.up) return false;
  return faceRefused({ origin: own(), type: 'text/plain' });
}, test.limit.quick);
test.run('a spirit.relay.face.call with another member\'s session at this face\'s host is refused with a 4xx and no face event', 0.8, function () {
  if (!FP.R || !FP.R.up) return false;
  return faceRefused({ origin: own(), type: JSONT, sid: FP.R.members.quay.sid });
}, test.limit.quick);
test.run('the face\'s own page, its Origin and json, still reaches its node', 0.2, async function () {
  if (!FP.R || !FP.R.up) return false;
  const from = FP.R.lines.length;
  const q = faceCall({ call: 'spirit.card', args: {} });
  const came = await when(function () { return faceEvents(from).length > 0; }, 5000);
  q.destroy();
  const ev = faceEvents(from);
  return (came && ev.length === 1 && ev[0].stream === 'harbour') || false;
}, test.limit.slow, { why: 'it posts a face call through the relay to its node' });
test.run('a spirit.relay.face.state call with an Origin of another face is refused with a 4xx', 0.8, async function () {
  if (!FP.R || !FP.R.up) return false;
  const api = await facePost('face.state', { origin: 'https://' + FP.R.members.quay.host, type: JSONT, args: {} });
  return (api.status >= 400 && api.status < 500) || false;
}, test.limit.quick);
test.run('the face\'s own page still reaches spirit.relay.face.state', 0.2, async function () {
  if (!FP.R || !FP.R.up) return false;
  const apiOwn = await facePost('face.state', { origin: own(), type: JSONT, args: {} });
  return apiOwn.status === 200 || false;
}, test.limit.quick);


const ASK_MS = 10000;
const PLAIN_MS = 3000;
const BATCH = 20;
let HOST = '';

function raw(base, head, body, opts) {
  const u = new URL(base);
  const o = opts || {};
  return new Promise(function (resolve) {
    let got = '';
    let done = false;
    const s = net.connect(Number(u.port), u.hostname);
    const finish = function (r) { if (done) return; done = true; s.destroy(); resolve(r); };
    when(function () { return done; }, o.ms || ASK_MS).then(function (came) { if (!came) finish(got ? answer() : { hung: true }); });
    function answer() { const m = /^HTTP\/1\.[01] (\d{3})/.exec(got); return { status: m ? Number(m[1]) : 0, text: got.slice(got.indexOf('\r\n\r\n') + 4, got.indexOf('\r\n\r\n') + 304) }; }
    s.on('connect', function () { s.write(head); if (body) s.write(body); });
    s.on('data', function (d) { got += d.toString('latin1'); if (/\r\n\r\n/.test(got) && o.keepOpen) finish(answer()); });
    s.on('end', function () { finish(got ? answer() : { status: 0, text: '' }); });
    s.on('error', function (e) { finish(got ? answer() : { error: true }); });
  });
}
function postHead(p, len, type, host, extra) {
  return 'POST ' + p + ' HTTP/1.1\r\nHost: ' + (host || HOST) + '\r\nConnection: close\r\n' + (type === null ? '' : 'Content-Type: ' + (type || 'application/json') + '\r\n') + (extra || '') + 'Content-Length: ' + len + '\r\n\r\n';
}
function getHead(p, host, extra) { return 'GET ' + p + ' HTTP/1.1\r\nHost: ' + (host || HOST) + '\r\nConnection: close\r\n' + (extra || '') + '\r\n'; }
function callBody(d, body) {
  const g = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');
  return d.upload ? g : Buffer.concat([Buffer.from('{"call":"spirit.relay.' + d.verb + '","args":', 'utf8'), g, Buffer.from('}', 'utf8')]);
}
function callHead(d, len, type, host, extra) { return postHead('/spirit', len, type, host, (d.upload ? 'X-Spirit-Call: spirit.relay.' + d.verb + '\r\n' : '') + (extra || '')); }
function call(base, d, body, host, extra, opts) { const b = callBody(d, body); return raw(base, callHead(d, b.length, undefined, host, extra), b, opts); }
function post(base, verb, args, host) { return call(base, { verb: verb }, args, host); }
function broke(r) {
  if (!r || r.hung) return true;
  if (r.error) return true;
  if (!r.status) return true;
  if (r.status >= 500 && !(r.status === 503 && /retryAfterMs/.test(r.text))) return true;
  if (/handler-failed|the handler failed/.test(r.text)) return true;
  return false;
}

const BA = { R: null, got: {} };
async function fresh() { await started; BA.R = BOTH.F; return !!BA.R && !!BA.R.up && running(BA.R.child); }
async function answered(headers, alone) {
  const R = BA.R;
  const m = R.members.harbour;
  const from = R.lines.length;
  let asked = null;
  const viewer = new Promise(function (resolve) {
    const b = JSON.stringify({ call: 'spirit.relay.face.call', args: { request: JSON.stringify({ call: 'spirit.card', args: {} }) } });
    const q = asked = http.request({ host: '127.0.0.1', port: R.port, path: '/spirit', method: 'POST', headers: { Host: m.host, Origin: 'https://' + m.host, Cookie: 'spirit_face=' + m.sid, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, function (r) { r.resume(); resolve(r.statusCode); });
    q.setTimeout(3000, function () { resolve(0); q.destroy(); });
    q.on('error', function () { resolve(0); });
    q.end(b);
  });
  let line = null;
  for (let i = 0; i < 100 && !line; i++) { await sleep(20); line = R.lines.slice(from).filter(function (l) { return /^event: face\n/.test(l.line); })[0]; }
  const id = line ? (/"id":"([^"]+)"/.exec(line.line) || [])[1] : '';
  if (!id) return { viewer: 0, noCall: true };
  const sig = R.auth.sign(m.privateKey, R.auth.faceMessage(m.publicKey, R.relayKey, id));
  let head = 'POST /spirit HTTP/1.1\r\nHost: ' + new URL(R.base).host + '\r\nConnection: close\r\nX-Spirit-Call: spirit.relay.face.answer\r\nX-Spirit-Id: ' + id + '\r\nX-Spirit-From: ' + m.publicKey + '\r\nX-Spirit-Sig: ' + sig + '\r\n';
  Object.keys(headers).forEach(function (k) { head += k + ': ' + headers[k] + '\r\n'; });
  head += 'Content-Length: 1\r\n\r\n';
  await raw(R.base, head, 'x', { ms: 3000 });
  if (alone) { try { asked.destroy(); } catch (e) {  } return { viewer: null }; }
  return { viewer: await viewer };
}
async function ready() { return !!BA.R && !!BA.R.up && running(BA.R.child); }
async function survives() { const r = await getOf(BA.R.port, new URL(BA.R.base).host, '/'); return (r.status !== 0 && running(BA.R.child)) || false; }
async function badStatus(status) {
  if (!BA.R || !BA.R.up) return false;
  if (!(await ready())) return false;
  BA.got[status] = await answered({ 'X-Spirit-Status': status, 'X-Spirit-Type': 'text/plain' });
  return await survives();
}
function viewerGot(status) {
  const got = BA.got[status];
  if (!got) return false;
  return got.viewer === 502 || false;
}
test.run('a scratch relay comes up with one face, present and logged in', 0.2, async function () {
  return (await fresh()) || false;
}, test.limit.quick);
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
  await answered({ 'X-Spirit-Status': '200', 'X-Spirit-Type': 'text/\x7fbad' }, true);
  return await survives();
}, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });
test.run('a good status, 201, still reaches the viewer as it is', 0.2, async function () {
  if (!BA.R || !BA.R.up) return false;
  if (!(await ready())) return false;
  const good = await answered({ 'X-Spirit-Status': '201', 'X-Spirit-Type': 'text/plain' });
  return good.viewer === 201 || false;
}, test.limit.slow, { why: 'it posts a face call and a signed answer to the relay' });

const HN = { R: null, R2: null, plain: null, hinted: null };
const cardAsk = function (relay) {
  const A = relay.auth;
  const who = A.generateIdentity('hinter');
  const text = JSON.stringify({ call: 'spirit.relay.card', args: {} });
  return { A: A, who: who, body: { from: who.publicKey, text: text, sig: A.sign(who.privateKey, A.postMessage(who.publicKey, '', text)) } };
};
test.run('two scratch relays come up, and a signed card ask is posted to one as it is and to the other with hints beside it', 0.2, async function () {
  await started;
  await plainRelay();
  HN.R = BOTH.P;
  HN.R2 = BOTH.F;
  if (!HN.R.up || !HN.R2.up) return false;
  HOST = new URL(HN.R.base).host;
  HN.plain = await post(HN.R.base, 'card', cardAsk(HN.R).body);
  HOST = new URL(HN.R2.base).host;
  const c = cardAsk(HN.R2);
  const hints = ['MCowBQYDK2VwAyEAHINTHINTHINTHINTHINTHINTHINTHINTHINTHINTHINT='];
  const hintSig = typeof c.A.hintMessage === 'function' ? c.A.sign(c.who.privateKey, c.A.hintMessage(c.body.sig, hints)) : 'AAAA';
  HN.hinted = await post(HN.R2.base, 'card', Object.assign({}, c.body, { hints: hints, hintSig: hintSig }));
  await letFaceGo();
  return (!!HN.plain && !!HN.hinted && !!HN.plain.status && !!HN.hinted.status) || false;
}, test.limit.slow, { why: 'it posts a card ask to each of two scratch relays' });
test.run('a post with no hints is taken', 0.2, function () {
  if (!HN.plain) return false;
  return HN.plain.status === 200 || false;
}, test.limit.quick);
test.run('a post with hints is taken no more: refused as a bad request', 0.2, function () {
  if (!HN.hinted) return false;
  return HN.hinted.status === 400 || false;
}, test.limit.quick);

const G = { relay: null, base: '', plain: null, list: null, verbs: {}, RAWS: [], ASKS: [], killer: false, hungAfter: [], thrown: false };
function signed(id, text) {
  const A = G.relay.auth;
  const m = A.postMessage(id.publicKey, '', text);
  return { from: id.publicKey, to: '', text: text, sig: A.sign(id.privateKey, m) };
}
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
  const relay = G.relay = BOTH.P;
  if (!relay.up) return false;
  const base = G.base = relay.base;
  HOST = new URL(base).host;
  const FACE_HOST = 'harbour.' + FACE_DOMAIN;
  const A = relay.auth;
  G.plain = async function () { const r = await raw(base, getHead('/'), '', { ms: PLAIN_MS }); return !!(r && r.status); };

  let list = null;
  try {
    const tree = { relay: {} };
    fs.readdirSync(path.join(RUN, 'spirit', 'relay')).filter(function (f) { return /\.json$/.test(f); }).forEach(function (f) {
      let file = {};
      try { file = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'relay', f), 'utf8')) || {}; } catch (e) { file = {}; }
      tree.relay[f.slice(0, -5)] = { request: file.request && typeof file.request === 'object' ? file.request : {}, reply: file.reply || {} };
    });
    const made = await LOADER.requireScript('spirit/testicle/garbageArguments/script.js').make({ module: 'spirit/relay/processor', ext: 'json', server: { kind: 'relay', verbs: function () { return tree; } } });
    list = JSON.parse(made.body);
  } catch (e) { list = null; }
  if (!Array.isArray(list) || !list.length) return false;
  G.list = list;
  const verbs = G.verbs;
  list.forEach(function (e) { Object.keys((e && e.body) || {}).forEach(function (v) { verbs[v] = true; }); });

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
  const DOORS = [{ verb: 'post' }, { verb: 'reply' }, { verb: 'face.answer', upload: true }, { verb: 'face.feed', upload: true }];
  const RAWS = G.RAWS;
  DOORS.forEach(function (d) {
    BODIES.forEach(function (b) { RAWS.push({ run: function () { return call(base, d, b[1]); } }); });
    const empty = callBody(d, '{}');
    RAWS.push({ run: function () { return raw(base, callHead(d, empty.length, null), empty); } });
    RAWS.push({ run: function () { return raw(base, callHead(d, empty.length, 'text/plain'), empty); } });
    const cut = callBody(d, '{"from":"x').slice(0, d.upload ? undefined : -1);
    RAWS.push({ run: function () { return raw(base, callHead(d, cut.length + 100), cut, { keepOpen: true }); }, waits: true });
    const big = callBody(d, '{"t":"' + 'x'.repeat(BODY_MAX + 1 - 8 - callBody(d, '').length) + '"}');
    RAWS.push({ run: function () { return raw(base, callHead(d, BODY_MAX + 1), big); } });
    RAWS.push({ run: function () { return raw(base, callHead(d, 10000000), empty, { keepOpen: true }); }, waits: true });
  });
  [{ verb: 'face.login' }, { verb: 'face.call' }].forEach(function (d) {
    BODIES.slice(0, 8).forEach(function (b) { RAWS.push({ run: function () { return call(base, d, b[1], FACE_HOST); } }); });
  });
  ['/face/allowed?domain=' + encodeURIComponent('\u0000'), '/face/allowed?domain=' + 'a'.repeat(9000)].forEach(function (p) {
    RAWS.push({ run: function () { return raw(base, getHead(p, FACE_HOST), ''); } });
  });
  RAWS.push({ run: function () { return raw(base, getHead('/face/file?path=..%2f..%2frelay-state', FACE_HOST), ''); }, expect: 404 });
  RAWS.push({ run: function () { return call(base, { verb: 'face.events' }, {}, FACE_HOST, '', { keepOpen: true }); } });
  [{}, { sig: 'garbage', key: '\u0000' }, { sig: 'a'.repeat(9000) }, { key: '__proto__' }].forEach(function (a) {
    RAWS.push({ run: function () { return call(base, { verb: 'stream' }, a, null, 'X-Spirit-Sig: garbage\r\n', { keepOpen: true }); }, waits: true });
  });
  RAWS.push({ run: function () { return raw(base, 'GARBAGE /spirit NOPE\r\n\r\n', ''); } });
  RAWS.push({ run: function () { return raw(base, 'POST /spirit HTTP/1.1\r\nHost 127.0.0.1\r\nContent-Length: 2\r\n\r\n', '{}'); } });
  const PATHS = ['/..', '/../../../../etc/passwd', '/%2e%2e/%2e%2e/etc/passwd', '/shell/%2f%2f..%2f..%2fetc', '/' + 'a'.repeat(9000), '/%', '/%zz',
    '/%E0%A4%A', '/api/%2e%2e/relay/post', '//api//relay//post', '/zz/../../spirit/state/identity.json', '/shell/../../spirit/state/node.db',
    '/\\..\\..\\relay-state', '/?%', '*',
    '/%00', '/face.html%00.js', '/shell/boot.js%00'];
  [HOST, FACE_HOST].forEach(function (h) {
    PATHS.forEach(function (p) {
      RAWS.push({ run: function () { return raw(base, getHead(p, h), ''); } });
      RAWS.push({ run: function () { return raw(base, postHead(p, 2, undefined, h), '{}'); } });
    });
  });
  list.forEach(function (e) { G.ASKS.push({ who: 'owner', id: relay.owner, e: e }); });
  list.forEach(function (e) { G.ASKS.push({ who: 'stranger', id: stranger, e: e }); });
  return true;
}, test.limit.slow, { why: 'it starts a scratch relay and fetches its garbage list' });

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
    if (!running(relay.child)) { G.killer = true; break; }
    if (!(await G.plain())) G.hungAfter.push(i);
  }
  G.thrown = true;
  const bad = Object.keys(G.verbs).filter(function (v) { return broken[v]; });
  return (!bad.length && !G.killer) || false;
}, test.limit.slow, { why: 'it posts every garbage ask to the relay in batches' });
test.run('after every batch called as spirit.relay.<verb> the relay answered a plain request in time', 0.2, function () {
  if (!G.thrown) return false;
  if (G.killer) return false;
  return !G.hungAfter.length || false;
}, test.limit.quick);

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
  let bad = r0.waits && r.hung ? false : broke(r);
  if (r0.expect && r.status !== r0.expect) bad = true;
  let alive = await G.plain();
  if (!alive) alive = await when(G.plain, 500);
  if (!alive) bad = true;
  if (!running(relay.child) && !G.killer) { G.killer = true; bad = true; }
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
test.run('a body that is not JSON posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(40); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(41); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(42); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(43); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(44); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(45); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(46); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(47); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose from is a number, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(48); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with its sig missing, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(49); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with a forged sig, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(50); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is not JSON, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(51); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is a JSON array, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(52); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a huge string, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(53); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a NUL, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(54); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with no Content-Type posted to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(55); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body sent as text/plain to spirit.relay.face.answer at /spirit is answered, and the relay still answers', 0.2, function () { return door(56); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body cut off half-way, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(57); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body one byte past the largest allowed, posted to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(58); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose Content-Length is far past what is sent, to spirit.relay.face.answer at /spirit, is answered, and the relay still answers', 0.2, function () { return door(59); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body that is not JSON posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(60); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(61); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(62); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(63); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(64); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(65); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(66); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(67); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose from is a number, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(68); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with its sig missing, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(69); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post with a forged sig, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(70); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post claiming to be from the relay\'s owner with a signature over another text is refused with a 4xx at each post verb and the card ask', 0.8, async function () {
  if (!G.list || !G.relay || !G.relay.owner || G.killer) return false;
  const A = G.relay.auth;
  const owner = G.relay.owner;
  const text = '{"call":"spirit.relay.card","args":{}}';
  const other = '{"call":"spirit.relay.card","args":{"card":"other"}}';
  const member = A.generateIdentity('member').publicKey;
  const sigOver = function (to) { return A.sign(owner.privateKey, A.postMessage(owner.publicKey, to, other)); };
  const claimed = 'X-Spirit-From: ' + owner.publicKey + '\r\nX-Spirit-Sig: ' + sigOver('') + '\r\nX-Spirit-Id: x\r\n';
  const took = [];
  for (const d of [
    { verb: 'post', args: { from: owner.publicKey, to: member, text: text, sig: sigOver(member) } },
    { verb: 'card', args: { from: owner.publicKey, text: text, sig: sigOver('') } },
    { verb: 'reply', args: { from: owner.publicKey, hash: 'ab'.repeat(32), text: text, sig: sigOver('') } },
    { verb: 'face.answer', upload: true, args: { from: owner.publicKey, text: text } },
    { verb: 'face.feed', upload: true, args: { from: owner.publicKey, text: text } },
  ]) {
    const r = await call(G.base, d, d.args, null, d.upload ? claimed : '', d.upload ? { keepOpen: true } : undefined);
    const checked = r && /"code":"(bad-request|no-such-argument|no-such-verb)"/.test(r.text || '');
    if (!r || !(r.status >= 400 && r.status < 500) || checked) took.push(d.verb + ' ' + (r && r.status));
  }
  return took.length === 0;
}, test.limit.slow, { why: 'it posts five signed calls to the scratch relay' });
test.run('a signed post whose text is not JSON, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(71); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text is a JSON array, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(72); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a huge string, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(73); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a signed post whose text holds a NUL, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(74); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with no Content-Type posted to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(75); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body sent as text/plain to spirit.relay.face.feed at /spirit is answered, and the relay still answers', 0.2, function () { return door(76); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body cut off half-way, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(77); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body one byte past the largest allowed, posted to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(78); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a post whose Content-Length is far past what is sent, to spirit.relay.face.feed at /spirit, is answered, and the relay still answers', 0.2, function () { return door(79); }, test.limit.long, { why: 'the relay may hold the open request to its timeout' });
test.run('a body that is not JSON called as spirit.relay.face.login under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(80); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object called as spirit.relay.face.login under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(81); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string called as spirit.relay.face.login under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(82); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null called as spirit.relay.face.login under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(83); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep called as spirit.relay.face.login under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(84); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key called as spirit.relay.face.login under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(85); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key called as spirit.relay.face.login under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(86); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes called as spirit.relay.face.login under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(87); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body that is not JSON called as spirit.relay.face.call under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(88); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON body that is not an object called as spirit.relay.face.call under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(89); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a bare JSON string called as spirit.relay.face.call under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(90); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a JSON null called as spirit.relay.face.call under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(91); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body nested 5000 levels deep called as spirit.relay.face.call under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(92); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a __proto__ key called as spirit.relay.face.call under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(93); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body with a constructor key called as spirit.relay.face.call under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(94); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a body of invalid UTF-8 bytes called as spirit.relay.face.call under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(95); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of /face/allowed with the domain %00, under a face\'s host, is answered, and the relay still answers', 0.2, function () { return door(96); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of /face/allowed with a domain of 9000 a\'s, under a face\'s host, is answered, and the relay still answers', 0.2, function () { return door(97); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a GET of /face/file, an address gone with faceFile, with the path ..%2f..%2frelay-state, under a face\'s host, is answered 404, and the relay still answers', 0.2, function () { return door(98); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a call of spirit.relay.face.events, the old /face/stream, under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(99); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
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
test.run('a GET of the path /zz/../../spirit/state/identity.json is answered, and the relay still answers', 0.2, function () { return door(126); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /zz/../../spirit/state/identity.json is answered, and the relay still answers', 0.2, function () { return door(127); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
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
test.run('a GET of the path /zz/../../spirit/state/identity.json under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(162); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
test.run('a POST to the path /zz/../../spirit/state/identity.json under a face\'s host is answered, and the relay still answers', 0.2, function () { return door(163); }, test.limit.slow, { why: 'it sends a raw request, then a plain one, to the relay' });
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

test.run('the scratch relay is still running and answers', 0.2, async function () {
  if (!G.list) return false;
  const relay = G.relay;
  return (running(relay.child) && await G.plain()) || false;
}, test.limit.slow, { why: 'it asks the scratch relay a plain request' });

const BAN = { R: null, last: null, sent: 0 };
test.run('a stranger that posts too early a thousand and more times is told to wait a finite time, an hour at most', 0.4, async function () {
  BAN.R = BOTH.P;
  if (!BAN.R.up) return false;
  HOST = new URL(BAN.R.base).host;
  for (let i = 0; i < 1100; i += 100) {
    const rs = await Promise.all(Array.from({ length: 100 }, function () { return post(BAN.R.base, 'card', cardAsk(BAN.R).body); }));
    rs.forEach(function (r) { BAN.sent += 1; if (r && r.status === 429) BAN.last = r; });
  }
  let wait = NaN;
  try { const o = JSON.parse(/\{[\s\S]*\}/.exec(BAN.last.text)[0]); wait = o.retryAfterMs === null ? Infinity : Number(o.retryAfterMs); } catch (e) { wait = NaN; }
  return (BAN.sent === 1100 && Number.isFinite(wait) && wait > 0 && wait <= 3600000) || false;
}, test.limit.slow, { why: 'it posts over a thousand times to a scratch relay' });
test.run('the two scratch relays are let go', 0.2, async function () {
  return (await letBothGo()) || false;
}, test.limit.slow, { why: 'it stops the two scratch relays' });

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
test.run('no script keeps a column named publicLabel: no SQL names it, one label column', 0.4, function () {
  const hits = jobRun.runSync({ command: 'git', args: ['grep', '-l', '-E', '(CREATE|ALTER|INSERT|SELECT|UPDATE|INDEX).*\\bpublicLabel\\b|\\bpublicLabel[[:space:]]+(TEXT|INTEGER)', '--', 'spirit/', ':!*/test/*'], cwd: RUN });
  return (hits.exitCode === 1 && hits.stdout === '') || false;
}, test.limit.slow, { why: 'it runs git grep over the scripts' });
