'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const http = require('http');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, scratchFaceRelay, providedPage, findChrome, sleep, until } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

const JS = path.join(__dirname, '..', '..', '..', '..');
function load(file) { PAGE_LOAD.runAsPage(file); }

const asked = [];
const layers = [];
const required = [];
let loaded = null;
function verb(name) { return function (body) { asked.push({ verb: name, body: body }); return Promise.resolve({ ok: name }); }; }
function openLayer(key, spec) { layers.push({ key: key, label: spec.label }); return Promise.resolve(spec.fill({})).then(function () { return { hide: function () {}, set: function () {}, shown: function () { return true; } }; }); }
const names = function (el) { return el.actions.map(function (a) { return a.name; }).join(','); };
const cell = function (el, name) { return el.cells().filter(function (c) { return c.name === name; })[0].html; };
function hostsFor(el) { const h = {}; el.fields.forEach(function (f) { h[f] = { innerHTML: '' }; }); return h; }
let C = null, D = null, CD = null, V = null;
let kept, stranger, relay, blocked, ha, hb, ho, found, hf, labelField, gets = null, m = 0;

test.run('the contact row runs on a window of its own, with the data set and the contact branch\'s data real', 0.2, async function () {
  global.window = { spirit: {} };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  global.spirit = window.spirit;
  window.spirit.readyPromise = Promise.resolve({});
  const BRANCHES = { contact: { block: verb('spirit.contact.block'), unblock: verb('spirit.contact.unblock'),
    forget: verb('spirit.contact.forget'), label: verb('spirit.contact.label'), get: verb('spirit.contact.get') }, peer: { acquire: verb('peer.acquire') } };
  window.spirit.normalizeString = LOADER.normalizeString;
  window.spirit.element = { search: { contact: { detail: { create: function (pane, o) { asked.push({ verb: 'contactDetails', body: o }); return {}; } } } } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(window.spirit);
  let contactData = false;
  window.spirit.requireScript = function (p) {
    required.push(p);
    if (p === 'spirit/contact/script.js') { if (!contactData) { contactData = true; BRANCHES.contact.client = PAGE_LOAD.runAsPage(path.join(JS, '..', '..', 'spirit', 'contact', 'client', 'script.js')); } return Promise.resolve(BRANCHES.contact); }
    if (p === 'spirit/peer/script.js') return Promise.resolve(BRANCHES.peer);
    if (p === 'spirit/client/script.js') return Promise.resolve(window.spirit.client);
    if (/^spirit\/type\/.+\/script\.js$/.test(p)) return Promise.resolve(LOADER.requireScript(p));
    const keys = String(p).replace(/\.js$/, '').split('/');
    if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop();
    const at = keys.slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, window.spirit);
    return at && (typeof at === 'object' || typeof at === 'function') ? Promise.resolve(at) : Promise.reject(new Error('no stand-in for ' + p));
  };
  load(path.join(JS, '..', '..', 'spirit', 'client', 'script.js'));
  const NODE_KEY = 'nOdE+key/one==';
  window.spirit.nodeFacts = { key: NODE_KEY };
  load(path.join(JS, 'row', 'script.js'));
  load(path.join(JS, 'search', 'contact', 'row', 'script.js'));
  for (let i = 0; i < 5; i += 1) await new Promise(function (r) { setImmediate(r); });
  C = window.spirit.element.search.contact.row;
  D = window.spirit.client;
  CD = BRANCHES.contact.client;
  loaded = required.slice();
  V = D.viewAt('spirit.contact');
  return true;
}, test.limit.quick);

test.run('a kept or blocked row offers open, block, unblock and remove', 0.2, function () {
  if (!C) return false;
  kept = C.create({ key: 'K1', name: 'anna', keep: true }, { open: openLayer });
  stranger = C.create({ key: 'K2', publicLabel: 'bob' }, { open: openLayer });
  relay = C.create({ key: 'R1', relay: true, keep: true, url: 'wss://r.example' }, { open: openLayer });
  blocked = C.create({ key: 'K3', blocked: true });
  return names(kept) === 'open,block,unblock,remove' && names(blocked) === 'open,block,unblock,remove' ? true : false;
}, test.limit.quick);
test.run('a row not in the book offers add, and only add', 0.2, function () {
  if (!stranger) return false;
  return names(stranger) === 'add' ? true : false;
}, test.limit.quick);
test.run('a relay row offers open only, even when kept', 0.2, function () {
  if (!relay) return false;
  return names(relay) === 'open' ? true : false;
}, test.limit.quick);
test.run('a row is of kind contact, keyed by the public key, with the fields presence, status, label, add and the caller\'s mark', 0.2, function () {
  if (!kept) return false;
  return kept.kind === 'contact' && kept.key === 'K1' && kept.fields.join(',') === 'presence,status,label,add,mark' ? true : false;
}, test.limit.quick);
test.run('a row carrying publicKey instead of key is keyed by it', 0.2, function () {
  if (!C) return false;
  const byPublic = C.create({ publicKey: 'K9', keep: true });
  return byPublic.key === 'K9' ? true : false;
}, test.limit.quick);
test.run('the row requires spirit/contact/script.js, which puts the contact branch\'s data on its client on the page', 0.2, function () {
  return required.indexOf('spirit/contact/script.js') !== -1 && CD && typeof CD.contact === 'function' ? true : false;
}, test.limit.quick);

