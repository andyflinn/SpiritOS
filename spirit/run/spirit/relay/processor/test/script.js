'use strict';


const fs = require('fs');
const path = require('path');
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = S.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/relay/' + name + tempAsked); }
function closeStoresUnder(top) {
  const NS = S.requireScript('spirit/nodeStore/script.js');
  (function walk(dir, depth) {
    let names = [];
    try { names = fs.readdirSync(dir); } catch (e) { return; }
    if (names.indexOf('node.db') !== -1 && path.basename(dir) === 'state') { try { NS.open(path.dirname(path.dirname(dir))).close(); } catch (e) {  } }
    if (depth > 6) return;
    names.forEach(function (n) { const p = path.join(dir, n); try { if (fs.statSync(p).isDirectory()) walk(p, depth + 1); } catch (e) {  } });
  }(top, 0));
}

const BUILT = [];
test.after(function () { BUILT.splice(0).forEach(function (r) { try { if (r && typeof r.close === 'function') r.close(); } catch (e) {  } }); });
function memoryRelay(noMail) {
  const home = ownTemp('spirit-relay-');
  const planted = S.requireScript('spirit/relayAuth/script.js');
  planted.saveIdentity(home, planted.generateIdentity('relay'));
  planted.nameIdentity(home, 'relay');
  planted.writeOwner(home, planted.generateIdentity('owner').publicKey);
  fs.mkdirSync(path.join(home, 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(home, 'spirit', 'state', 'face.json'), JSON.stringify({ domain: 'relay.example' }));
  const mails = [];
  let now = Date.now();
  const deps = { now: function () { return now; } };
  if (!noMail) deps.sendMail = function (m) { mails.push(m); return Promise.resolve({ ok: true }); };
  const relay = S.requireScript('spirit/relay/processor/script.js').createRelay(home, deps);
  BUILT.push(relay);
  return { home: home, relay: relay, mails: mails, auth: planted, later: function (ms) { now += ms; } };
}

const W = { R: null };
const auth = S.requireScript('spirit/relayAuth/script.js');
let n = 0;
function ask(link) {
  n += 1;
  const who = auth.generateIdentity('asker' + n);
  const before = W.R.mails.length;
  let said = null;
  try { said = W.R.relay.join(who.publicKey, 'asker' + n + '@example.org', link, ''); } catch (e) { said = { ok: false }; }
  return { said: said || {}, mail: W.R.mails.length > before ? W.R.mails[W.R.mails.length - 1] : null };
}
test.run('a scratch relay comes up with its mail kept', 0.2, function () {
  W.R = memoryRelay();
  return !!(W.R && W.R.relay);
}, { why: 'it plants a scratch relay, a copy of the tree' });

const NODE = 'http://127.0.0.1:65432/face.html?app=join';
test.run('the link a node sends, http://127.0.0.1:65432/face.html?app=join, is mailed', 0.2, function () {
  if (!W.R) return false;
  const a = ask(NODE);
  return (a.said.ok === true && !!a.mail && a.mail.text.indexOf(NODE) !== -1) || false;
});
test.run('the same link with no port is mailed', 0.2, function () {
  if (!W.R) return false;
  const b = ask('http://127.0.0.1/face.html?app=join');
  return (b.said.ok === true && !!b.mail) || false;
});
const mailed = function (link) {
  if (!W.R) return false;
  const r = ask(link);
  return (r.said.ok === false && !r.mail) || false;
};
test.run('a link to https://127.0.0.1:65432/face.html is refused and no mail is sent, as the scheme is not exactly http', 0.8, function () { return mailed('https://127.0.0.1:65432/face.html'); });
test.run('a link to http://localhost:65432/face.html is refused and no mail is sent, as the host is not exactly 127.0.0.1', 0.8, function () { return mailed('http://localhost:65432/face.html'); });
test.run('a link to http://evil.com/face.html is refused and no mail is sent, as the host is another site', 0.8, function () { return mailed('http://evil.com/face.html'); });
test.run('a link to http://127.0.0.1.evil.com/face.html is refused and no mail is sent, as its host only begins with 127.0.0.1', 0.8, function () { return mailed('http://127.0.0.1.evil.com/face.html'); });
test.run('a link to http://127.0.0.1:1@evil.com/face.html is refused, no mail sent: a user and password before an @, the site evil.com', 0.8, function () { return mailed('http://127.0.0.1:1@evil.com/face.html'); });
test.run('a link to http://user@127.0.0.1:65432/face.html is refused, no mail sent: a user name before an @, even on 127.0.0.1', 0.8, function () { return mailed('http://user@127.0.0.1:65432/face.html'); });
test.run('a link to http://127.0.0.2:65432/face.html is refused, no mail sent: another loopback address, not exactly 127.0.0.1', 0.8, function () { return mailed('http://127.0.0.2:65432/face.html'); });
test.run('a link to http://evil.com/?http://127.0.0.1:65432/ is refused, no mail sent: 127.0.0.1 only in the query, the site evil.com', 0.8, function () { return mailed('http://evil.com/?http://127.0.0.1:65432/'); });

const SAY = 'Open your face by typing its address or from your bookmark, never from a link in a mail, and paste this token into its Log in field.';
const L = { login: null, text: '', token: '' };
test.run('asked with the member\'s own email, the relay mails a login', 0.2, function () {
  if (!W.R) return false;
  const R = W.R;
  const bert = auth.generateIdentity('bert');
  try {
    R.later(2 * 60 * 1000);
    R.relay.join(bert.publicKey, 'bert@example.org', NODE, '');
    const code = ((/[?&]join=([A-Za-z0-9_-]+)/.exec((R.mails[R.mails.length - 1] || {}).text || '')) || [])[1] || '';
    R.relay.joinConfirm(bert.publicKey, code, '');
    S.requireScript('spirit/nodeStore/script.js').open(R.home).members.setFace(bert.publicKey, 'harbour', 'bert@example.org');
    R.later(2 * 60 * 1000);
    const before = R.mails.length;
    R.relay.faceLogin('harbour', 'bert@example.org');
    L.login = R.mails.length > before ? R.mails[R.mails.length - 1] : null;
  } catch (e) { L.login = null; }
  L.text = String((L.login && L.login.text) || '');
  const lines = L.text.split(/\r?\n/).map(function (l) { return l.trim(); });
  L.token = lines.filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0] || '';
  return !!L.login;
});
test.run('the token stands on a line of its own', 0.2, function () { return !!L.token; });
test.run('the login mail says where to paste the token: into the Log in field of the face, opened by its address and never from a link', 0.2, function () {
  return L.text.indexOf(SAY) !== -1;
});
test.run('the login mail holds no link', 0.8, function () { return (!!L.login && !/https?:\/\/|www\./i.test(L.text)); });
test.run('the login mail does not write out the face\'s address', 0.2, function () {
  return (!!L.login && !/harbour\.relay\.example|relay\.example/i.test(L.text));
});
test.run('the token, pasted into the Log in field, logs in', 0.2, function () {
  if (!W.R) return false;
  let pasted = null;
  try { pasted = L.token ? W.R.relay.faceLogin('harbour', L.token) : null; } catch (e) { pasted = null; }
  return (!!pasted && pasted.loggedIn === true);
});

