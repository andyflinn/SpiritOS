'use strict';


const S = require('../../../../script.js');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, execSync, execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LABH = S.requireScript('spirit/testicle/headLessChrome/script.js');
const REPO = path.resolve(RUN, '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { freePort, until, sleep, providedPage, findChrome } = S.requireScript('spirit/testicle/headLessChrome/script.js');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }

const MODULE = path.join(RUN, 'spirit', 'element', 'search', 'suite', 'script.js');
const Z = 'spirit/zzSuiteSel/';
const A = Z + 'alpha.js';
const B = Z + 'beta.js';
const AS = Z + 'test/alpha.js';
const BS = Z + 'test/beta.js';
const PLANT = {};
[A, B].forEach(function (f) { PLANT[f] = '\'use strict\';\n// ' + f + '\n'; });
[AS, BS].forEach(function (f) { PLANT[f] = '\'use strict\';\n// the test of ' + f + '\n'; });

function scratch() {
  const root = LABH.scratchTree().root;
  const run = path.join(root, 'spirit', 'run');
  Object.keys(PLANT).forEach(function (f) { fs.mkdirSync(path.dirname(path.join(run, f)), { recursive: true }); fs.writeFileSync(path.join(run, f), PLANT[f]); });
  const on = path.join(run, 'spirit', 'state', 'app', 'testicle');
  fs.mkdirSync(on, { recursive: true });
  fs.writeFileSync(path.join(on, 'node.json'), JSON.stringify({ active: true }));
  const gen = generalFor(run, A);
  execSync('git ls-files -- spirit/run', { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean)
    .filter(function (f) { return /(^|\/)test\/[^/]*-(sibling|child)-[^/]*\.js$/.test(f); })
    .forEach(function (f) { fs.writeFileSync(path.join(root, f), '\'use strict\';\n// a stub in this scratch tree: it judges nothing\n'); });
  return { root: root, run: run, gen: gen };
}
async function call(base, verb, args) {
  for (let left = 25; ; left -= 1) {
    let out = null;
    try {
      const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
      const text = await r.text();
      out = { status: r.status, text: text, body: parsed(text) };
    } catch (e) { out = { status: 0, text: '', body: null }; }
    if (!(out.status === 503 && out.body && out.body.code === 'app-not-running') || left <= 0) return out;
    await new Promise(function (res) { setTimeout(res, 400); });
  }
}
async function boot(run) {
  const port = await freePort();
  const child = LABH.startNodeOn(run, port);
  const base = 'http://127.0.0.1:' + port;
  const up = await until(function () { return call(base, 'spirit.app.testicle.busy', {}).then(function (r) { return r.status === 200; }); }, 60000);
  return { child: child, base: base, up: !!up };
}
function stop(c) { return new Promise(function (r) { if (!c || c.exitCode !== null) return r(); c.once('exit', function () { r(); }); c.kill(); setTimeout(r, 6000); }); }
function generalFor(run, name) {
  return execFileSync(process.execPath, [path.join(run, 'spirit', 'testicle', 'testModule', 'script.js')], { cwd: run, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean)
    .map(function (l) { return l.split(' '); }).filter(function (p) { return p[1] === name && /^spirit\/testicle\/run\//.test(p[0]); }).map(function (p) { return p[0]; })[0] || '';
}
function base(p) { return p.slice(p.lastIndexOf('/') + 1); }

let s = null, N = null, c = null, made = '', planted = false;
const live = [];
const notMounted = function () { return !N || !N.up || !c || !!c.error || !c.evaluate || made !== 'made' || !planted; };
const view = function (id) {
  return c.evaluate('(function () { var b = document.getElementById(' + JSON.stringify(id) + '); if (!b) return null; var root = b.firstElementChild;' +
    ' return { children: b.children.length, isRoot: !!root && root === window[' + JSON.stringify(id) + '], className: root ? root.className : "",' +
    ' field: (b.querySelector("button[id$=\\"field\\"]") || {}).innerText || null,' +
    ' keys: Array.prototype.map.call(b.querySelectorAll("tr[data-key]"), function (r) { return r.getAttribute("data-key"); }) }; }())');
};
const mount = function (id, opts) {
  return c.evaluate('(function () { var E = ((((window.spirit || {}).element || {}).search || {}).suite); if (!E || typeof E.create !== "function") return false;' +
    ' var b = document.createElement("div"); b.id = ' + JSON.stringify(id) + '; b.style.cssText = "width:1200px;height:400px;display:flex;"; document.body.appendChild(b); window.__picked = window.__picked || [];' +
    ' var o = ' + JSON.stringify(opts) + '; o.pick = function (row, key) { window.__picked.push(key); };' +
    ' window[' + JSON.stringify(id) + '] = E.create(b, o); return window[' + JSON.stringify(id) + '] && typeof window[' + JSON.stringify(id) + '].destroy === "function" ? "made" : false; }())');
};

test.after(async function () {
  try { if (c && c.kid) c.kid.kill(); } catch (e) {  }
  for (const k of live) await stop(k);
  try { if (s) LABH.freeTree(s); } catch (e) {  }
});

test.run('spirit/element/search/suite/script.js is there', 0.2, function () {
  return fs.existsSync(MODULE) || false;
}, test.limit.quick);
test.run('a scratch node comes up with testicle on', 0.2, async function () {
  s = scratch();
  N = await boot(s.run); live.push(N.child);
  if (!N.up) return false;
  N.up = !!(await until(function () { return call(N.base, 'spirit.app.testicle.busy').then(function (r) { return r.status === 200; }); }, 30000));
  return N.up || false;
}, test.limit.long, { why: 'it starts a scratch node and waits for testicle' });
test.run('tests of alpha and beta are set, each in its own suite', 0.2, async function () {
  if (!N || !N.up) return false;
  const out = [];
  for (const a of [{ script: A, suite: AS }, { script: B, suite: BS }]) {
    out.push(await call(N.base, 'spirit.app.testicle.testicle.result', Object.assign({ test: 'a test of ' + a.script, verified: true, severity: 0.2 }, a)));
  }
  planted = out.every(function (r) { return r.status === 200; });
  return planted || false;
}, test.limit.slow, { why: 'it sets two test rows on the node' });
test.run('the face page has its spirit', 0.2, async function () {
  if (!N || !N.up) return false;
  const where = findChrome();
  if (!where) return false;
  c = await providedPage(where);
  if (c.error) return false;
  await c.send('Page.navigate', { url: N.base + '/' });
  return !!(await until(function () { return c.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
}, test.limit.long, { why: 'it opens the face page in Chrome' });
test.run('it loads alone through spirit.requireScript and mounts with create, handed a container, a script and a pick, answering destroy', 0.2, async function () {
  if (!N || !N.up) return false;
  if (!c || c.error || !c.evaluate) return false;
  const loaded = await c.evaluate('window.spirit.readyPromise.then(function () { return window.spirit.requireScript("spirit/element/search/suite/script.js"); }).then(function () { return "loaded"; }, function () { return false; })');
  if (loaded !== 'loaded') return false;
  made = await mount('zzBox', { script: A });
  return made === 'made' || false;
}, test.limit.slow, { why: 'it loads the element in the page and mounts it' });

test.run('create appends its own root to the container and answers it', 0.2, async function () {
  if (notMounted()) return false;
  const v = await view('zzBox');
  return (!!v && v.children === 1 && v.isRoot && /\bsuite-selector\b/.test(v.className)) || false;
}, test.limit.quick);
test.run('it loads its own list, spirit/element/search/suite/list/script.js', 0.2, async function () {
  if (notMounted()) return false;
  const ok = await until(function () { return c.evaluate('!!((((((window.spirit || {}).element || {}).search || {}).suite || {}).list || {}).create)'); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it waits for its list to load' });
test.run('its list in its root shows the suites of the script it is given, and of no other', 0.2, async function () {
  if (notMounted()) return false;
  const ok = await until(function () { return view('zzBox').then(function (v) { return !!v && v.keys.indexOf(A + '|' + AS) !== -1; }); }, 15000);
  const k = ((await view('zzBox')) || {}).keys || [];
  return (!!ok && k.every(function (x) { return x.indexOf(A + '|') === 0; })) || false;
}, test.limit.slow, { why: 'it waits for the rows to be drawn' });
test.run('as a dropdown, its placeholder is handed on: the field shows it', 0.2, async function () {
  if (notMounted()) return false;
  const m = await mount('zzDrop', { script: A, face: 'dropdown', placeholder: 'pick a suite' });
  if (m !== 'made') return false;
  const ok = await until(function () { return view('zzDrop').then(function (v) { return !!v && /pick a suite/.test(v.field || ''); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it mounts a dropdown and waits for its field' });
test.run('as a dropdown, its all words are handed on: the field shows them', 0.2, async function () {
  if (notMounted()) return false;
  const m = await mount('zzAll', { script: A, face: 'dropdown', placeholder: 'pick a suite', all: 'every suite there is' });
  if (m !== 'made') return false;
  const ok = await until(function () { return view('zzAll').then(function (v) { return !!v && /every suite there is/.test(v.field || ''); }); }, 10000);
  return !!ok || false;
}, test.limit.slow, { why: 'it mounts a dropdown and waits for its field' });
test.run('its pick is handed on: a row chosen in the dropdown is handed to it, by its key', 0.2, async function () {
  if (notMounted()) return false;
  const k = A + '|' + AS;
  await c.evaluate('(function () { var f = document.querySelector("#zzDrop button[id$=\\"field\\"]"); if (f) f.click(); }())');
  await until(function () { return view('zzDrop').then(function (v) { return !!v && v.keys.indexOf(k) !== -1; }); }, 10000);
  const pressed = await c.evaluate('(function () { var r = Array.prototype.filter.call(document.querySelectorAll("#zzDrop [id$=\\"popup\\"] tr[data-key]"), function (r) { return r.getAttribute("data-key") === ' + JSON.stringify(k) + '; })[0]; if (!r) return false; r.click(); return true; }())');
  if (!pressed) return false;
  await sleep(300);
  const got = await c.evaluate('window.__picked');
  return (Array.isArray(got) && got.indexOf(k) !== -1) || false;
}, test.limit.slow, { why: 'it opens the dropdown and presses a row' });

test.run('destroy takes its root out of the container', 0.2, async function () {
  if (notMounted()) return false;
  const after = await c.evaluate('(function () { window.zzBox.destroy(); var b = document.getElementById("zzBox"); return b ? b.innerHTML : null; }())');
  return after === '' || false;
}, test.limit.quick);
test.run('destroy lets its list go: a suite row written after draws nothing', 0.2, async function () {
  if (notMounted()) return false;
  const before = await c.evaluate('(function () { var r = window.zzBox; return r.innerHTML; }())');
  const r = await call(N.base, 'spirit.app.testicle.testicle.result', { script: A, suite: AS, test: 'alpha later', verified: false, severity: 0.2 });
  if (r.status !== 200) return false;
  await sleep(1500);
  const after = await c.evaluate('(function () { var r = window.zzBox; return r.innerHTML; }())');
  return (before === '' && after === '') || false;
}, test.limit.slow, { why: 'it sets a row on the node and waits 1.5 s' });