test.run('add asks peer.acquire with the key and the name it gave the relay', 0.2, async function () {
  if (!stranger) return false;
  await stranger.act('add');
  const add = asked.pop();
  return add && add.verb === 'peer.acquire' && add.body.publicKey === 'K2' && add.body.publicLabel === 'bob' ? true : false;
}, test.limit.quick);
test.run('block, unblock, remove ask spirit.contact.block, spirit.contact.unblock, spirit.contact.forget by the key', 0.2, async function () {
  if (!kept) return false;
  await kept.act('block'); await kept.act('unblock'); await kept.act('remove');
  const three = asked.splice(-3).map(function (a) { return a.verb + ':' + a.body.publicKey; }).join(',');
  return three === 'spirit.contact.block:K1,spirit.contact.unblock:K1,spirit.contact.forget:K1' ? true : false;
}, test.limit.quick);
let opens = null;
test.run('open asks for the one contact detail by key, told whether it is a person or a relay', 0.2, async function () {
  if (!kept) return false;
  await kept.act('open'); await relay.act('open');
  opens = asked.splice(-2);
  return opens[0].verb === 'contactDetails' && opens[0].body.key === 'K1' && opens[0].body.relay === false && opens[1].verb === 'contactDetails' && opens[1].body.key === 'R1' && opens[1].body.relay === true ? true : false;
}, test.limit.quick);
test.run('each opens as a layer of the mounter\'s panel stack, handed that layer\'s close and title and no api', 0.2, function () {
  if (!opens) return false;
  return layers.length === 2 && layers[0].key === 'contact/contact/K1' && layers[1].key === 'contact/relay/R1' && opens.every(function (o) { return !('api' in o.body) && o.body.layer && typeof o.body.layer.close === 'function' && typeof o.body.layer.setTitle === 'function'; })
    ? true : false;
}, test.limit.quick);
test.run('open loads the detail it opens first, through spirit.requireScript, for a person and a relay alike', 0.2, function () {
  const pages = required.slice(-2).join(',');
  return pages === 'spirit/element/search/contact/detail/script.js,spirit/element/search/contact/detail/script.js' ? true : false;
}, test.limit.quick);
test.run('the row loads the shared row element it is built on itself, through spirit.requireScript', 0.2, function () {
  const parts = required;
  return parts.indexOf('spirit/element/row/script.js') !== -1 ? true : false;
}, test.limit.quick);
test.run('an action the row does not offer asks nothing', 0.2, async function () {
  if (!stranger) return false;
  const before = asked.length;
  const none = await stranger.act('block');
  return none === null && asked.length === before ? true : false;
}, test.limit.quick);

test.run('presence shows 🟢 when present, 🔴 when absent and ⚪ when not known', 0.2, function () {
  if (!kept) return false;
  return cell(kept, 'presence').indexOf('⚪') !== -1 && cell(C.create({ key: 'K4', keep: true, present: true }), 'presence').indexOf('🟢') !== -1
    && cell(C.create({ key: 'K5', keep: true, present: false }), 'presence').indexOf('🔴') !== -1 ? true : false;
}, test.limit.quick);
test.run('the status shows blocked ❌ over mine ⭐, and is blank on a plain kept row and on a row not in the book', 0.2, function () {
  if (!kept) return false;
  const statuses = { blocked: cell(blocked, 'status'), stranger: cell(stranger, 'status'), mine: cell(C.create({ key: 'K7', mine: true }), 'status'), kept: cell(kept, 'status') };
  return statuses.blocked === '❌' && statuses.stranger === '' && statuses.mine === '⭐' && statuses.kept === '' ? true : false;
}, test.limit.quick);
test.run('the label is the name, escaped', 0.2, function () {
  if (!C) return false;
  const l = cell(C.create({ key: 'K8', keep: true, name: '<b>x</b>' }), 'label');
  return l === '&lt;b&gt;x&lt;/b&gt;' ? true : false;
}, test.limit.quick);
test.run('the Add button shows only on a row that is not in the book and not a relay', 0.2, function () {
  if (!kept) return false;
  return cell(stranger, 'add').indexOf('data-action="add"') !== -1 && cell(kept, 'add') === '' && cell(C.create({ key: 'R2', relay: true }), 'add') === '' ? true : false;
}, test.limit.quick);

