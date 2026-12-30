'use strict';


const LOADER = spirit;
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const VR = LOADER.requireScript('spirit/testicle/verbRequest/script.js');
const RUN = spirit.runRoot;
const { providedNode, labCall } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const SUBJECT = 'spirit/relay/script.js';
const WORK = 'spirit/relay/server/script.js';

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const ruleOf = function (r) { return String(r).replace(/\?$/, ''); };
const fieldsOf = function (side) { return VR.shapeOf(side) || {}; };
const required = function (side) { const args = fieldsOf(side); return Object.keys(args).filter(function (a) { return !/\?$/.test(String(args[a])); }); };
async function ask(base, call, args) {
  return labCall(new URL(base).port, call, args);
}
async function upload(base, call) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'X-Spirit-Call': call }, body: 'x' });
    const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
    return { status: r.status, body: b };
  } catch (e) { return { status: 0, body: null }; }
}
const noVerb = function (r) { return !!r && !!r.body && r.body.code === 'no-such-verb'; };

const W = { branch: null, relay: null, node: null, at: {} };

test.run('spirit.requireScript of its path hands back the branch, its verbs table among it', 0.2, async function () {
  try { W.branch = await Promise.resolve(LOADER.requireScript(SUBJECT)); } catch (e) { W.branch = null; }
  return (!!W.branch && !!W.branch.verbs && typeof W.branch.verbs === 'object' && Object.keys(W.branch.verbs).length > 0) || false;
});
test.run('requiring it brings its client, at spirit.relay.client', 0.2, function () {
  const S = globalThis.spirit;
  return (!!W.branch && !!S.relay && !!S.relay.client && typeof S.relay.client === 'object' && W.branch.client === S.relay.client) || false;
});
test.run('every argument of every verb is a spirit.type rule: its script answers isValid, and takes its own default value', 0.2, function () {
  const verbs = (W.branch && W.branch.verbs) || {};
  const rules = [];
  Object.keys(verbs).forEach(function (v) { const args = fieldsOf(verbs[v]); Object.keys(args).forEach(function (a) { rules.push(ruleOf(args[a])); }); });
  if (!rules.length) return false;
  return rules.every(function (r) {
    if (!/^spirit\/type\/.+\/script\.js$/.test(r)) return false;
    let T = null;
    try { T = LOADER.requireScript(r); } catch (e) { return false; }
    if (!T || typeof T.isValid !== 'function' || typeof T.defaultValue !== 'function') return false;
    try { return T.isValid(T.defaultValue()) === true; } catch (e) { return false; }
  }) || false;
});
test.run('it declares exactly the verbs the relay\'s node work answers on a relay', 0.2, function () {
  const S = globalThis.spirit;
  const was = S.IS_RELAY;
  let mounted = null;
  try {
    S.IS_RELAY = true;
    const hand = new Proxy({}, { get: function () { return function () { return function () {}; }; } });
    mounted = LOADER.requireScript(WORK).verbs(hand);
  } catch (e) { mounted = null; } finally { S.IS_RELAY = was; }
  const declared = Object.keys((W.branch && W.branch.verbs) || {}).sort();
  return (!!mounted && declared.length > 0 && same(Object.keys(mounted).sort(), declared)) || false;
});

test.run('the testicle-provided relay is handed', 0.2, async function () {
  W.relay = await LOADER.requireScript('spirit/testicle/headLessChrome/script.js').providedRelay();
  return (!!W.relay && W.relay.up && W.relay.domain === 'localhost') || false;
}, { why: 'it is handed the one relay every check of the suite uses' });
test.run('every verb it declares is a verb at the relay\'s one door, as a call or as an upload', 0.2, async function () {
  if (!W.relay || !W.relay.up || !W.branch) return false;
  const verbs = Object.keys(W.branch.verbs);
  for (const v of verbs) {
    const name = 'spirit.relay.' + v;
    let r = await ask(W.relay.base, name, {});
    if (noVerb(r)) r = await upload(W.relay.base, name);
    W.at[v] = r;
    if (!r.status || noVerb(r)) return false;
  }
  return verbs.length > 0;
}, { why: 'it calls every declared verb at the provided relay' });
test.run('a verb it does not declare is no verb at the relay\'s door', 0.2, async function () {
  if (!W.relay || !W.relay.up) return false;
  return noVerb(await ask(W.relay.base, 'spirit.relay.zzNoSuchVerb', {})) || false;
});
test.run('a verb called without its required arguments is refused 400, the refusal naming one it declares required', 0.2, function () {
  const verbs = (W.branch && W.branch.verbs) || {};
  const judged = Object.keys(verbs).filter(function (v) { return required(verbs[v]).length > 0; });
  if (!judged.length) return false;
  return judged.every(function (v) {
    const r = W.at[v];
    return !!r && r.status === 400 && !!r.body && r.body.code === 'bad-request' && required(verbs[v]).indexOf(r.body.argument) !== -1;
  }) || false;
});
test.run('a verb that requires no argument is never refused for one', 0.2, function () {
  const verbs = (W.branch && W.branch.verbs) || {};
  const judged = Object.keys(verbs).filter(function (v) { return required(verbs[v]).length === 0; });
  if (!judged.length) return false;
  return judged.every(function (v) { const r = W.at[v]; return !!r && !!r.status && !(r.body && r.body.argument); }) || false;
});

