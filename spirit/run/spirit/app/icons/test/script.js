'use strict';
require('../../../script.js');

// spirit/run/spirit/app/icons/test/script.js
// The tests of spirit/app/icons/script.js, its interface (once api.js), and of no other module (spec: ./api.md; goal/G43.19, box v16). The box, 7: "api.js is
// the branch's interface, the verbs and arguments the node checks a call against and a page binds by, not the code that
// handles a call (Andy: "appClient does NOT route to api.js, that file has a different purpose")"; Q5: "api.js at the app's
// top with no api/ folder"; 5: "the api branch is icons, and icons.<verb> can be granted to a peer like any branch". A
// scratch node with Icons switched on, raw calls and a real Chrome on its face page; whether a call started a run is read
// from the job spirit.app.icons, which names the pid of its last run. Who checks a call is goal/G43.32's decided 9: the
// app's run, spirit/server/app/script.js in front of icons.js, not the node.

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const S = require(path.join(RUN, 'spirit', 'script.js'));
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { scratchNode, chromePage, findChrome, until } = S.requireScript('spirit/testicle/headLessChrome/script.js');
// The interface and its companion where they stand (goal/G49.35: api.js --> script.js, data.js --> client/script.js).
const FRESH = fs.existsSync(path.join(__dirname, '..', 'script.js'));
const FILE = path.join(__dirname, '..', FRESH ? 'script.js' : 'api.js');
const IFACE = FRESH ? 'spirit/app/icons/script.js' : 'spirit/app/icons/api.js';
const COMPANION = FRESH ? 'spirit/app/icons/client/script.js' : 'spirit/app/icons/data.js';
// The branch is the app's id, its folder's path in dots (goal/G49.19): spirit.app.icons, its calls spirit.app.icons.<verb>.
const ID = 'spirit.app.icons';

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

// api.js: the icons branch's interface, which the node checks a call against and a page binds by (goal/G43.19).
// One test.run per test (goal/G47.2). What the world made, for the tests after it.
const W = {};
test.after(function () {
  const chrome = W.chrome || {}, node = W.node || {};
  try { if (chrome.sock) chrome.sock.close(); } catch (e) { /* gone */ }
  try { if (chrome.kid) chrome.kid.kill(); } catch (e) { /* gone */ }
  try { if (node.child) node.child.kill(); } catch (e) { /* gone */ }
  try { if (node.root) S.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* scratch */ }
});
const call = async function (name, args) {
  const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args }) });
  const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
  return { status: r.status, body: b, text: t };
};
// THE PID OF THE LAST RUN, AS THE STREAM CARRIES IT (goal/G49.52: job get no longer gives a job's data, only publish and subscribe carry what a process
// puts out): the snapshot the node's stream opens with, read for the job spirit.app.icons, then the events that follow it for a moment.
const lastRun = async function () {
  const ctl = new AbortController();
  let job = null;
  let text = '';
  try {
    const r = await fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctl.signal });
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    const until = Date.now() + 1500;
    let seen = false;
    while (Date.now() < until) {
      const got = await Promise.race([reader.read(), new Promise(function (res) { setTimeout(function () { res(null); }, 400); })]);
      if (got === null) { if (seen) break; continue; }
      if (got.done) break;
      text += dec.decode(got.value, { stream: true });
      if (!seen && text.indexOf('event: snapshot') !== -1 && text.indexOf('\n\n', text.indexOf('event: snapshot')) !== -1) seen = true;
    }
  } catch (e) { /* aborted or ended: what came is judged */ }
  ctl.abort();
  text.split('\n\n').forEach(function (block) {
    const kind = (/^event: (.+)$/m.exec(block) || [])[1];
    const data = (/^data: (.+)$/m.exec(block) || [])[1];
    if (!data) return;
    let d = null; try { d = JSON.parse(data); } catch (e) { return; }
    if (kind === 'snapshot' && d && Array.isArray(d.jobs)) d.jobs.forEach(function (j) { if (j && j.id === 'spirit.app.icons') job = Object.assign({}, job || {}, j); });
    if (kind === 'job-updated' && d && d.id === 'spirit.app.icons') job = Object.assign({}, job || {}, d);
  });
  return job && job.data ? String(job.data.pid || '') : '';
};