test.run('a row made after presence is known starts with the known dot', 0.2, function () {
  if (!V) return false;
  V.set('contacts/K10', { present: true });
  const late = C.create({ key: 'K10', keep: true, present: false });
  return cell(late, 'presence').indexOf('🟢') !== -1 ? true : false;
}, test.limit.quick);
let a = null, b = null;
test.run('a write to a key repaints every row of that key', 0.2, function () {
  if (!V) return false;
  a = C.create({ key: 'K11', keep: true, name: 'carl' });
  b = C.create({ key: 'K11', keep: true, name: 'carl' });
  const other = C.create({ key: 'K12', keep: true, name: 'dora' });
  ha = hostsFor(a); a.mount(ha);
  hb = hostsFor(b); b.mount(hb);
  ho = hostsFor(other); other.mount(ho);
  ha.status.innerHTML = 'untouched'; hb.label.innerHTML = 'stale'; ho.presence.innerHTML = 'untouched';
  V.merge('contacts/K11', { present: true, name: 'Carl' });
  return ha.presence.innerHTML.indexOf('🟢') !== -1 && ha.label.innerHTML === 'Carl' && hb.label.innerHTML === 'Carl' ? true : false;
}, test.limit.quick);
test.run('a field whose value did not change, and another key\'s row, are not repainted', 0.2, function () {
  if (!ha) return false;
  return ha.status.innerHTML === 'untouched' && ho.presence.innerHTML === 'untouched' ? true : false;
}, test.limit.quick);
test.run('a flag the status is drawn from repaints the status', 0.2, function () {
  if (!ha) return false;
  V.merge('contacts/K11', { blocked: true });
  return ha.status.innerHTML === '❌' ? true : false;
}, test.limit.quick);
test.run('a row the owner adds loses its Add, and offers open, block, unblock, remove', 0.2, function () {
  if (!V) return false;
  found = C.create({ key: 'K14', publicLabel: 'finn' });
  hf = hostsFor(found); found.mount(hf);
  const beforeAdd = names(found) + '|' + (hf.add.innerHTML.indexOf('data-action="add"') !== -1);
  V.merge('contacts/K14', { keep: true });
  return beforeAdd === 'add|true' && hf.add.innerHTML === '' && names(found) === 'open,block,unblock,remove' ? true : false;
}, test.limit.quick);
test.run('the new actions of a row the owner adds ask the node', 0.2, async function () {
  if (!found) return false;
  await found.act('block');
  const blockAfterAdd = asked.pop();
  return blockAfterAdd && blockAfterAdd.verb === 'spirit.contact.block' && blockAfterAdd.body.publicKey === 'K14' ? true : false;
}, test.limit.quick);
test.run('a row that leaves the book offers Add again', 0.2, function () {
  if (!found) return false;
  V.merge('contacts/K14', { keep: false });
  return names(found) === 'add' && hf.add.innerHTML.indexOf('data-action="add"') !== -1 ? true : false;
}, test.limit.quick);
test.run('a destroyed row leaves the dispatch; the others stay', 0.2, function () {
  if (!b) return false;
  b.destroy();
  hb.label.innerHTML = 'after destroy';
  V.merge('contacts/K11', { name: 'Carla' });
  return hb.label.innerHTML === 'after destroy' && ha.label.innerHTML === 'Carla' ? true : false;
}, test.limit.quick);

