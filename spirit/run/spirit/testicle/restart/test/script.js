'use strict';

const jobRun = spirit.requireScript('spirit/job/run/script.js');
const test = spirit.requireScript('spirit/testicle/testReport/script.js');
const H = spirit.requireScript('spirit/testicle/headLessChrome/script.js');
const R = spirit.requireScript('spirit/testicle/restart/script.js');

const RS = {};
const pidOf = function (n) { const L = spirit.requireScript('spirit/testicle/labNodes/script.js'); try { return require('fs').readFileSync(require('path').join(L.NODES, require('path').basename(n.root) + '.pid'), 'utf8').trim(); } catch (e) { return ''; } };
const answersAt = function (base) { return H.labCall(new URL(base).port, 'spirit.branch').then(function (r) { return r.status === 200; }); };
test.after(async function () {
  if (!RS.n || !RS.n.base) return;
  if (RS.busy) { try { await RS.busy; } catch (e) {  } }
  if (!(await answersAt(RS.n.base))) await RS.r.start();
});
test.run('the provided node\'s stop leaves its address answering nothing', 0.4, async function () {
  RS.n = await H.providedNode({});
  if (!RS.n.up) return false;
  RS.r = R.restarter(RS.n);
  RS.pid = pidOf(RS.n);
  RS.stopped = await (RS.busy = RS.r.stop());
  return (RS.stopped && !(await answersAt(RS.n.base))) || false;
}, test.limit.slow, { why: 'it stops the provided node and waits until its address answers nothing' });
test.run('the provided node\'s start brings it back on the same address', 0.4, async function () {
  if (!RS.stopped) return false;
  RS.started = await (RS.busy = RS.r.start());
  return (RS.started && (await answersAt(RS.n.base))) || false;
}, test.limit.slow, { why: 'it starts the provided node again and waits until it answers' });
test.run('the node started again is noted as the lab node\'s, so the world\'s release stops it', 0.4, function () {
  if (!RS.started) return false;
  const now = pidOf(RS.n);
  return (!!now && now !== RS.pid) || false;
}, test.limit.quick);
const parentOf = function (pid) {
  try {
    if (process.platform === 'win32') return Number(jobRun.runSync({ command: 'powershell', args: ['-NoProfile', '-Command', '(Get-CimInstance Win32_Process -Filter "ProcessId=' + pid + '").ParentProcessId'] }).stdout.trim());
    return Number(require('fs').readFileSync('/proc/' + pid + '/stat', 'utf8').replace(/^.*\)\s+\S+\s+/, '').split(' ')[0]);
  } catch (e) { return NaN; }
};
const envOf = function (pid) {
  if (process.platform === 'win32') return null;
  try { return require('fs').readFileSync('/proc/' + pid + '/environ', 'latin1'); } catch (e) { return null; }
};
test.run('the node started again is no process the suite left: its parent is not the suite, and where its environment can be read it holds no SPIRIT_ variable', 0.4, function () {
  if (!RS.started) return false;
  const pid = Number(pidOf(RS.n));
  const p = parentOf(pid);
  const e = envOf(pid);
  const clean = e === null ? process.platform === 'win32' : e.split('\0').every(function (kv) { return !/^SPIRIT_/.test(kv); });
  return (Number.isFinite(p) && p !== process.pid && clean) || false;
}, test.limit.slow, { why: 'on Windows it asks PowerShell for the parent' });
test.run('the provided node\'s restart stops it and brings it back on the same address', 0.4, async function () {
  if (!RS.started) return false;
  const before = pidOf(RS.n);
  const up = await (RS.busy = RS.r.restart());
  return (up && (await answersAt(RS.n.base)) && pidOf(RS.n) !== before) || false;
}, test.limit.slow, { why: 'it restarts the provided node and waits until it answers' });