const MEMBERS = 500;
function wordOf(stem, i) { let w = ''; let n = i; do { w = String.fromCharCode(97 + (n % 26)) + w; n = Math.floor(n / 26); } while (n > 0); return stem + w; }
const GAP_MS = 250;
const LS = { home: null, box: null, asker: null, heard: [], seated: 0, len: 0, posted: null, worst: 0, answered: false, ran: false };
test.run('a relay stands with its owner, and 500 members have their keys, each signing its claim and its stream', 0.2, function () {
  LS.home = ownTemp('spirit-relay-search-');
  fs.mkdirSync(path.join(LS.home, 'spirit', 'state'), { recursive: true });
  auth.saveIdentity(LS.home, auth.generateIdentity('relay'));
  const owner = auth.generateIdentity('owner');
  auth.writeOwner(LS.home, owner.publicKey);
  const box = LS.box = S.requireScript('spirit/relay/processor/script.js').createRelay(LS.home);
  box.claim('owner', auth.sign(owner.privateKey, auth.claimMessage('owner')), owner.publicKey);
  LS.keys = [];
  for (let i = 0; i < MEMBERS; i++) {
    const name = wordOf('m', i);
    const id = auth.generateIdentity(name);
    LS.keys.push({ name: name, id: id, claim: auth.sign(id.privateKey, auth.claimMessage(name)), stream: auth.sign(id.privateKey, auth.streamMessage(id.publicKey, box.relayPublicKey())) });
  }
  return LS.keys.length === MEMBERS;
}, { setup: true, why: 'it makes 500 key pairs and their signatures' });
test.run('500 members are seated and connected', 0.2, function () {
  const box = LS.box;
  if (!box || !LS.keys) return false;
  for (const k of LS.keys) {
    const id = k.id;
    const minted = box.mint('owner', k.name, 7, '');
    if (!minted || !minted.invite) continue;
    const c = box.claim(k.name, k.claim, id.publicKey, null, minted.invite.token, k.name);
    if (!c || c.ok === false) continue;
    const sink = { write: function (chunk) { if (id === LS.asker) LS.heard.push(String(chunk)); return true; }, close: function () {} };
    if (!LS.asker) LS.asker = id;
    const st = box.streamOpen(id.publicKey, k.stream, sink);
    if (st && st.ok === false) continue;
    LS.seated += 1;
  }
  return LS.seated === MEMBERS;
}, { why: 'it seats and connects 500 members, each signed' });
test.run('the search thrown is at least 12000 characters, near 3/4 of the payload', 0.2, function () {
  if (!LS.box || !LS.asker) return false;
  const limits = S.requireScript('spirit/limits/script.js');
  const seal = S.requireScript('spirit/seal/script.js');
  const box = LS.box;
  const relayKey = box.relayPublicKey();
  const sealedAsk = function (len) {
    const q = ('abcdefghij ').repeat(Math.ceil(len / 11)).slice(0, len);
    const sealed = seal.seal(box.relaySealKey(), LS.asker.publicKey, relayKey, JSON.stringify({ call: 'spirit.relay.search', args: { q: q } }));
    return JSON.stringify(sealed);
  };
  let len = Math.floor(limits.PAYLOAD_MAX * 3 / 4); let text = sealedAsk(len);
  while (len > 1000 && Buffer.byteLength(text, 'utf8') > limits.PAYLOAD_MAX) { len -= 250; text = sealedAsk(len); }
  LS.len = len; LS.text = text;
  return len >= 12000;
});
test.run('the relay takes the search', 0.2, async function () {
  if (!LS.text) return false;
  const box = LS.box; const asker = LS.asker; const relayKey = box.relayPublicKey(); const text = LS.text;
  let last = Date.now(); let gap = 0;
  const tick = setInterval(function () { const t = Date.now(); gap = Math.max(gap, t - last); last = t; }, 5);
  const before = LS.heard.length;
  const t0 = Date.now();
  LS.posted = box.routePost(asker.publicKey, relayKey, text, auth.sign(asker.privateKey, auth.postMessage(asker.publicKey, relayKey, text)), undefined, undefined, 'spirit.relay.search');
  const inPost = Date.now() - t0;
  for (let i = 0; i < 200 && !LS.answered; i++) { await new Promise(function (r) { setTimeout(r, 25); }); LS.answered = LS.heard.length > before; }
  clearInterval(tick);
  LS.worst = Math.max(gap, inPost);
  LS.ran = true;
  return (!!LS.posted && LS.posted.ok !== false);
}, { why: 'it waits up to 5 s for the long search to be answered' });
test.run('while the relay searches, it keeps answering: its event loop never waited more than 250 ms', 0.2, function () {
  if (!LS.ran) return false;
  return LS.worst <= GAP_MS;
});
test.run('the long search is answered', 0.2, function () {
  if (!LS.ran) return false;
  return LS.answered === true;
});