test.run('a name the rule refuses is refused here, and not asked', 0.2, async function () {
  if (!C) return false;
  labelField = (function () { let f = null; const p = window.spirit.element.row.create;
    window.spirit.element.row.create = function (parts) { f = parts.fields.filter(function (x) { return x.name === 'label'; })[0]; return p(parts); };
    C.create({ key: 'K13', keep: true }); window.spirit.element.row.create = p; return f; }());
  const n = asked.length;
  const bad = await labelField.edit({ key: 'K13' }, '   ');
  let said = ''; try { LOADER.requireScript('spirit/type/string/label/script.js').isValid(''); } catch (e) { said = e.message; }
  return bad.ok === false && !!said && bad.error === said && asked.length === n ? true : false;
}, test.limit.quick);
test.run('a good name is normalized and asked of spirit.contact.label', 0.2, async function () {
  if (!labelField) return false;
  const good = await labelField.edit({ key: 'K13' }, '  Eve  ');
  const lab = asked.pop();
  return good.ok === true && lab.verb === 'spirit.contact.label' && lab.body.publicKey === 'K13' && lab.body.myLabel === 'Eve' ? true : false;
}, test.limit.quick);

test.run('spirit.contact.get is asked by key, once, and the answer is kept', 0.2, async function () {
  if (!kept) return false;
  m = asked.length;
  await kept.expandInfo(); await kept.expandInfo();
  gets = asked.slice(m).filter(function (x) { return x.verb === 'spirit.contact.get'; });
  return gets.length === 1 && gets[0].body.key === 'K1' ? true : false;
}, test.limit.quick);
test.run('a row not in the book and a relay expand to nothing, asking nothing', 0.2, async function () {
  if (!gets) return false;
  const nothing = [await stranger.expandInfo(), await relay.expandInfo()];
  return nothing[0] === null && nothing[1] === null && asked.length === m + 1 ? true : false;
}, test.limit.quick);

test.run('as it loads, the contact row element requires no data script', 0.2, function () {
  if (!C || !loaded) return false;
  return !loaded.some(function (p) { return /data\.js$/.test(p); }) ? true : false;
}, test.limit.quick);
const row = function (k) { return CD.contact(k); };
test.run('a present key reads present, an absent one absent', 0.2, function () {
  if (!CD) return false;
  D.takeJob({ id: 'spirit.contact', data: { presence: { KA: { present: true }, KB: { present: false } } } });
  return row('KA') && row('KA').present === true && row('KB') && row('KB').present === false ? true : false;
}, test.limit.quick);
test.run('the same table again writes nothing', 0.2, function () {
  if (!CD) return false;
  let writes = 0;
  const stop = CD.watch(function (key) { if (key === 'KA') writes += 1; });
  D.takeJob({ id: 'spirit.contact', data: { presence: { KA: { present: true }, KB: { present: false } } } });
  stop();
  return writes === 0 ? true : false;
}, test.limit.quick);
test.run('a key the table drops goes back to not known; the others stand', 0.2, function () {
  if (!CD) return false;
  D.takeJob({ id: 'spirit.contact', data: { presence: { KB: { present: false } } } });
  return row('KA') && row('KA').present === undefined && (row('KB') || {}).present === false ? true : false;
}, test.limit.quick);
test.run('an entry that is no proof writes nothing', 0.2, function () {
  if (!CD) return false;
  D.takeJob({ id: 'spirit.contact', data: { presence: { KC: 'not a proof', KD: null } } });
  return row('KC') === null && row('KD') === null ? true : false;
}, test.limit.quick);

test.run('the item\'s label is merged into its row, by key', 0.2, function () {
  if (!CD) return false;
  D.takeJob({ id: 'spirit.contact', data: { q: 'be', item: { key: 'KE', label: JSON.stringify({ name: 'bert', blocked: true }) } } });
  return row('KE') && row('KE').name === 'bert' && row('KE').blocked === true ? true : false;
}, test.limit.quick);
test.run('a peer-search update with no item seats nothing', 0.2, function () {
  if (!CD) return false;
  const seated = JSON.stringify(D.getPath(CD.branch));
  D.takeJob({ id: 'spirit.contact', data: { q: 'be' } });
  return 'KE' in D.getPath(CD.branch) && JSON.stringify(D.getPath(CD.branch)) === seated ? true : false;
}, test.limit.quick);
test.run('a label that is not JSON seats nothing', 0.2, function () {
  if (!CD) return false;
  D.takeJob({ id: 'spirit.contact', data: { item: { key: 'KF', label: 'not json' } } });
  return row('KF') === null ? true : false;
}, test.limit.quick);

test.run('contact.rename sets name on the row, its other fields kept', 0.2, function () {
  if (!CD) return false;
  D.takeRename({ key: 'KE', caption: 'Bertie' });
  return (row('KE') || {}).name === 'Bertie' && (row('KE') || {}).blocked === true ? true : false;
}, test.limit.quick);
test.run('a rename of a key never seen makes its row, the caption as text', 0.2, function () {
  if (!CD) return false;
  D.takeRename({ key: 'KG', caption: 7 });
  return row('KG') && row('KG').name === '7' ? true : false;
}, test.limit.quick);

