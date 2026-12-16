'use strict';
require('../../../script.js');


const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, providedPage, findChrome, until } = S.requireScript('spirit/testicle/headLessChrome/script.js');
const FRESH = fs.existsSync(path.join(__dirname, '..', 'script.js'));
const FILE = path.join(__dirname, '..', FRESH ? 'script.js' : 'api.js');
const IFACE = FRESH ? 'spirit/app/icons/script.js' : 'spirit/app/icons/api.js';
const COMPANION = FRESH ? 'spirit/app/icons/client/script.js' : 'spirit/app/icons/data.js';
const ID = 'spirit.app.icons';

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

const W = {};
test.after(function () {
  const chrome = W.chrome || {}, node = W.node || {};
  try { if (chrome.sock) chrome.sock.close(); } catch (e) {  }
  try { if (chrome.kid) chrome.kid.kill(); } catch (e) {  }
  try { if (node.child) node.child.kill(); } catch (e) {  }
  try { if (node.root) S.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
});
const call = async function (name, args) {
  const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args }) });
  const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
  return { status: r.status, body: b, text: t };
};
const lastRun = async function () { const job = await S.requireScript('spirit/testicle/jobStream/script.js').jobOf(W.node.base, 'spirit.app.icons', { ms: 800 }); return job && job.data ? String(job.data.pid || '') : ''; };

test.run('the icons interface names its verbs', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  let api = null;
  try { api = require(FILE); } catch (e) { api = null; }
  W.verbs = api && Array.isArray(api.verbs) ? api.verbs.slice() : [];
  try { W.api = await S.requireScript('spirit/app/icons/script.js'); } catch (e) { W.api = null; }
  W.v = W.verbs[0];
  return W.verbs.length >= 1 || false;
}, test.limit.quick);
test.run('each argument of each icon verb carries a rule', 0.2, function () {
  if (!W.verbs || !W.verbs.length || !W.api || !W.api.verbs) return false;
  const good = function (r) { return typeof r === 'string' && (/^[a-z]+\??$/i.test(r) || /^spirit(\/app\/icons)?\/type(\/[A-Za-z]+)+\/script\.js\??$/.test(r)); };
  return W.verbs.every(function (v) { const rules = W.api.verbs[v]; return !!rules && Object.keys(rules).every(function (k) { return good(rules[k]); }); });
}, test.limit.quick);
test.run('the icons interface handles nothing: it requires only its companion client and the five verbs\' description', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  const code = fs.readFileSync(FILE, 'utf8').replace(/\/\/.*$/gm, '');
  const asked = (code.match(/require(?:Script)?\s*\(\s*['"][^'"]+['"]\s*\)/g) || []).map(function (r) { return /['"]([^'"]+)['"]/.exec(r)[1]; })
    .filter(function (p) { return path.resolve(path.dirname(FILE), p) !== path.join(RUN, 'spirit', 'script.js'); });
  return asked.length > 0 && asked.every(function (p) { return p === COMPANION || p === 'spirit/server/app/verbs/script.js'; }) || false;
}, test.limit.quick);

test.run('a scratch node comes up with Icons switched on, and a Chrome page opens', 0.2, async function () {
  if (!W.verbs || !W.verbs.length) return false;
  W.node = await scratchNode({ servers: ['spirit.app.icons'] });
  W.chrome = await providedPage(findChrome());
  W.up = !!(W.node.up && W.node.root && !W.chrome.error);
  return W.up || false;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });

test.run('spirit.verb asked for the icons branch answers a list holding every verb of its interface file', 0.2, async function () {
  if (!W.up) return false;
  const fam = await call('spirit.verb', { branch: ID, which: '' });
  const listed = fam.body && Array.isArray(fam.body.verbs) ? fam.body.verbs : null;
  return fam.status === 200 && !!listed && W.verbs.length > 0 && W.verbs.every(function (v) { return listed.indexOf(v) !== -1; }) || false;
}, test.limit.quick);