const http = require('http');
const H = S.requireScript('spirit/testicle/headLessChrome/script.js');
const F = { R: null, M: null, opened: [], face: null, one: null, two: null, again: null, three: null, opensNow: 0 };
function openFace() {
  return new Promise(function (resolve) {
    const f = { lines: [], ended: false, status: 0 };
    const body = JSON.stringify({ call: 'spirit.relay.face.events', args: {} });
    const req = http.request({ host: '127.0.0.1', port: F.R.port, path: '/spirit', method: 'POST', headers: { host: F.M.host, origin: 'https://' + F.M.host, 'content-type': 'application/json', 'content-length': Buffer.byteLength(body), cookie: 'spirit_face=' + F.M.sid } }, function (res) {
      f.status = res.statusCode;
      res.setEncoding('utf8');
      res.on('data', function (d) { f.lines.push(d); });
      res.on('end', function () { f.ended = true; });
      res.on('close', function () { f.ended = true; });
    });
    req.on('error', function () { f.ended = true; });
    req.end(body);
    f.req = req;
    F.opened.push(f);
    resolve(f);
  });
}
function feed() {
  const R = F.R; const M = F.M;
  const req = http.request({ host: '127.0.0.1', port: R.port, path: '/spirit', method: 'POST',
    headers: { 'x-spirit-call': 'spirit.relay.face.feed', 'x-spirit-from': M.publicKey, 'x-spirit-sig': R.auth.sign(M.privateKey, R.auth.faceMessage(M.publicKey, R.relayKey, 'stream')), 'transfer-encoding': 'chunked' } });
  req.on('error', function () {  });
  req.flushHeaders();
  return req;
}
function faceOpens() { return F.R.lines().then(function (l) { return l.filter(function (x) { return x.stream === F.name && /face-open/.test(x.line); }).length; }); }
function wait(fn, ms) { return H.until(function () { return Promise.resolve(fn()); }, ms || 5000); }