test.run('the testicle-provided node is handed', 0.2, async function () {
  W.node = await providedNode({});
  return (!!W.node && W.node.up) || false;
}, { why: 'it is handed the testicle-provided node' });
test.run('on a node no verb it declares is served: each is no such verb at the node\'s door', 0.2, async function () {
  if (!W.node || !W.node.up || !W.branch) return false;
  const verbs = Object.keys(W.branch.verbs);
  for (const v of verbs) {
    const r = await ask(W.node.base, 'spirit.relay.' + v, {});
    if (!(r.status === 400 && r.body && /no such verb/.test(String(r.body.error || '')))) return false;
  }
  return verbs.length > 0;
}, { why: 'it calls every declared verb at the provided node' });

{
const http = require('http');
const CM_SHEETS = ['spirit/element/codeMirror/lib/codemirror.css', 'spirit/element/codeMirror/theme/material-darker.css', 'spirit/element/codeMirror/addon/dialog/dialog.css'];
const CM_FILES = ['spirit/element/codeMirror/lib/codemirror.js', 'spirit/element/codeMirror/mode/javascript/javascript.js',
  'spirit/element/codeMirror/mode/css/css.js', 'spirit/element/codeMirror/mode/xml/xml.js', 'spirit/element/codeMirror/mode/markdown/markdown.js',
  'spirit/element/codeMirror/mode/htmlmixed/htmlmixed.js', 'spirit/element/codeMirror/addon/dialog/dialog.js',
  'spirit/element/codeMirror/addon/search/searchcursor.js', 'spirit/element/codeMirror/addon/search/search.js',
  'spirit/element/codeMirror/addon/search/jump-to-line.js'];
const MD_FOLDER = 'spirit/element/markdownIt/';
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const DOMAIN = 'localhost';
const NAME = 'login';
const MAIL = 'bert@example.org';
function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

async function homeCall(base, verb, args) {
  return H.labCall(new URL(base).port, verb, args);
}
function atFace(relay, method, p, body, sid) {
  return new Promise(function (resolve) {
    const b = body === undefined ? '' : JSON.stringify(body);
    const host = NAME + '.' + DOMAIN + ':' + relay.port;
    const headers = { Host: host, Origin: 'http://' + host };
    if (b) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = Buffer.byteLength(b); }
    if (sid) headers.Cookie = 'spirit_face=' + sid;
    const q = http.request({ host: '127.0.0.1', port: relay.port, path: p, method: method, headers: headers }, function (r) {
      let text = ''; r.on('data', function (d) { text += d; });
      r.on('end', function () { resolve({ status: r.statusCode, type: String(r.headers['content-type'] || ''), text: text, cookie: String(r.headers['set-cookie'] || '') }); });
    });
    q.on('error', function () { resolve({ status: 0, text: '' }); });
    q.end(b || undefined);
  });
}
async function faceOf(N, R) {
  await homeCall(N.base, 'spirit.contact.leave', { key: R.relayKey });
  await homeCall(N.base, 'spirit.contact.forget', { publicKey: R.relayKey });
  const added = await homeCall(N.base, 'spirit.contact.add', { url: R.base, label: 'relay' });
  const key = String((added.body && added.body.relayKey) || R.relayKey || '');
  FL.relayKey = key;
  let mail = await R.mails();
  const before = mail.length;
  await homeCall(N.base, 'spirit.contact.join', { key: key, email: MAIL });
  await until(function () { return R.mails().then(function (m) { mail = m; return m.length > before; }); }, 5000);
  const code = mail[before] && ((/[?&]join=([A-Za-z0-9_-]+)/.exec(mail[before].text)) || [])[1];
  if (!code) return {};
  await homeCall(N.base, 'spirit.contact.join', { key: key, email: MAIL, code: code });
  const faceable = await homeCall(N.base, 'spirit.contact.faceable', { key: R.relayKey, faceable: true });
  if (faceable.status !== 200) return {};
  let f = null;
  await until(function () { return homeCall(N.base, 'spirit.contact.face', { key: key, name: NAME }).then(function (r) { f = r; return r.status === 200; }); }, 20000);
  if (!f || f.status !== 200) return {};
  await until(function () { return atFace(R, 'POST', '/spirit', { call: 'spirit.relay.face.state', args: {} }).then(function (s) { return s.status === 200; }); }, 15000);
  const from = (await R.mails()).length;
  await atFace(R, 'POST', '/spirit', { call: 'spirit.relay.face.login', args: { text: MAIL } });
  await until(function () { return R.mails().then(function (m) { mail = m; return m.length > from; }); }, 5000);
  const token = mail[from] && String(mail[from].text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await atFace(R, 'POST', '/spirit', { call: 'spirit.relay.face.login', args: { text: token } });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}
const SEEN = '(function () { var f = Array.prototype.slice.call(document.querySelectorAll("input, textarea, select")).filter(function (e) { return e.offsetParent !== null && e.type !== "hidden"; }); ' +
  'var loaded = performance.getEntriesByType("resource").map(function (e) { return e.name.replace(/^https?:\\/\\/[^/]+/, ""); }); ' +
  'var L = window.spirit && window.spirit.faceLogin; ' +
  'return JSON.stringify({ fields: f.length, loaded: loaded, login: !!L && ["state", "login", "logout"].every(function (k) { return typeof L[k] === "function"; }), shell: /\\bContacts\\b/.test(document.body.innerText) }); }())';

const until = H.until;
const sleep = H.sleep;
const FL = {};
test.run('a real node has a real face on a faceable relay, logged in', 0.2, async function () {
  FL.N = await H.providedNode();
  FL.R = W.relay;
  if (!FL.N.up || !FL.R || !FL.R.up) return false;
  const F = FL.F = await faceOf(FL.N, FL.R);
  return !!F.sid || false;
}, { why: 'it faces the provided node on the provided relay' });
function faceUp() { return !!FL.F && !!FL.F.sid; }
test.run('the relay serves the face its page', 0.2, async function () {
  if (!faceUp()) return false;
  const pageGot = await atFace(FL.R, 'GET', '/');
  return (pageGot.status === 200 && /text\/html/.test(pageGot.type)) || false;
});
async function relayServes(p) {
  if (!faceUp()) return false;
  const g = await atFace(FL.R, 'GET', p);
  return (g.status === 200 && g.text.length > 0) || false;
}
test.run('the relay serves /spirit/script.js', 0.2, function () { return relayServes('/spirit/script.js'); });
test.run('the relay serves /spirit/shell/seal/script.js', 0.2, function () { return relayServes('/spirit/shell/seal/script.js'); });

function faceUrl() { return 'http://' + NAME + '.' + DOMAIN + ':' + FL.R.port + '/'; }
test.run('spirit.faceLogin holds state, login and logout', 0.2, async function () {
  if (!faceUp()) return false;
  const where = H.findChrome();
  if (!where) return false;
  const chrome = FL.chrome = await H.providedPage(where);
  if (chrome.error) { FL.chrome = null; return false; }
  await chrome.send('Page.navigate', { url: faceUrl() });
  await until(function () { return chrome.evaluate('!!window.spirit && document.readyState === "complete"'); }, 20000);
  await until(function () { return chrome.evaluate(SEEN).then(function (t) { return (parsed(t) || {}).login === true; }); }, 8000);
  FL.out = parsed(await chrome.evaluate(SEEN)) || {};
  return FL.out.login === true || false;
}, { why: 'it opens the face page in Chrome and waits for its login' });
test.run('logged out, the page shows one field', 0.2, async function () {
  if (!FL.out) return false;
  return FL.out.fields === 1 || false;
});
test.run('logged out, it loads nothing but spirit/script.js, the seal, spirit/shell/seal/script.js, and face.html\'s codeMirror files', 0.2, function () {
  if (!FL.out) return false;
  const others = (FL.out.loaded || []).filter(function (n) {
    const p = String(n).replace(/^\//, '').replace(/[?#].*$/, '');
    return !/^(spirit\/script\.js|spirit\/shell\/seal\/script\.js|favicon\.ico|spirit\/shell\/favicon\.svg)$/.test(p) && CM_FILES.indexOf(p) === -1 && p.indexOf(MD_FOLDER) !== 0 && CM_SHEETS.indexOf(p) === -1 && p !== 'spirit/element/mdViewer/mdViewer.css' && !/^spirit$/.test(p);
  });
  return (Array.isArray(FL.out.loaded) && !others.length) || false;
});

test.run('the browser holds the login', 0.2, async function () {
  if (!FL.out) return false;
  const set = await FL.chrome.send('Network.setCookie', { name: 'spirit_face', value: FL.F.sid, url: faceUrl(), path: '/' });
  FL.cookie = !!(set.result && set.result.success);
  return FL.cookie || false;
});
test.run('logged in, the face makes its sealed link to the home node', 0.2, async function () {
  if (!FL.out) return false;
  await FL.chrome.send('Page.navigate', { url: faceUrl() });
  FL.linked = await until(function () { return FL.chrome.evaluate('!!(window.spirit && window.spirit.faceLink && window.spirit.faceLink.sealed === true)'); }, 30000);
  return !!FL.linked || false;
}, { why: 'it opens the face page and waits for its sealed link' });
test.run('logged in, the face draws the home node\'s shell', 0.2, async function () {
  if (!FL.linked) return false;
  const chrome = FL.chrome;
  FL.drew = await until(function () { return chrome.evaluate(SEEN).then(function (t) { const v = parsed(t) || {}; return v.shell === true; }); }, 30000);
  FL.inn = parsed(await chrome.evaluate(SEEN)) || {};
  return !!FL.drew || false;
}, { why: 'it waits for the shell on the face page it opened' });
test.run('logged in, none of boot.js, shell.css or face.css came as the relay\'s own file', 0.2, function () {
  if (!FL.inn) return false;
  const plainGets = (FL.inn.loaded || []).filter(function (n) { return /^\/shell\/(boot\.js|face\.css)|^\/shell\.css/.test(n); });
  return (!!FL.drew && !plainGets.length) || false;
});

test.run('logged out by spirit.faceLogin.logout, the page shows the one field again', 0.2, async function () {
  if (!FL.out) return false;
  const chrome = FL.chrome;
  await chrome.evaluate('Promise.resolve(window.spirit.faceLogin.logout()).then(function () { return true; }, function () { return false; })');
  await chrome.send('Page.navigate', { url: faceUrl() });
  await until(function () { return chrome.evaluate('!!window.spirit && document.readyState === "complete"'); }, 20000);
  await until(function () { return chrome.evaluate(SEEN).then(function (t) { const v = parsed(t) || {}; return v.fields === 1 && v.shell === false; }); }, 8000);
  const after = parsed(await chrome.evaluate(SEEN)) || {};
  FL.loggedOut = true;
  return (after.fields === 1 && after.shell === false) || false;
}, { why: 'it logs out, reloads the page and waits 3 s' });
test.run('after the logout the relay holds the login no more', 0.8, async function () {
  if (!FL.loggedOut) return false;
  const st = await atFace(FL.R, 'POST', '/spirit', { call: 'spirit.relay.face.state', args: {} }, FL.F.sid);
  return (st.status === 200 && !/"loggedIn":\s*true/.test(st.text)) || false;
});
test.after(async function () {
  try { if (FL.chrome && FL.chrome.kid) FL.chrome.kid.kill(); } catch (e) {  }
  if (FL.relayKey && FL.N && FL.N.base) {
    try { await homeCall(FL.N.base, 'spirit.contact.leave', { key: FL.relayKey }); await homeCall(FL.N.base, 'spirit.contact.forget', { publicKey: FL.relayKey }); } catch (e) {  }
    FL.relayKey = '';
  }
});
}