test.run('a call the icons api allows starts a run, and the job names a new pid each time', 0.2, async function () {
  if (!W.up) return false;
  const r0 = await call(ID + '.icon.search', { text: '' });
  await sleep(300);
  const p1 = await lastRun();
  const r1 = await call(ID + '.icon.search', { text: '' });
  await sleep(300);
  const p2 = await lastRun();
  return r0.status === 200 && r1.status === 200 && !!p1 && !!p2 && p1 !== p2 ? true : false;
}, test.limit.slow, { why: 'it calls the node twice, waiting 300 ms each' });
const crooked = async function (name, args) {
  if (!W.up || (!/zzNoSuchVerb$/.test(name) && (W.verbs || []).indexOf(name.slice(ID.length + 1)) === -1)) return null;
  const before = await lastRun();
  const r = await call(name, args);
  await sleep(400);
  const after = await lastRun();
  W.last = { refused: r.status >= 400 && r.status < 500, byRun: !!after && after !== before };
  return W.last;
};
const byRun = function () { return !W.up ? false : !W.last ? false : W.last.byRun || false; };
test.run('a verb the icons api does not name is refused', 0.2, async function () {
  const c = await crooked(ID + '.zzNoSuchVerb', {});
  return !c ? false : c.refused || false;
}, test.limit.slow, { why: 'it calls the node and waits 400 ms for a run' });
test.run('a verb the icons api does not name is refused by a run of the app, not by the node', 0.2, byRun, test.limit.quick);
test.run('an argument the icons api does not name is refused', 0.2, async function () {
  const c = await crooked(ID + '.icon.search', { zzExtra: 1 });
  return !c ? false : c.refused || false;
}, test.limit.slow, { why: 'it calls the node and reads its job stream for a run' });
test.run('an argument the icons api does not name is refused by a run of the app, not by the node', 0.2, byRun, test.limit.quick);
test.run('a glyph that is no text is refused', 0.2, async function () {
  const c = await crooked(ID + '.icon.add', { glyph: 5 });
  return !c ? false : c.refused || false;
}, test.limit.slow, { why: 'it calls the node and reads its job stream for a run' });
test.run('a glyph that is no text is refused by a run of the app, not by the node', 0.2, byRun, test.limit.quick);
test.run('keywords that are no list are refused', 0.2, async function () {
  const c = await crooked(ID + '.icon.add', { glyph: 'x', keywords: '"not a list"' });
  return !c ? false : c.refused || false;
}, test.limit.slow, { why: 'it calls the node and reads its job stream for a run' });
test.run('keywords that are no list are refused by a run of the app, not by the node', 0.2, byRun, test.limit.quick);
test.run('an op, which icon.search takes no more, is refused', 0.2, async function () {
  const c = await crooked(ID + '.icon.search', { op: { nested: true } });
  return !c ? false : c.refused || false;
}, test.limit.slow, { why: 'it calls the node and reads its job stream for a run' });
test.run('an op is refused by a run of the app, not by the node', 0.2, byRun, test.limit.quick);