test.run('the testicle-provided face relay is handed, a member seated on it with a face, its node present and its face logged in', 0.2, async function () {
  F.R = await H.providedRelay();
  if (!F.R.up) return false;
  F.name = 'harbour' + Array.from({ length: 6 }, function () { return String.fromCharCode(97 + Math.floor(Math.random() * 26)); }).join('');
  F.M = await F.R.seat(F.name);
  return !!(F.M && F.M.sid && F.M.privateKey) || false;
}, { why: 'it is handed the provided face relay and seats a member of its own on it' });
test.run('the face opens its stream, and the home node hears face-open', 0.2, async function () {
  if (!F.M) return false;
  const opensBefore = await faceOpens();
  F.face = await openFace();
  return (await wait(function () { return faceOpens().then(function (n) { return n > opensBefore; }); }) && !F.face.ended) || false;
}, { why: 'it opens the face stream and waits for face-open' });
test.run('the home node\'s feed reaches the face', 0.2, async function () {
  if (!F.face) return false;
  F.one = feed();
  F.one.write(JSON.stringify({ event: 'zz-first', data: {} }) + '\n');
  return !!(await wait(function () { return F.face.lines.join('').indexOf('zz-first') !== -1; })) || false;
}, { why: 'it feeds the face and waits for the event to arrive' });

test.run('once the old feed is cut, the face\'s stream stays open and the newer feed still reaches it', 0.2, async function () {
  if (!F.one) return false;
  const face = F.face;
  F.two = feed();
  F.two.write(JSON.stringify({ event: 'zz-second', data: {} }) + '\n');
  await wait(function () { return face.lines.join('').indexOf('zz-second') !== -1; });
  await new Promise(function (r) { F.one.on('close', r); F.one.destroy(); });
  F.two.write(JSON.stringify({ event: 'zz-third', data: {} }) + '\n');
  const third = await wait(function () { return face.lines.join('').indexOf('zz-third') !== -1; });
  return (!!third && !face.ended) || false;
}, { why: 'it feeds the face through the relay and waits for the events to arrive' });

test.run('the relay ends the face\'s stream: the face sees it end, and retries', 0.2, async function () {
  if (!F.two) return false;
  F.two.destroy();
  return !!(await wait(function () { return F.face.ended; }, 8000)) || false;
}, { why: 'it waits up to 8 s for the relay to end the stream' });
test.run('the face opens its stream again, and the home node hears face-open once more', 0.2, async function () {
  if (!F.M) return false;
  const opensNow = await faceOpens();
  F.again = await openFace();
  return (await wait(function () { return faceOpens().then(function (n) { return n > opensNow; }); }) && !F.again.ended) || false;
}, { why: 'it reopens the face stream and waits for face-open' });
test.run('the home node\'s updates reach the face again, with no reload', 0.2, async function () {
  if (!F.again) return false;
  F.three = feed();
  F.three.write(JSON.stringify({ event: 'zz-back', data: {} }) + '\n');
  const heard = await wait(function () { return F.again.lines.join('').indexOf('zz-back') !== -1; });
  F.three.destroy();
  return !!heard || false;
}, { why: 'it feeds the face and waits for the event to arrive' });

