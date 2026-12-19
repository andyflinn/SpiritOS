'use strict';


const S = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { execSync, execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const REPO = path.resolve(RUN, '..', '..');
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, until, providedPage, findChrome } = S.requireScript('spirit/testicle/headLessChrome/script.js');
const { planter } = S.requireScript('spirit/testicle/planter/script.js');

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

async function scratch() {
  const n = await providedNode({});
  if (!n.up || !n.run) return { up: false };
  const P = planter(n.run, test);
  await n.stop();
  Object.keys(PLANT).forEach(function (f) { P.plant(f, PLANT[f]); });
  P.plant('spirit/state/app/testicle/node.json', JSON.stringify({ active: true }));
  const gen = generalFor(n.run, A);
  execSync('git ls-files -- spirit/run', { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean)
    .filter(function (f) { return /(^|\/)test\/[^/]*-(sibling|child)-[^/]*\.js$/.test(f); })
    .forEach(function (f) { P.plant(f.replace(/^spirit\/run\//, ''), '\'use strict\';\nmodule.exports = {};\n'); });
  const up = await n.start();
  return { n: n, P: P, run: n.run, gen: gen, up: up };
}
async function call(base, verb, args) {
  for (let left = 200; ; left -= 1) {
    let out = null;
    try {
      const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
      const text = await r.text();
      out = { status: r.status, text: text, body: parsed(text) };
    } catch (e) { out = { status: 0, text: '', body: null }; }
    if (!(out.status === 503 && out.body && out.body.code === 'app-not-running') || left <= 0) return out;
    await new Promise(function (res) { setTimeout(res, 50); });
  }
}
function generalFor(run, name) {
  return execFileSync(process.execPath, S.requireScript('spirit/path/script.js').startArgs('spirit/testicle/testModule/script.js'), { cwd: run, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean)
    .map(function (l) { return l.split(' '); }).filter(function (p) { return p[1] === name && /^spirit\/testicle\/run\//.test(p[0]); }).map(function (p) { return p[0]; })[0] || '';
}
function base(p) { return p.slice(p.lastIndexOf('/') + 1); }

let s = null, N = null, c = null, made = '', planted = false;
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
  try { if (c && c.sock) c.sock.close(); } catch (e) {  }
  if (!s || !s.P) return;
  await s.n.stop();
  s.P.restore();
  await s.n.start();
});

test.run('spirit/element/search/suite/script.js is there', 0.2, function () {
  return fs.existsSync(MODULE) || false;
}, test.limit.quick);
test.run('the provided node comes up again with testicle on, the scripts planted in its tree', 0.2, async function () {
  s = await scratch();
  N = { up: !!s.up, base: s.n ? s.n.base : '' };
  if (!N.up) return false;
  N.up = !!(await until(function () { return call(N.base, 'spirit.app.testicle.busy').then(function (r) { return r.status === 200; }); }, 30000));
  return N.up || false;
}, test.limit.long, { why: 'it restarts the provided node and waits for testicle' });
test.run('tests of alpha and beta are set, each in its own suite', 0.2, async function () {
  if (!N || !N.up) return false;
  const out = [];
  for (const a of [{ script: A, suite: AS }, { script: B, suite: BS }]) {
    let last = null;
    await until(function () { return call(N.base, 'spirit.app.testicle.testicle.result', Object.assign({ test: 'a test of ' + a.script, verified: true, severity: 0.2 }, a)).then(function (r) { last = r; return r.status === 200; }); }, 10000);
    out.push(last || { status: 0 });
  }
  planted = out.every(function (r) { return r.status === 200; });
  return planted || false;
}, test.limit.slow, { why: 'it sets two test rows on the node, once testicle knows the planted files' });
test.run('the face page has its spirit', 0.2, async function () {
  if (!N || !N.up) return false;
  const where = findChrome();
  if (!where) return false;
  c = await providedPage(where);
  if (c.error) return false;
  await c.send('Page.navigate', { url: N.base + '/' });
  return !!(await until(function () { return c.evaluate('!!(document.body && window.spirit && window.spirit.readyPromise)'); }, 20000)) || false;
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
  return !!(await until(function () { return c.evaluate('window.__picked').then(function (got) { return Array.isArray(got) && got.indexOf(k) !== -1; }); }, 5000)) || false;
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
  const drew = await until(function () { return c.evaluate('(function () { var r = window.zzBox; return r.innerHTML !== ""; }())'); }, 1500);
  return (before === '' && !drew) || false;
}, test.limit.slow, { why: 'it sets a row on the node and watches 1.5 s for a draw' });