// ITS VERBS BY NAME, THEIR RULES FROM THE VERB FILES (goal/G49.42, the one place): the names copied as the file says them, the
// table as every caller gets it, spirit.requireScript (the loader puts it on this same export, so the names are copied first).
test.run('the icons interface names its verbs', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  let api = null;
  try { api = require(FILE); } catch (e) { api = null; }
  W.verbs = api && Array.isArray(api.verbs) ? api.verbs.slice() : [];
  try { W.api = await S.requireScript('spirit/app/icons/script.js'); } catch (e) { W.api = null; }
  W.v = W.verbs[0];
  return W.verbs.length >= 1 || false;
}, test.limit.quick);
// A rule may also name a type by its path (goal/G48.4, the box: "a type identifier is ALWAYS spirit.type.*"), or one of the app's own
// types at spirit/app/icons/type/, never another app's (goal/G49.39: a type only non-intrinsic apps use stands in the app that uses it).
test.run('each argument of each icon verb carries a rule', 0.2, function () {
  if (!W.verbs || !W.verbs.length || !W.api || !W.api.verbs) return false;
  const good = function (r) { return typeof r === 'string' && (/^[a-z]+\??$/i.test(r) || /^spirit(\/app\/icons)?\/type(\/[A-Za-z]+)+\/script\.js\??$/.test(r)); };
  return W.verbs.every(function (v) { const rules = W.api.verbs[v]; return !!rules && Object.keys(rules).every(function (k) { return good(rules[k]); }); });
}, test.limit.quick);
// goal/G47.1, Andy: "every api.js requires it's companion data.js, and is the only script to require that data.js": the one
// path it asks for, in node and on a page, is spirit/app/icons/client/script.js (spirit.js itself, its door in node, aside).
test.run('the icons interface handles nothing: it requires only its companion client', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  const code = fs.readFileSync(FILE, 'utf8').replace(/\/\/.*$/gm, '');
  const asked = (code.match(/require(?:Script)?\s*\(\s*['"][^'"]+['"]\s*\)/g) || []).map(function (r) { return /['"]([^'"]+)['"]/.exec(r)[1]; })
    .filter(function (p) { return path.resolve(path.dirname(FILE), p) !== path.join(RUN, 'spirit', 'script.js'); });
  return asked.length > 0 && asked.every(function (p) { return p === COMPANION; }) || false;
}, test.limit.quick);

test.run('a scratch node comes up with Icons switched on, and a Chrome page opens', 0.2, async function () {
  if (!W.verbs || !W.verbs.length) return false;
  W.node = await scratchNode({ servers: ['spirit.app.icons'] });
  W.chrome = await chromePage(findChrome());
  W.up = !!(W.node.up && W.node.root && !W.chrome.error);
  return W.up || false;
}, test.limit.slow, { why: 'it starts a scratch node and opens Chrome' });

// the node finds it at the app's top: spirit.verb {branch: icons, which: ''} answers the verb names the owner may call, { verbs }, every
// verb of this file among them (goal/G49.45; goal/G49.41, Q9: "when call with a valid branch, a list of verbs"; the interface file itself is the caller's own copy). The
// verbs every app server adds (DEBUG, listener, subscribe...) are served too, so the list is not this file's alone.
test.run('spirit.verb asked for the icons branch answers a list holding every verb of its interface file', 0.2, async function () {
  if (!W.up) return false;
  const fam = await call('spirit.verb', { branch: ID, which: '' });
  const listed = fam.body && Array.isArray(fam.body.verbs) ? fam.body.verbs : null;
  return fam.status === 200 && !!listed && W.verbs.length > 0 && W.verbs.every(function (v) { return listed.indexOf(v) !== -1; }) || false;
}, test.limit.quick);

// goal/G43.32, decided 9, which replaces this box's 7 on who checks: the check runs in the app's process, its run started
// as spirit/server/app/script.js in front of icons.js, never in the node. Andy: "isolation, we don't want the NODE to run the
// validation", "for one-shot servers, appClient launches appServer with the argument "spirit/app/<name>/name.js"".
// goal/G43.32, decided 9: a call that breaks it is refused by a run of the app, appServer.js in front of it, not by the node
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
// One crooked call: its answer, and whether a run of the app was started for it.
const crooked = async function (name, args) {
  // A verb the branch does not name yet would be refused whatever its arguments: nothing is judged until it is there.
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

// "a page binds by" it: its verbs on a page are what spirit.requireScript('spirit/app/icons/script.js') answers (goal/G49.9)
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

// ── ICONS IN THE NEW FORMAT, A CGI APP (goal/G49.35, box v3: "icons runs once per call, a cgi-style app since G43.19: it moves into
// the new format as a cgi app, as pushOrigin did (G49.32)") ── Read from the run folder, so this suite judges the same wherever it
// stands: test/api.js moves to test/script.js.
const ICONS = path.join(RUN, 'spirit', 'app', 'icons');
// ONE VERB PER ACTION (goal/G49.50, box v2, point 1; Andy: "ASSERT THAT THIS OP SHIT IS ILLEGAL. THEN WE GO ... FIX THEM ALL"):
// each declared in the branch, its request and reply field by field in its own verb file; '?' marks the optional ones.
// Its names as the file lists them, copied by the first test.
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
// The box's moves, each from --> to.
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
// Its verb files and AGENTS.md stand at its top; icon.json went with goal/G49.50.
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
// "it stays intrinsic, where it is: spirit/element/search/icon/script.js, with its list and its row"
test.run('the icon selector stays where it is, with its list and its row', 0.4, function () {
  return ['script.js', 'list/script.js', 'row/script.js'].every(function (f) { return fs.existsSync(path.join(RUN, 'spirit', 'element', 'search', 'icon', f)); }) || false;
}, test.limit.quick);
// "spirit/type/object/iconRow/script.js, new, intrinsic ... the icons app's engine and the selector's list each check a row they read with iconRow"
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