const RX = { home: null, after: null, replied: null };
test.run('two members are on their streams, and one posts to the other, who answers', 0.2, async function () {
  RX.home = ownTemp('spirit-relay-route-');
  fs.mkdirSync(path.join(RX.home, 'spirit', 'state'), { recursive: true });
  auth.saveIdentity(RX.home, auth.generateIdentity('relay'));
  const owner = auth.generateIdentity('owner');
  auth.writeOwner(RX.home, owner.publicKey);
  const box = S.requireScript('spirit/relay/processor/script.js').createRelay(RX.home);
  box.claim('owner', auth.sign(owner.privateKey, auth.claimMessage('owner')), owner.publicKey);
  const heard = { a: [], b: [] };
  const ids = {};
  for (const n of ['a', 'b']) {
    const id = ids[n] = auth.generateIdentity(n);
    const minted = box.mint('owner', n, 7, '');
    if (!minted || !minted.invite) return false;
    const c = box.claim(n, auth.sign(id.privateKey, auth.claimMessage(n)), id.publicKey, null, minted.invite.token, n);
    if (!c || c.ok === false) return false;
    const st = box.streamOpen(id.publicKey, auth.sign(id.privateKey, auth.streamMessage(id.publicKey, box.relayPublicKey())), { write: function (chunk) { heard[n].push(String(chunk)); return true; }, close: function () {} });
    if (st && st.ok === false) return false;
  }
  const text = 'hello b';
  const posted = await Promise.resolve(box.routePost(ids.a.publicKey, ids.b.publicKey, text, auth.sign(ids.a.privateKey, auth.postMessage(ids.a.publicKey, ids.b.publicKey, text)), 3000));
  if (!posted || !posted.hash) return false;
  const mark = { a: heard.a.length, b: heard.b.length };
  RX.replied = box.routeReply(ids.b.publicKey, posted.hash, 'ok', auth.sign(ids.b.privateKey, auth.receiptMessage(posted.hash, 'ok')));
  await wait(function () { return /event: reply/.test(heard.a.slice(mark.a).join('')); }, 5000);
  RX.after = { A: heard.a.slice(mark.a).join(''), B: heard.b.slice(mark.b).join('') };
  return (!!RX.replied && RX.replied.ok === true && /event: reply/.test(RX.after.A)) || false;
}, { why: 'it routes a post and a reply, then waits for the reply on the asker\'s stream' });
test.run('after an exchange the relay sends the asker no route event', 0.2, function () {
  if (!RX.after) return false;
  return !/event: route/.test(RX.after.A) || false;
});
test.run('after an exchange the relay sends the answerer no route event', 0.2, function () {
  if (!RX.after) return false;
  return !/event: route/.test(RX.after.B) || false;
});

const MS = { R: null, owner: '' };
const cardText = function (c) { return typeof c === 'string' ? c : (c && typeof c === 'object' ? JSON.stringify(c) : ''); };
const ownerOfCard = function (R) { try { const f = S.requireScript('spirit/nodeCard/script.js').verify(cardText((R.relay.relayCard() || {}).card)); return f ? String(f.owner || '') : ''; } catch (e) { return ''; } };
const sendsMail = function (R) { try { const c = R.relay.relayCard(); return !!(c && c.services && c.services.sendMail === true); } catch (e) { return null; } };
const confirmed = function (R, key, email) {
  R.later(2 * 60 * 1000);
  const before = R.mails.length;
  R.relay.join(key, email, NODE, '');
  const mail = R.mails.length > before ? R.mails[R.mails.length - 1] : null;
  const code = ((/[?&]join=([A-Za-z0-9_-]+)/.exec((mail || {}).text || '')) || [])[1] || '';
  const out = code ? R.relay.joinConfirm(key, code, '') : null;
  return !!(out && out.ok && out.emailVerified === true);
};
test.run('with a mail driver and the owner\'s email not yet confirmed, the relay\'s card says no sendMail', 0.4, function () {
  MS.R = memoryRelay();
  MS.owner = ownerOfCard(MS.R);
  return (!!MS.owner && sendsMail(MS.R) === false) || false;
}, { why: 'it plants a scratch relay, a copy of the tree' });
test.run('another member confirming his email does not make the card say sendMail', 0.4, function () {
  if (!MS.R) return false;
  const other = auth.generateIdentity('zzmember');
  return (confirmed(MS.R, other.publicKey, 'member@example.org') && sendsMail(MS.R) === false) || false;
});
test.run('once the owner has confirmed his email through its link, the card says sendMail', 0.4, function () {
  if (!MS.R || !MS.owner) return false;
  return (confirmed(MS.R, MS.owner, 'owner@example.org') && sendsMail(MS.R) === true) || false;
});
test.run('with no mail driver loaded the card says no sendMail, whatever the owner\'s row holds', 0.4, function () {
  const R = memoryRelay(true);
  const owner = ownerOfCard(R);
  let set = false;
  try { set = S.requireScript('spirit/nodeStore/script.js').open(R.home).members.setEmail(owner, 'owner@example.org'); } catch (e) { set = false; }
  MS.noMail = R;
  return (!!owner && set === true && sendsMail(R) === false) || false;
}, { why: 'it plants a scratch relay, a copy of the tree' });

test.after(function () {
  if (RX.home) { try { fs.rmSync(RX.home, { recursive: true, force: true }); } catch (e) {  } }
  if (W.R) { try { fs.rmSync(W.R.home, { recursive: true, force: true }); } catch (e) {  } }
  [MS.R, MS.noMail].forEach(function (r) { if (r) { try { fs.rmSync(r.home, { recursive: true, force: true }); } catch (e) {  } } });
  if (LS.home) { try { fs.rmSync(LS.home, { recursive: true, force: true }); } catch (e) {  } }
  F.opened.forEach(function (f) { try { f.req.destroy(); } catch (e) {  } });
  if (F.R && F.R.stop) F.R.stop();
});