test.run('a job of another type changes no contact', 0.2, function () {
  if (!CD) return false;
  const beforeC = JSON.stringify(D.getPath(CD.branch));
  D.takeJob({ id: 'spirit.fs', data: { presence: { KZ: { present: true } }, item: { key: 'KZ', label: '{"name":"z"}' } } });
  return 'KE' in D.getPath(CD.branch) && JSON.stringify(D.getPath(CD.branch)) === beforeC ? true : false;
}, test.limit.quick);


function code(file) {
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, function (x) { return x.replace(/[^\n]/g, ' '); })
    .replace(/(^|[^:\\'"])\/\/.*$/gm, '$1');
}
function hits(file, re) {
  const c = code(file);
  if (c === null) return null;
  const out = [];
  c.split('\n').forEach(function (l, i) { if (re.test(l)) out.push(i + 1); });
  return out;
}
const HELD_ROW = path.join(RUN, 'spirit', 'element', 'search', 'contact', 'row', 'script.js');
test.run('the file is read, and its code with comments left out still holds a line of code', 0.2, function () {
  const c = code(HELD_ROW);
  const anchor = /\.create\(/;
  return c !== null && anchor.test(c) ? true : false;
}, test.limit.quick);
test.run('the contact row\'s code holds no heldActions, nothing held', 0.2, function () {
  const h = hits(HELD_ROW, /\bheld/i);
  if (h === null) return false;
  return !h.length ? true : false;
}, test.limit.quick);

const DOMAIN = 'localhost';
const NAME = 'apps';
const MAIL = 'bert@example.org';
const DRAWN_MS = 6000;
function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
async function home(base, v, args) {
  const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: v, args: args || {} }) });
  const text = await r.text();
  return { status: r.status, text: text, body: parsed(text) };
}
function page(relayServer, p, body) {
  return new Promise(function (resolve) {
    const bd = JSON.stringify(body);
    const host = NAME + '.' + DOMAIN + ':' + relayServer.port;
    const q = http.request({ host: '127.0.0.1', port: relayServer.port, path: p, method: 'POST', headers: { Host: host, Origin: 'http://' + host, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(bd) } }, function (r) {
      let text = ''; r.on('data', function (d) { text += d; });
      r.on('end', function () { resolve({ status: r.statusCode, text: text, cookie: String(r.headers['set-cookie'] || '') }); });
    });
    q.on('error', function () { resolve({ status: 0, text: '' }); });
    q.end(bd);
  });
}
async function faceOf(N, R) {
  const added = await home(N.base, 'spirit.contact.add', { url: R.base, label: 'scratch' });
  const key = (added.body && added.body.relayKey) || '';
  if (!key) return {};
  await home(N.base, 'spirit.contact.join', { key: key, email: MAIL });
  await until(function () { return R.mailed.length > 0; }, 5000);
  const joinCode = R.mailed[0] && ((/[?&]join=([A-Za-z0-9_-]+)/.exec(R.mailed[0].text)) || [])[1];
  if (!joinCode) return {};
  await home(N.base, 'spirit.contact.join', { key: key, email: MAIL, code: joinCode });
  let f = null;
  await until(function () { return home(N.base, 'spirit.contact.face', { key: key, name: NAME }).then(function (r) { f = r; return r.status === 200; }); }, 20000);
  if (!f || f.status !== 200) return {};
  await until(function () { return page(R, '/spirit', { call: 'spirit.relay.face.state', args: {} }).then(function (s) { return s.status === 200; }); }, 15000);
  const from = R.mailed.length;
  await page(R, '/spirit', { call: 'spirit.relay.face.login', args: { text: MAIL } });
  await until(function () { return R.mailed.length > from; }, 5000);
  const token = R.mailed[from] && String(R.mailed[from].text).split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[A-Za-z0-9_-]{16,}$/.test(l); })[0];
  if (!token) return {};
  const done = await page(R, '/spirit', { call: 'spirit.relay.face.login', args: { text: token } });
  const sid = ((/spirit_face=([^;]+)/.exec(done.cookie)) || [])[1];
  return sid ? { sid: sid } : {};
}
async function desktop(chrome, url) {
  await chrome.send('Page.navigate', { url: url });
  await until(function () { return chrome.evaluate('!!(window.spirit && window.spirit.eventStream)'); }, 20000);
  await until(function () { return chrome.evaluate('/\\bContacts\\b/.test(document.body.innerText)'); }, DRAWN_MS);
  const text = String(await chrome.evaluate('document.body.innerText'));
  return text.split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return /[A-Za-z]/.test(l); });
}
const RF = { N: null, R: null, F: null, chrome: null, FACE: '', relayOpened: null };
test.after(function () {
  const chrome = RF.chrome;
  try { if (chrome && chrome.sock) chrome.sock.close(); if (chrome && chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (chrome && chrome.profile) fs.rmSync(chrome.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (RF.R) RF.R.stop(); } catch (e) {  }
  try { if (RF.N && RF.N.child) RF.N.child.kill(); } catch (e) {  }
  try { if (RF.N && RF.N.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(RF.N); } catch (e) {  }
});
test.run('a scratch node and a scratch face relay come up', 0.2, async function () {
  RF.N = await scratchNode();
  RF.R = await scratchFaceRelay({ members: [], faceDomain: DOMAIN });
  return RF.N.up && RF.R.up ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and a scratch face relay' });
test.run('a real node has a real face, logged in', 0.2, async function () {
  if (!RF.N || !RF.N.up || !RF.R || !RF.R.up) return false;
  RF.F = await faceOf(RF.N, RF.R);
  return RF.F.sid ? true : false;
}, test.limit.long, { why: 'it makes a face on the relay and logs it in' });
test.run('the browser holds the login', 0.2, async function () {
  if (!RF.F || !RF.F.sid) return false;
  const where = findChrome();
  if (!where) return false;
  RF.chrome = await providedPage(where);
  if (RF.chrome.error) return false;
  RF.FACE = 'http://' + NAME + '.' + DOMAIN + ':' + RF.R.port + '/';
  const set = await RF.chrome.send('Network.setCookie', { name: 'spirit_face', value: RF.F.sid, url: RF.FACE, path: '/' });
  return set.result && set.result.success ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('the relay is starred at home, so its face is whole', 0.2, async function () {
  if (!RF.N || !RF.N.up || !RF.R || !RF.R.relayKey) return false;
  const on = await home(RF.N.base, 'spirit.contact.faceable', { key: RF.R.relayKey, faceable: true });
  return on.status === 200 ? true : false;
}, test.limit.quick);
test.run('the face\'s desktop is drawn with Contacts on it', 0.2, async function () {
  if (!RF.chrome || RF.chrome.error || !RF.FACE) return false;
  const plain = await desktop(RF.chrome, RF.FACE);
  return plain.indexOf('Contacts') !== -1 ? true : false;
}, test.limit.slow, { why: 'it opens the face in Chrome and waits for its desktop' });
const TILE = '(function () { var a = Array.prototype.slice.call(document.querySelectorAll("*")); var e = a.filter(function (x) { return x.offsetParent !== null && !x.children.length && x.textContent.trim() === WORDS; })[0]; if (!e) return false; e.click(); return true; }())';
test.run('Contacts opens, 📡 Relays is chosen, and the relay\'s row is pressed', 0.2, async function () {
  if (!RF.chrome || RF.chrome.error || !RF.FACE) return false;
  const press = function (words) { return until(function () { return RF.chrome.evaluate(TILE.replace('WORDS', JSON.stringify(words))); }, DRAWN_MS / 2); };
  const pressedApp = await press('Contacts');
  const pressedKind = await press('📡 Relays');
  const pressedRow = await press('scratch');
  return pressedApp === true && pressedKind === true && pressedRow === true ? true : false;
}, test.limit.slow, { why: 'it presses three tiles, each once it is drawn' });
test.run('the relay\'s panel opens with its folds', 0.2, async function () {
  if (!RF.chrome || RF.chrome.error || !RF.FACE) return false;
  await until(function () { return RF.chrome.evaluate('document.querySelectorAll(".nd-fold").length > 0'); }, 8000);
  RF.relayOpened = await RF.chrome.evaluate('JSON.stringify({ folds: document.querySelectorAll(".nd-fold").length, person: /Storage/.test(document.body.innerText) })').then(JSON.parse);
  return RF.relayOpened.folds > 0 ? true : false;
}, test.limit.long, { why: 'it waits for the relay panel to draw its folds' });
test.run('the relay\'s panel is not the person\'s page', 0.2, function () {
  if (!RF.relayOpened) return false;
  return RF.relayOpened.person === false ? true : false;
}, test.limit.quick);