{
  let node, chrome, made, asked0 = 0;
  test.run('a search on the provided node\'s face page, asking through its own search and refreshed as its mounter does, draws its first answer', 0.2, async function () {
    node = await H.providedNode();
    chrome = await H.providedPage(H.findChrome());
    if (!node.up || chrome.error) return false;
    await chrome.send('Page.navigate', { url: node.base + '/' });
    await H.until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.readyPromise && document.body)'); }, 20000);
    made = await chrome.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/script.js"); }).then(function () { ' +
      'window.__r = { asked: 0, up: false }; spirit.eventStream.subscribe({ onConnection: function (u) { if (u) window.__r.up = true; } }); var b = document.createElement("div"); b.id = "zz-r"; b.style.cssText = "width:400px;height:300px"; document.body.appendChild(b); ' +
      'window.__r.h = spirit.element.search.create(b, { verb: "zz.search", columns: [{ field: "name", label: "Name" }], name: function (r) { return r.name; }, ' +
      '  search: function () { window.__r.asked += 1; var n = window.__r.asked; return Promise.resolve({ status: 200, body: { items: [{ key: "k" + n, label: JSON.stringify({ name: "answer " + n }) }], more: false } }); } }); ' +
      'window.__r.h.refresh(); return "made"; }, function () { return null; })');
    if (made !== 'made') return false;
    const first = await H.until(function () { return chrome.evaluate('window.__r.asked >= 1 && document.body.innerText.indexOf("answer 1") !== -1'); }, 10000);
    const linked = await H.until(function () { return chrome.evaluate('window.__r.up === true'); }, 15000);
    asked0 = await chrome.evaluate('window.__r.asked');
    return (!!first && !!linked) || false;
  }, test.limit.slow, { setup: true, why: 'it opens Chrome on the provided node and waits for the stream' });
  test.run('when the node restarts under the search and the stream is back, the search asks once more by itself, nothing typed', 0.8, async function () {
    if (made !== 'made') return false;
    await (RS.busy = R.restarter(node).restart());
    if (!node.up) return false;
    const again = await H.until(function () { return chrome.evaluate('window.__r.asked > ' + asked0); }, 15000);
    return !!again || false;
  }, test.limit.slow, { why: 'it restarts the node and waits for the search' });
  test.run('the new answer is merged, so the row the search held and the row it brought are both drawn', 0.8, async function () {
    if (made !== 'made') return false;
    const text = String(await chrome.evaluate('document.body.innerText'));
    return (text.indexOf('answer 1') !== -1 && text.indexOf('answer 2') !== -1) || false;
  }, test.limit.slow, { why: 'it waits on a Chrome page, which takes past a second on Windows' });
  const free = async function () {
    if (free.done) return;
    free.done = true;
    if (chrome && chrome.kid) chrome.kid.kill();
  };
  test.after(free);
}