function ownPlatform() {
  if (process.platform === 'win32') return 'windows';
  if (process.platform === 'linux') {
    let v = '';
    try { v = require('fs').readFileSync('/proc/version', 'utf8'); } catch (e) { v = ''; }
    return /microsoft/i.test(v + ' ' + require('os').release()) ? 'wsl' : 'ubuntu';
  }
  return process.platform;
}
const AD = { R: null, want: null, seated: 0, refused: false };
test.run('a relay with a small RAM figure admits as many members as it serves with every stream full, by its own platform\'s idle cost, and refuses the next', 0.2, function () {
  const L = S.requireScript('spirit/limits/script.js');
  const idle = (L.MEMBER_IDLE_BYTES || {})[ownPlatform()];
  if (!(idle > 0) || !(L.STREAM_BACKLOG_MAX > 0)) return false;
  const MB = 1024 * 1024;
  const busy = idle + 3 * L.STREAM_BACKLOG_MAX;
  const rest = 1;
  const ram = rest + Math.ceil(3.5 * busy / MB);
  AD.want = Math.floor((ram - rest) * MB / busy);
  const home = ownTemp('spirit-relay-admit-');
  fs.mkdirSync(path.join(home, 'spirit', 'state'), { recursive: true });
  auth.saveIdentity(home, auth.generateIdentity('relay'));
  const owner = auth.generateIdentity('owner');
  auth.writeOwner(home, owner.publicKey);
  const box = AD.R = S.requireScript('spirit/relay/processor/script.js').createRelay(home, { config: { ramLimitMB: ram, discLimitMB: 64 } });
  box.atRest(rest);
  const own = box.claim('owner', auth.sign(owner.privateKey, auth.claimMessage('owner')), owner.publicKey);
  if (!own || own.ok === false) return false;
  AD.seated = 1;
  for (let i = 0; i < AD.want + 3; i++) {
    const name = wordOf('seat', i);
    const id = auth.generateIdentity(name);
    const minted = box.mint('owner', name, 7, '');
    if (!minted || minted.ok === false || !minted.invite) { AD.refused = true; break; }
    const c = box.claim(name, auth.sign(id.privateKey, auth.claimMessage(name)), id.publicKey, null, minted.invite.token, name);
    if (!c || c.ok === false) { AD.refused = true; break; }
    AD.seated += 1;
  }
  return (AD.want >= 3 && AD.refused && AD.seated === AD.want && (box.capacity() || {}).members === AD.want) || false;
}, { why: 'it seats members one by one, each signed, until the relay refuses' });
const RL = { box: null, results: null };
test.run('a member posting 650 times within a minute to a seated peer has none refused as too many posts', 0.4, async function () {
  const home = ownTemp('spirit-relay-rate-');
  fs.mkdirSync(path.join(home, 'spirit', 'state'), { recursive: true });
  auth.saveIdentity(home, auth.generateIdentity('relay'));
  const owner = auth.generateIdentity('owner');
  auth.writeOwner(home, owner.publicKey);
  RL.owner = owner;
  const box = RL.box = S.requireScript('spirit/relay/processor/script.js').createRelay(home);
  const own = box.claim('owner', auth.sign(owner.privateKey, auth.claimMessage('owner')), owner.publicKey);
  if (!own || own.ok === false) return false;
  const peer = auth.generateIdentity('peer');
  const minted = box.mint('owner', 'peer', 7, '');
  if (!minted || minted.ok === false || !minted.invite) return false;
  const c = box.claim('peer', auth.sign(peer.privateKey, auth.claimMessage('peer')), peer.publicKey, null, minted.invite.token, 'peer');
  if (!c || c.ok === false) return false;
  const results = [];
  for (let i = 0; i < 650; i++) {
    const text = 'zz post ' + i;
    const sig = auth.sign(owner.privateKey, auth.postMessage(owner.publicKey, peer.publicKey, text));
    let r = null;
    try { r = await Promise.resolve(box.routePost(owner.publicKey, peer.publicKey, text, sig, 1, '127.0.0.1')); } catch (e) { r = { ok: false, error: String(e && e.message || e) }; }
    results.push(r || {});
  }
  RL.results = results;
  const tooMany = results.filter(function (r) { return r.status === 429 || r.perMin !== undefined || /too many posts/i.test(String(r.error || '')); });
  return (results.length === 650 && tooMany.length === 0) || false;
}, { why: 'it seats a member and routes 650 signed posts through the relay' });
test.run("the owner's status names no cap on a member's posts a minute", 0.4, function () {
  if (!RL.box || !RL.owner) return false;
  const kept = [];
  const sink = { write: function (s) { kept.push(String(s)); return true; }, end: function () {}, on: function () {} };
  const sig = auth.sign(RL.owner.privateKey, auth.streamMessage(RL.owner.publicKey, RL.box.relayPublicKey()));
  let opened = null;
  try { opened = RL.box.streamOpen(RL.owner.publicKey, sig, sink); } catch (e) { opened = null; }
  if (!opened || opened.ok === false) return false;
  let sent = false;
  try { sent = RL.box.statusToOwner(); } catch (e) { sent = false; }
  const status = kept.filter(function (s) { return /^event: relay-status\n/.test(s); })[0] || '';
  return (sent === true && !!status && status.indexOf('memberPerMin') === -1) || false;
});
test.run("the owner's status carries its capture time as created, a whole number of milliseconds, and no at", 0.4, function () {
  if (!RL.box || !RL.owner) return false;
  const kept = [];
  const sink = { write: function (s) { kept.push(String(s)); return true; }, end: function () {}, on: function () {} };
  const sig = auth.sign(RL.owner.privateKey, auth.streamMessage(RL.owner.publicKey, RL.box.relayPublicKey()));
  let opened = null;
  try { opened = RL.box.streamOpen(RL.owner.publicKey, sig, sink); } catch (e) { opened = null; }
  if (!opened || opened.ok === false) return false;
  try { RL.box.statusToOwner(); } catch (e) { return false; }
  const frame = kept.filter(function (s) { return /^event: relay-status\n/.test(s); })[0] || '';
  let data = null;
  try { data = JSON.parse(/\ndata: (.*)\n/.exec(frame)[1]); } catch (e) { data = null; }
  const body = data && (data.status || data);
  return (!!body && Number.isInteger(body.created) && body.created > 0 && !('at' in body) && JSON.stringify(body).indexOf('expiresAt') === -1) || false;
});
test.after(function () {
  const top = tempFolder.path('spirit/test/relay');
  closeStoresUnder(top);
  try { fs.rmSync(top, { recursive: true, force: true }); } catch (e) {  }
});