test.run('on a page, spirit.requireScript of its interface answers icon.search as a function', 0.2, async function () {
  if (!W.up) return false;
  await W.chrome.send('Page.navigate', { url: W.node.base + '/' });
  await until(function () { return W.chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000);
  const bound = await W.chrome.evaluate('window.spirit.readyPromise.then(function (s) { return s.requireScript(\'' + IFACE + '\'); }).then(function (api) { return typeof (api && api["icon.search"]); }, function () { return false; })');
  return bound === 'function' || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('on a page, that icon.search answers a search', 0.2, async function () {
  if (!W.up) return false;
  const answered = await W.chrome.evaluate('window.spirit.readyPromise.then(function (s) { return s.requireScript(\'' + IFACE + '\'); }).then(function (api) { return api["icon.search"]({ text: "" }); }).then(function (b) { return JSON.stringify({ items: Array.isArray(b && b.items) }); }, function () { return false; })');
  return answered === '{"items":true}' || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('an argument the icons api does not name is refused on the page too', 0.2, async function () {
  if (!W.up) return false;
  const pageBad = await W.chrome.evaluate('window.spirit.readyPromise.then(function (s) { return s.requireScript(\'' + IFACE + '\'); }).then(function (api) { if (typeof api["icon.search"] !== "function") return "no verb"; return Promise.resolve(api["icon.search"]({ zzExtra: 1 })).then(function () { return false; }, function () { return "refused"; }); }, function () { return "no api"; })');
  return pageBad === 'refused' || false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });

const ICONS = path.join(RUN, 'spirit', 'app', 'icons');
const hasVerb = function (verb) { return (W.verbs || []).indexOf(verb) !== -1; };
const verbShape = function (verb, request, reply) {
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(ICONS, verb + '.json'), 'utf8')); } catch (e) { return false; }
  const said = function (o) { return Object.keys(o || {}).map(function (k) { return k + (typeof o[k] === 'string' && /\?$/.test(o[k]) ? '?' : ''); }).sort().join(' '); };
  const named = hasVerb(verb);
  return named && said(j.request) === request.split(' ').filter(Boolean).sort().join(' ') && said(j.reply) === reply.split(' ').sort().join(' ');
};
test.run('the verb icon.search takes text? and answers items and more', 0.4, function () { return verbShape('icon.search', 'text?', 'items more'); }, test.limit.quick);
test.run('the verb icon.get takes glyph and answers row?', 0.4, function () { return verbShape('icon.get', 'glyph', 'row?'); }, test.limit.quick);
test.run('the verb icon.add takes glyph and keywords? and answers added, row and known?', 0.4, function () { return verbShape('icon.add', 'glyph keywords?', 'added row known?'); }, test.limit.quick);
test.run('the verb icon.set takes glyph and keywords? and answers changed and row?', 0.4, function () { return verbShape('icon.set', 'glyph keywords?', 'changed row?'); }, test.limit.quick);
test.run('the verb icon.delete takes glyph and answers deleted and glyph?', 0.4, function () { return verbShape('icon.delete', 'glyph', 'deleted glyph?'); }, test.limit.quick);
test.run('the old verb icon is gone, from the branch and its verb file', 0.4, function () {
  return !!(W.verbs || []).length && !hasVerb('icon') && !fs.existsSync(path.join(ICONS, 'icon.json')) ? true : false;
}, test.limit.quick);
test.run('the icons op type is gone', 0.4, function () { return !fs.existsSync(path.join(ICONS, 'type', 'string', 'tableOp', 'script.js')); }, test.limit.quick);
const at = function (rel) { try { return fs.statSync(path.join(ICONS, rel)).isFile(); } catch (e) { return false; } };
const MOVED = [
  ['icons.json', 'manifest.json'],
  ['server/server.js', 'engine/script.js'],
  ['icons.js', 'cgi/script.js'],
  ['data.js', 'client/script.js'],
  ['api.js', 'script.js'],
  ['element.js', 'element/script.js'],
  ['server/test/server.js', 'engine/test/script.js'], ['server/test/server.md', 'engine/test/script.md'],
  ['test/icons.js', 'cgi/test/script.js'], ['test/icons.md', 'cgi/test/script.md'],
  ['test/data.js', 'client/test/script.js'], ['test/data.md', 'client/test/script.md'],
  ['test/api.js', 'test/script.js'], ['test/api.md', 'test/script.md'],
  ['test/element.js', 'element/test/script.js'], ['test/element.md', 'element/test/script.md'],
];
const STAY = ['icon.search.json', 'icon.get.json', 'icon.add.json', 'icon.set.json', 'icon.delete.json', 'AGENTS.md'];
test.run('none of icons\' old files is left where it stood', 0.4, function () {
  return MOVED.every(function (m) { return !at(m[0]); }) || false;
}, test.limit.quick);
test.run('each of icons\' files stands where the box moves it', 0.4, function () {
  return MOVED.every(function (m) { return at(m[1]); }) || false;
}, test.limit.quick);
test.run('icons\' verb files and its AGENTS.md stand at its top', 0.4, function () {
  return STAY.every(at) || false;
}, test.limit.quick);
test.run('icons\' manifest.json is the box\'s: icon, label and intrinsic false, and nothing else', 0.4, function () {
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(ICONS, 'manifest.json'), 'utf8')); } catch (e) { return false; }
  return (JSON.stringify(Object.keys(j).sort()) === '["icon","intrinsic","label"]' && j.icon === '😄' && j.label === 'Icons' && j.intrinsic === false) || false;
}, test.limit.quick);
test.run('icons is a cgi app with a face, no server, and a branch', 0.4, function () {
  const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  const p = S.appParts('spirit/app/icons');
  return (has(p.cgi) && has(p.face) && !has(p.server) && !fs.existsSync(path.join(ICONS, 'server')) && S.isAppPath('spirit/app/icons', has, read) === true &&
    !has('spirit/app/icons/icons.json') && S.isBranchPath('spirit/app/icons', has) === true) || false;
}, test.limit.quick);
test.run('the icon selector stays where it is, with its list and its row', 0.4, function () {
  return ['script.js', 'list/script.js', 'row/script.js'].every(function (f) { return fs.existsSync(path.join(RUN, 'spirit', 'element', 'search', 'icon', f)); }) || false;
}, test.limit.quick);
test.run('the shared format is the type spirit/type/object/iconRow/script.js, with its test', 0.4, function () {
  return (fs.existsSync(path.join(RUN, 'spirit', 'type', 'object', 'iconRow', 'script.js')) && fs.existsSync(path.join(RUN, 'spirit', 'type', 'object', 'iconRow', 'test', 'script.js'))) || false;
}, test.limit.quick);
test.run('icons\' engine and the selector\'s list each name the type iconRow', 0.4, function () {
  const named = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8').indexOf('spirit/type/object/iconRow/script.js') !== -1; } catch (e) { return false; } };
  return (named('spirit/app/icons/engine/script.js') && named('spirit/element/search/icon/list/script.js')) || false;
}, test.limit.quick);
test.run('no production file of the tree names icons\' old paths', 0.4, function () {
  let files = [];
  try { files = require('child_process').execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean).map(function (f) { return f.replace(/^spirit\/run\//, ''); }); } catch (e) { return false; }
  const olds = ['spirit/app/icons/icons.json', 'spirit/app/icons/icons.js', 'spirit/app/icons/data.js', 'spirit/app/icons/api.js', 'spirit/app/icons/element.js', 'spirit/app/icons/server/'];
  return files.filter(function (f) { return /\.(js|json|html|md)$/.test(f) && !/(^|\/)test\//.test(f) && fs.existsSync(path.join(RUN, f)); }).every(function (f) {
    let t = ''; try { t = fs.readFileSync(path.join(RUN, f), 'utf8'); } catch (e) { return true; }
    return olds.every(function (o) { return t.indexOf(o) === -1; });
  }) || false;
}, test.limit.slow, { why: 'it reads every file of the tree' });