test.forScript('spirit/relay/server/script.js', function () {
const path = require('path');
const LOADER = spirit;
const http = require('http');
const net = require('net');
const { sleep, until: when, scratchRelay, scratchFaceRelay, scratchNode, providedNode, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const FP = { R: null };
function own() { return 'https://' + FP.R.members.harbour.host; }
const ASK_MS = 10000;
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
function callBody(d, body) {
  const g = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');
  return d.upload ? g : Buffer.concat([Buffer.from('{"call":"spirit.relay.' + d.verb + '","args":', 'utf8'), g, Buffer.from('}', 'utf8')]);
}
function callHead(d, len, type, host, extra) { return postHead('/spirit', len, type, host, (d.upload ? 'X-Spirit-Call: spirit.relay.' + d.verb + '\r\n' : '') + (extra || '')); }
function call(base, d, body, host, extra, opts) { const b = callBody(d, body); return raw(base, callHead(d, b.length, undefined, host, extra), b, opts); }
function post(base, verb, args, host) { return call(base, { verb: verb }, args, host); }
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
const BA = { R: null, got: {} };
async function answered(headers) {
  const R = BA.R;
  const m = R.members.harbour;
  const from = R.lines.length;
  const viewer = new Promise(function (resolve) {
    const b = JSON.stringify({ call: 'spirit.relay.face.call', args: { request: JSON.stringify({ call: 'spirit.card', args: {} }) } });
    const q = http.request({ host: '127.0.0.1', port: R.port, path: '/spirit', method: 'POST', headers: { Host: m.host, Origin: 'https://' + m.host, Cookie: 'spirit_face=' + m.sid, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(b) } }, function (r) { r.resume(); resolve(r.statusCode); });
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
  return { viewer: await viewer };
}
const HN = { R: null, R2: null, plain: null, hinted: null };

const NA = { a: null, relay: null, ka: '', rk: '', stream: null, card: null, own: null, relayTree: null };
test.after(async function () {
  try { if (NA.stream) NA.stream.close(); } catch (e) {  }
  for (const n of [NA.a, NA.relay]) { try { if (n) await n.release(); } catch (e) {  } }
});
const nodeCard = LOADER.requireScript('spirit/nodeCard/script.js');
const relayAuth = LOADER.requireScript('spirit/relayAuth/script.js');
const trunkNA = function (names) {
  return (Array.isArray(names) ? names : []).filter(function (k) { return /^spirit\./.test(k) && !/^spirit\.app(\.|$)/.test(k); });
};
const parsedNA = function (t) { try { return JSON.parse(t); } catch (e) { return null; } };
async function askNA(n, call, args) {
  if (!n || !n.up) return { status: 0, body: null };
  return labCall(n.port, call, args);
}
function claimed(n, args) { return when(function () { return askNA(n, 'spirit.contact.claim', args).then(function (r) { return r.status === 201; }); }, 15000); }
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
    }).catch(function () {  });
  return out;
}
test.run('a scratch node seated as the owner of a scratch relay comes up', 0.2, async function () {
  for (const k of ['R', 'R2']) { const r = HN[k]; HN[k] = null; try { if (r && r.release) await r.release(); else if (r && r.stop) await r.stop(); } catch (e) {  } }
  NA.a = await scratchNode();
  if (!NA.a || !NA.a.up) return false;
  NA.ka = relayAuth.loadIdentity(NA.a.run).publicKey;
  NA.relay = await scratchRelay({ owner: relayAuth.loadIdentity(NA.a.run) });
  if (!NA.relay || !NA.relay.up) return false;
  NA.rk = relayAuth.loadIdentity(NA.relay.run).publicKey;
  if ((await askNA(NA.a, 'spirit.contact.add', { url: NA.relay.base, label: 'Zz Relay' })).status !== 200) return false;
  await NA.a.restart();
  NA.stream = listenNA(NA.a);
  if (!(await claimed(NA.a, { key: NA.rk, name: 'zzown' }))) return false;
  const ownB = (await askNA(NA.a, 'spirit.branch', {})).body;
  NA.own = ownB && Array.isArray(ownB.branches) ? ownB.branches : null;
  return Array.isArray(NA.own) || false;
}, test.limit.long, { why: 'it starts a scratch relay and a scratch node, restarts the node and seats it' });
test.run('the relay answers the plain card ask as a node does: its receipt carries its node card, signed by the relay', 0.4, async function () {
  if (!NA.rk || !NA.stream) return false;
  const r = await askNA(NA.a, 'spirit.peer.post', { to: NA.rk, text: JSON.stringify({ v: 1, body: { card: true } }) });
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (r.status !== 202 || !hash) return false;
  const until = Date.now() + 15000;
  let end = null;
  while (Date.now() < until && !end) {
    end = NA.stream.events.filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash && ['delivered', 'failed', 'expired'].indexOf(e.data.status) !== -1; })[0] || null;
    if (!end) await sleep(50);
  }
  const fields = end && end.data.status === 'delivered' && typeof end.data.text === 'string' ? nodeCard.verify(end.data.text) : null;
  return (!!fields && fields.publicKey === NA.rk) || false;
}, test.limit.long, { why: 'it waits up to 15 s for the card post to end' });
async function peerAskNA(call, args, to) {
  const body = { call: call, args: args || {} };
  const code = 'const S = require(' + JSON.stringify(path.join(NA.a.run, 'spirit', 'script.js')) + ');' +
    'Promise.resolve(S.peerPost(' + JSON.stringify(to || NA.rk) + ', "call", ' + JSON.stringify(body) + ')).then(function (r) { process.stdout.write("\\n@@" + JSON.stringify(r === undefined ? null : r) + "\\n"); process.exit(0); }, function () { process.stdout.write("\\n@@null\\n"); process.exit(0); });';
  const out = (await childNode.runAsync({ args: ['-e', code], cwd: NA.a.run, limitMs: 25000 })).stdout;
  const m = /\n@@(.*)\n/.exec(out);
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
test.run('the relay\'s branch names hold every trunk branch a peer may reach that a node\'s own answer names, answered by the node\'s own code', 0.4, function () {
  if (!NA.relayTree || !NA.own) return false;
  const trunk = trunkNA(NA.own).filter(function (k) { return k !== 'spirit.peer'; });
  return (trunk.length > 0 && trunk.every(function (k) { return NA.relayTree.indexOf(k) !== -1; })) || false;
}, test.limit.quick);
test.run('asked spirit.verb for spirit.relay, the relay answers its owner every verb of spirit/relay/script.js, sorted, nothing else', 0.4, async function () {
  if (!NA.rk || !NA.a) return false;
  const got = await peerAskNA('spirit.verb', { branch: 'spirit.relay', which: '' });
  let own = [];
  try { const v = ((await Promise.resolve(LOADER.requireScript('spirit/relay/script.js'))) || {}).verbs; own = (Array.isArray(v) ? v.slice() : Object.keys(v || {})).sort(); } catch (e) { own = []; }
  const verbs = got && Array.isArray(got.verbs) ? got.verbs : null;
  return (own.length > 0 && !!verbs && JSON.stringify(verbs) === JSON.stringify(own)) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
const nodeStore = LOADER.requireScript('spirit/nodeStore/script.js');
const ONE = { b: null, kb: '', streamB: null, labelled: null, seated: false };
test.after(async function () {
  try { if (ONE.streamB) ONE.streamB.close(); } catch (e) {  }
  try { if (ONE.b) await ONE.b.release(); } catch (e) {  }
});
function relayRow(key) {
  if (!NA.relay || !key) return null;
  let s = null;
  try {
    s = nodeStore.open(NA.relay.run);
    return s && s.contact && typeof s.contact.get === 'function' ? s.contact.get(key) : null;
  } catch (e) { return null; } finally { try { if (s && typeof s.close === 'function') s.close(); } catch (e) {  } }
}
async function rowUntil(key, fit, ms) {
  const until = Date.now() + ms;
  let r = relayRow(key);
  while (!(r && fit(r)) && Date.now() < until) { await sleep(50); r = relayRow(key); }
  return (r && fit(r)) ? r : null;
}
async function relayAsk(n, stream, body) {
  const r = await askNA(n, 'spirit.peer.post', { to: NA.rk, text: JSON.stringify({ app: 'relay', body: body }) });
  const hash = r.body && typeof r.body.hash === 'string' ? r.body.hash : '';
  if (r.status !== 202 || !hash) return null;
  const until = Date.now() + 15000;
  let end = null;
  while (Date.now() < until && !end) {
    end = stream.events.filter(function (e) { return e.kind === 'spirit.peer' && !!e.data && e.data.hash === hash && ['delivered', 'failed', 'expired'].indexOf(e.data.status) !== -1; })[0] || null;
    if (!end) await sleep(50);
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
  return true;
}, test.limit.long, { why: 'it starts a scratch node and restarts it' });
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
test.run('on the relay, a member row\'s label is the name the member sent', 0.4, function () {
  const r = relayRow(NA.ka);
  return (!!r && r.label === 'zzown') || false;
}, test.limit.quick);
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
test.run('zzbee takes a seat on the relay by the owner\'s invite, and the owner holds a row for it', 0.2, async function () {
  if (!ONE.streamB || !NA.stream) return false;
  const inv = await relayAsk(NA.a, NA.stream, { invite: { label: 'zzbee', days: 1 } });
  const token = (inv && inv.body && inv.body.body && inv.body.body.invite && inv.body.body.invite.token) || '';
  if (!token) return false;
  if (!(await claimed(ONE.b, { key: NA.rk, name: 'zzbee', invite: token, inviteLabel: 'zzbee' }))) return false;
  ONE.seated = await when(function () { return askNA(NA.a, 'spirit.peer.acquire', { publicKey: ONE.kb, publicLabel: 'Zz Bee' }).then(function (r) { return r.status === 201; }); }, 10000);
  return ONE.seated || false;
}, test.limit.long, { why: 'it mints an invite through the relay and seats the second node' });
test.run('a stranger\'s search on the relay finds a member by the name the member sent', 0.4, async function () {
  if (!ONE.seated) return false;
  return !!(await when(async function () {
    ONE.byOwn = await relayAsk(ONE.b, ONE.streamB, { search: { q: 'zzown' } });
    return !!ONE.byOwn && ONE.byOwn.text.indexOf(NA.ka) !== -1;
  }, 15000)) || false;
}, test.limit.long, { why: 'it posts a search to the relay and waits up to 15 s for its receipt' });
test.run('a stranger\'s search on the relay is ranked by the members\' own names alone: the owner\'s own name for a member neither raises it nor is answered, nor are the face logins, the email or emailVerified', 0.6, async function () {
  if (!ONE.labelled || !ONE.byOwn || ONE.byOwn.text.indexOf(NA.ka) === -1) return false;
  const byMine = await relayAsk(ONE.b, ONE.streamB, { search: { q: 'Zzsecret' } });
  let matches = null;
  try { matches = JSON.parse(byMine.text).body.matches; } catch (e) { matches = null; }
  if (!Array.isArray(matches) || !matches.length) return false;
  const publicOnly = matches.map(function (m) { return { publicKey: m.publicKey, publicLabel: m.publicLabel, claimedAt: Number(m.claimed) || 0, via: null }; });
  const expected = LOADER.requireScript('spirit/relay/peerRank/script.js').rank(publicOnly, 'Zzsecret').rows.map(function (r) { return r.publicKey; });
  const got = matches.map(function (m) { return m.publicKey; });
  return (JSON.stringify(got) === JSON.stringify(expected) && !/Zzsecret|faceLogins|"email"|emailVerified|myLabel/.test(byMine.text + ONE.byOwn.text)) || false;
}, test.limit.long, { why: 'it posts a search to the relay and waits up to 15 s for its receipt' });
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
test.run('on a relay an application for a face name is refused as a relay, where a node refuses it otherwise', 0.6, async function () {
  if (!ONE.seated) return false;
  const node = await askNA(NA.a, 'spirit.contact.face', { key: ONE.kb, name: 'zzface' });
  const there = await peerAskNA('spirit.contact.face', { key: ONE.kb, name: 'zzface' });
  const notListed = /no relay on this node/;
  return (node.status === 404 && !!node.body && notListed.test(String(node.body.error || '')) && !!there && there.ok === false &&
    there.argument !== 'key' && there.error === 'a relay applies for no face name' && (there.status === undefined || there.status === 403)) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
const P11 = { relay: null, rk: '', seated: false };
test.after(async function () { try { if (P11.relay) await P11.relay.release(); } catch (e) {  } });
test.run('a relay of one seat, owned by the same node, takes its owner\'s claim into that seat', 0.2, async function () {
  if (!NA.a || !NA.stream) return false;
  P11.relay = await scratchRelay({ owner: relayAuth.loadIdentity(NA.a.run), ramLimitMB: 1 });
  if (!P11.relay || !P11.relay.up) return false;
  P11.rk = relayAuth.loadIdentity(P11.relay.run).publicKey;
  if ((await askNA(NA.a, 'spirit.contact.add', { url: P11.relay.base, label: 'Zz One Seat' })).status !== 200) return false;
  await NA.a.restart();
  NA.stream = listenNA(NA.a);
  P11.seated = await claimed(NA.a, { key: P11.rk, name: 'zzone' });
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
    if (!end) await sleep(50);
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
    try { s = nodeStore.open(P11.relay.run); r = s.contact.get(ONE.kb); } catch (e) { r = null; } finally { try { if (s && s.close) s.close(); } catch (e) {  } }
    if (!r) await sleep(50);
  }
  P11.shadow = !!r && r.keep !== true && r.member !== true;
  return P11.shadow || false;
}, test.limit.long, { why: 'it lists the relay on the second node and reads the relay\'s node.db for up to 10 s' });
test.run('past its one seat, the owner\'s add-contact on his relay is refused relay-full, and the key is not kept', 0.6, async function () {
  if (!P11.shadow) return false;
  const said = await peerAskNA('spirit.contact.accept', { publicKey: ONE.kb }, P11.rk);
  let r = null;
  let s = null;
  try { s = nodeStore.open(P11.relay.run); r = s.contact.get(ONE.kb); } catch (e) { r = null; } finally { try { if (s && s.close) s.close(); } catch (e) {  } }
  return (!!said && said.ok === false && /^this relay is full/.test(String(said.error || '')) && (said.status === undefined || said.status === 507) &&
    !!r && r.keep !== true && r.member !== true) || false;
}, test.limit.long, { why: 'it asks the relay through the spirit object, waiting up to 25 s for its answer' });
});

const AGENT = 'spirit.app.agent';
const call = function (base, verb, args) { return H.labCall(new URL(base).port, verb, args); };
const debugAnswers = function (r) { return r.status === 200 && !!r.body && typeof r.body.debug === 'boolean'; };
const serverUp = function (base) { return H.until(function () { return call(base, AGENT + '.debug', {}).then(debugAnswers); }, 30000); };
test.after(async function () {
  if (!RS.n || !RS.n.base || RS.agentWasOn !== false) return;
  await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: false });
});
test.run('a restarted node starts the active agent\'s server', 0.2, async function () {
  if (!RS.started) return false;
  RS.agentWasOn = debugAnswers(await call(RS.n.base, AGENT + '.debug', {}));
  await call(RS.n.base, 'spirit.app.active', { key: AGENT, active: true });
  await serverUp(RS.n.base);
  return (await (RS.busy = RS.r.restart()) && await serverUp(RS.n.base)) ? true : false;
}, test.limit.slow, { why: 'it restarts the provided node' });