const nodeCardOf = function (answer) {
  try { return S.requireScript('spirit/nodeCard/script.js').verify(cardText((answer || {}).card)) || null; } catch (e) { return null; }
};
const NC = {};
test.run('the relay\'s card answer carries a node card that nodeCard.verify accepts', 0.4, function () {
  NC.R = memoryRelay();
  NC.card = NC.R.relay.relayCard();
  NC.first = nodeCardOf(NC.card);
  return !!NC.first || false;
}, { why: 'it plants a scratch relay, a copy of the tree' });
test.run('that node card is the relay\'s: its identity, its cipher key, its owner and its label', 0.4, function () {
  if (!NC.first) return false;
  let id = null; try { id = S.requireScript('spirit/relayAuth/script.js').loadIdentity(NC.R.home); } catch (e) { id = null; }
  let owner = ''; try { owner = String(S.requireScript('spirit/relayAuth/script.js').loadOwner(NC.R.home) || ''); } catch (e) { owner = ''; }
  return (!!id && NC.first.publicKey === id.publicKey && NC.first.sealKey === id.sealPublicKey && NC.first.owner === owner && NC.first.name === NC.R.relay.relayLabel()) || false;
});
test.run('after a label change the relay\'s node card names the new label, its counter higher', 0.4, function () {
  if (!NC.first) return false;
  const set = NC.R.relay.setRelayLabel('Zz Renamed Relay');
  const next = nodeCardOf(NC.R.relay.relayCard());
  return (!!set && set.ok !== false && !!next && next.name === 'Zz Renamed Relay' && next.at > NC.first.at) || false;
});

test.run('a claim answers the seated member with claimed as a number, and no claimedAt', 0.2, function () {
  const home = ownTemp('spirit-relay-wire-');
  fs.mkdirSync(path.join(home, 'spirit', 'state'), { recursive: true });
  auth.saveIdentity(home, auth.generateIdentity('relay'));
  const owner = auth.generateIdentity('owner');
  auth.writeOwner(home, owner.publicKey);
  const box = S.requireScript('spirit/relay/processor/script.js').createRelay(home);
  const own = box.claim('owner', auth.sign(owner.privateKey, auth.claimMessage('owner')), owner.publicKey);
  if (!own || own.ok === false) return false;
  const peer = auth.generateIdentity('peer');
  const minted = box.mint('owner', 'peer', 7, '');
  if (!minted || minted.ok === false || !minted.invite) return false;
  const c = box.claim('peer', auth.sign(peer.privateKey, auth.claimMessage('peer')), peer.publicKey, null, minted.invite.token, 'peer');
  const m = c && c.peer;
  return (!!m && Number.isInteger(m.claimed) && m.claimed > 1e12 && !('claimedAt' in m)) || false;
});
test.run('a running relay takes the owner written into its owner.json, with no restart', 0.9, async function () {
  const R = memoryRelay();
  const before = R.relay.ownerPublic().ownerKey;
  const next = R.auth.generateIdentity('owner').publicKey;
  R.auth.writeOwner(R.home, next);
  const took = await wait(function () { return R.relay.ownerPublic().ownerKey === next; }, 3000);
  return (!!before && before !== next && !!took && R.relay.ownerPublic().ownerKey === next) || false;
}, { why: 'it writes a new owner key into a running relay\'s owner.json and waits until the relay names it' });
test.run('after a new owner is written, the old owner\'s member row no longer says owner, and the new owner\'s does', 0.8, async function () {
  const R = memoryRelay();
  const before = R.relay.ownerPublic().ownerKey;
  const next = R.auth.generateIdentity('owner').publicKey;
  R.auth.writeOwner(R.home, next);
  await wait(function () { return R.relay.ownerPublic().ownerKey === next; }, 3000);
  const store = S.requireScript('spirit/nodeStore/script.js').open(R.home);
  const old = store.members.get(before);
  const now = store.members.get(next);
  return (!!old && old.publicLabel !== 'owner' && !!now && now.publicLabel === 'owner') || false;
}, { why: 'it writes a new owner key into a running relay\'s owner.json and waits until the relay names it' });
test.run('a half-written owner.json leaves the relay its last good owner; owner.json gone leaves it none', 0.8, async function () {
  const R = memoryRelay();
  const before = R.relay.ownerPublic().ownerKey;
  const file = path.join(R.home, 'spirit', 'state', 'owner.json');
  const read = R.auth.loadOwner;
  let reads = 0;
  R.auth.loadOwner = function () { reads += 1; return read.apply(this, arguments); };
  let kept = false, gone = false;
  try {
    fs.writeFileSync(file, '{"owner": "MCowBQ');
    const seen = await wait(function () { return reads > 0; }, 3000);
    kept = !!seen && R.relay.ownerPublic().ownerKey === before;
    fs.rmSync(file, { force: true });
    gone = !!(await wait(function () { return R.relay.ownerPublic().ownerKey === ''; }, 3000));
  } finally { R.auth.loadOwner = read; }
  return (!!before && kept && gone) || false;
}, { why: 'it breaks and then deletes a running relay\'s owner.json and reads the owner after each' });
test.run('a member on its stream that owner.json then names as owner hears its relay-status at once, with no reconnect', 0.8, async function () {
  const home = ownTemp('spirit-relay-newowner-');
  fs.mkdirSync(path.join(home, 'spirit', 'state'), { recursive: true });
  const A = S.requireScript('spirit/relayAuth/script.js');
  A.saveIdentity(home, A.generateIdentity('relay'));
  const owner = A.generateIdentity('owner');
  A.writeOwner(home, owner.publicKey);
  const box = S.requireScript('spirit/relay/processor/script.js').createRelay(home);
  BUILT.push(box);
  box.claim('owner', A.sign(owner.privateKey, A.claimMessage('owner')), owner.publicKey);
  const m = A.generateIdentity('member');
  const minted = box.mint('owner', 'member', 7, '');
  if (!minted || !minted.invite) return false;
  const c = box.claim('member', A.sign(m.privateKey, A.claimMessage('member')), m.publicKey, null, minted.invite.token, 'member');
  if (!c || c.ok === false) return false;
  const heard = [];
  const st = box.streamOpen(m.publicKey, A.sign(m.privateKey, A.streamMessage(m.publicKey, box.relayPublicKey())), { write: function (chunk) { heard.push(String(chunk)); return true; }, close: function () {} });
  if (st && st.ok === false) return false;
  const from = heard.length;
  const status = function () { return heard.slice(from).some(function (l) { return /relay-status/.test(l); }); };
  const before = status();
  A.writeOwner(home, m.publicKey);
  const came = await wait(status, 3000);
  return (!before && !!came && box.ownerPublic().ownerKey === m.publicKey) || false;
}, { why: 'it writes a seated member\'s key into a running relay\'s owner.json and waits for that member to hear its status' });
