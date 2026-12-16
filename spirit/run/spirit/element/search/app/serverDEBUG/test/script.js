'use strict';


const LOADER = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const PLANTER = LOADER.requireScript('spirit/testicle/planter/script.js');
const { until, providedNode, providedPage, findChrome } = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

function parsed(t) { try { return JSON.parse(t); } catch (e) { return null; } }
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }

const NAME = 'zzdebug';
const LABEL = 'Zz Debug';
const ID = 'spirit.app.' + NAME;

function plant(run) {
  const dir = path.join(run, 'spirit', 'app', NAME);
  fs.mkdirSync(path.join(dir, 'server'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🐛', label: LABEL, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'server', 'script.js'), "'use strict';\nif (typeof window === 'undefined') {\n  require('../../../script.js');\n  require('../../../server/app/script.js').serve({ pid: { request: {}, reply: {}, handler: function () { return { pid: process.pid }; } } }, {});\n}\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'script.js'), 'module.exports = { verbs: { pid: {} } };\n');
  plantNew(run);
}
async function call(base, verb, args) {
  try {
    const r = await fetch(base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: verb, args: args || {} }) });
    const text = await r.text();
    return { status: r.status, text: text, body: parsed(text) };
  } catch (e) { return { status: 0, text: '', body: null }; }
}
function alive(pid) { try { process.kill(pid, 0); return true; } catch (e) { return false; } }
const JOBSTREAM = LOADER.requireScript('spirit/testicle/jobStream/script.js');
async function jobOf(base, module) {
  const jobs = await JOBSTREAM.jobsOf(base);
  return jobs.filter(function (j) { return !!j && j.kind === 'server' && j.module === module && (j.status === 'running' || j.status === 'pending'); })[0] || null;
}

const NEW_NAME = 'zznewdbg';
const NEW_LABEL = 'Zz New Debug';
const NEW_ID = 'spirit.app.' + NEW_NAME;
function plantNew(run) {
  const dir = path.join(run, 'spirit', 'app', NEW_NAME);
  fs.mkdirSync(path.join(dir, 'server'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: '🐞', label: NEW_LABEL, intrinsic: false }));
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: { pid: {} } };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  fs.writeFileSync(path.join(dir, 'server', 'script.js'), "'use strict';\nif (typeof window === 'undefined') {\n  require('../../../script.js');\n  require('../../../server/app/script.js').serve({ pid: { request: {}, reply: {}, handler: function () { return { pid: process.pid }; } } }, {});\n}\n");
}

let N, c, loaded, pid, v0, detail, gaps;
const nodeJson = function () { return readJson(path.join(N.run, ...LOADER.statePath(LOADER.slashedPath(ID)).split('/'), 'node.json')) || {}; };
const open = async function () {
  await c.send('Page.navigate', { url: N.base + '/' });
  return until(function () { return c.evaluate('!!(window.spirit && window.spirit.readyPromise && window.spirit.eventStream && document.body)'); }, 20000);
};
const tag = function (key) { return key.slice(key.lastIndexOf('.') + 1); };
const make = function (key, at) { const t = at || tag(key); return c.evaluate('(function () { var b = document.createElement("div"); b.id = "dbg-' + t + '"; document.body.appendChild(b); window["dbg_' + t + '"] = spirit.element.search.app.serverDEBUG.create(b, { key: ' + JSON.stringify(key) + ' }); return !!window["dbg_' + t + '"]; }())'); };
const view = function (key, at) { return c.evaluate('(function () { var b = document.getElementById("dbg-' + (at || tag(key)) + '"); if (!b) return null; var r = b.getBoundingClientRect(); return { text: String(b.innerText || "").replace(/\\s+/g, " ").trim(), height: r.height, buttons: b.querySelectorAll("button").length }; }())'); };
const pressIn = function (key) { return c.evaluate('(function () { var b = document.querySelector("#dbg-' + tag(key) + ' button"); if (!b) return false; b.click(); return true; }())'); };
const hidden = function (v) { return !!v && v.height === 0 && v.text === ''; };
const asked = function () { return c.heard.filter(function (m) { return m.method === 'Network.requestWillBeSent'; }).map(function (m) { return String(m.params.request.url); }); };
const order = function () { return c.evaluate('(function () { var b = document.getElementById("zzDetail"); var rows = Array.prototype.slice.call(b.querySelectorAll(".shell-row-form")).filter(function (r) { return r.getBoundingClientRect().height > 0; }); return rows.map(function (r) { return String(r.innerText || "").replace(/\\s+/g, " ").trim(); }); }())'); };
const nodeUp = function () { return !!(N && N.up); };
const shownAfter = async function (at) {
  await call(N.base, 'spirit.app.active', { key: NEW_ID, active: true });
  if (!(await until(function () { return call(N.base, NEW_ID + '.pid').then(function (r) { return r.status === 200; }); }, 30000))) return false;
  await make(NEW_ID, at);
  return until(function () { return view(NEW_ID, at).then(function (v) { return !!v && /DEBUG/.test(v.text); }); }, 10000);
};

test.after(function () {
  if (c && c.kid) { try { c.kid.kill(); } catch (e) {  } }
});

test.run('the provided node comes up with the two apps planted', 0.2, async function () {
  N = await providedNode({ before: PLANTER.planted(plant, test) });
  return N.up || false;
}, test.limit.slow, { why: 'it plants two apps and restarts the node to see them' });

test.run('once its app is activated, the server answers', 0.2, async function () {
  if (!nodeUp()) return false;
  await until(function () { return call(N.base, 'spirit.app.search', { q: '' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === ID; }); }); }, 30000);
  await call(N.base, 'spirit.app.active', { key: ID, active: true });
  const up = await until(function () { return call(N.base, ID + '.pid').then(function (r) { return r.status === 200 && r.body && r.body.pid > 0; }); }, 30000);
  return up ? true : false;
}, test.limit.slow, { why: 'it switches the app on and waits for its server to answer' });

test.run('with DEBUG switched on, the server\'s job data says debug true', 0.2, async function () {
  if (!nodeUp()) return false;
  await call(N.base, ID + '.debug', { on: true });
  const j1 = await jobOf(N.base, ID);
  return !!j1 && j1.data && j1.data.debug === true ? true : false;
}, test.limit.slow, { why: 'it reads the job stream of the node' });
test.run('with DEBUG switched off, the server\'s job data says debug false', 0.2, async function () {
  if (!nodeUp()) return false;
  await call(N.base, ID + '.debug', { on: false });
  const j2 = await jobOf(N.base, ID);
  return !!j2 && j2.data && j2.data.debug === false ? true : false;
}, test.limit.slow, { why: 'it reads the job stream of the node' });
test.run('the job\'s data keeps debug false past the server\'s next call', 0.2, async function () {
  if (!nodeUp()) return false;
  await call(N.base, ID + '.pid', {});
  await call(N.base, ID + '.pid', {});
  const j3 = await jobOf(N.base, ID);
  return !!j3 && j3.data && j3.data.debug === false ? true : false;
}, test.limit.slow, { why: 'it reads the job stream of the node' });

test.run('with DEBUG switched on, node.json says debug true', 0.2, async function () {
  if (!nodeUp()) return false;
  await call(N.base, ID + '.debug', { on: true });
  return (await until(function () { return Promise.resolve(nodeJson().debug === true); }, 8000)) ? true : false;
}, test.limit.quick);
test.run('the server, killed, comes back', 0.2, async function () {
  if (!nodeUp()) return false;
  pid = Number(((await call(N.base, ID + '.pid', {})).body || {}).pid);
  if (!(pid > 0)) return false;
  process.kill(pid, 'SIGKILL');
  await until(function () { return Promise.resolve(!alive(pid)); }, 5000);
  return (await until(function () { return call(N.base, ID + '.pid', {}).then(function (r) { return r.status === 200 && r.body && r.body.pid > 0 && r.body.pid !== pid; }); }, 30000)) ? true : false;
}, test.limit.slow, { why: 'it kills the server and waits for it back' });
test.run('the server comes back with DEBUG on, as kept', 0.2, async function () {
  if (!nodeUp()) return false;
  return (((await call(N.base, ID + '.debug', {})).body) || {}).debug === true ? true : false;
}, test.limit.quick);
test.run('the server starts with DEBUG on after the node restarts too', 0.2, async function () {
  if (!nodeUp()) return false;
  if (!(await N.restart())) return false;
  await until(function () { return call(N.base, ID + '.pid').then(function (r) { return r.status === 200; }); }, 30000);
  return (((await call(N.base, ID + '.debug', {})).body) || {}).debug === true ? true : false;
}, test.limit.slow, { why: 'it restarts the node and waits for the server' });
test.run('with DEBUG switched off, node.json says debug false', 0.2, async function () {
  if (!nodeUp()) return false;
  await call(N.base, ID + '.debug', { on: false });
  return (await until(function () { return Promise.resolve(nodeJson().debug === false); }, 8000)) ? true : false;
}, test.limit.slow, { why: 'it waits for the node to write node.json, slower just after a restart' });

test.run('a Chrome page opens the face shell, and it has its spirit', 0.2, async function () {
  if (!nodeUp()) return false;
  const where = findChrome();
  if (!where) return false;
  c = await providedPage(where);
  if (c.error) return false;
  return (await open()) ? true : false;
}, test.limit.slow, { why: 'it opens the face page in Chrome' });
test.run('serverDEBUG.js loads through spirit.requireScript and puts its create on spirit.element.search.app.serverDEBUG', 0.2, async function () {
  if (!c || c.error) return false;
  loaded = await c.evaluate('spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/serverDEBUG/script.js"); }).then(function () { return !!(spirit.element.search.app.serverDEBUG && spirit.element.search.app.serverDEBUG.create); }, function () { return false; })');
  return loaded === true ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });

test.run('for Contacts, which has no server, the DEBUG row shows nothing and takes no space', 0.2, async function () {
  if (loaded !== true) return false;
  await make('spirit.app.contact');
  if (!(await shownAfter('ctl1'))) return false;
  return hidden(await view('spirit.app.contact')) ? true : false;
}, test.limit.slow, { why: 'it switches a second app server on and waits for its row, mounted after' });

test.run('for Zz Debug with its server switched off, the DEBUG row shows nothing', 0.2, async function () {
  if (loaded !== true) return false;
  await call(N.base, 'spirit.app.active', { key: ID, active: false });
  await until(function () { return jobOf(N.base, ID).then(function (j) { return !j; }); }, 15000);
  await make(ID);
  if (!(await shownAfter('ctl2'))) return false;
  return hidden(await view(ID)) ? true : false;
}, test.limit.slow, { why: 'it stops the server, then waits for a row mounted after it' });
test.run('once its app is activated again, the server answers', 0.2, async function () {
  if (!nodeUp()) return false;
  await call(N.base, 'spirit.app.active', { key: ID, active: true });
  return (await until(function () { return call(N.base, ID + '.pid').then(function (r) { return r.status === 200; }); }, 30000)) ? true : false;
}, test.limit.quick);
test.run('with the server running and DEBUG off, the row says turn on DEBUG Zz Debug', 0.2, async function () {
  if (loaded !== true) return false;
  return (await until(function () { return view(ID).then(function (v) { return !!v && /turn on DEBUG/i.test(v.text) && v.text.indexOf(LABEL) !== -1; }); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('the row has one button to press', 0.2, async function () {
  if (loaded !== true) return false;
  v0 = await view(ID);
  return !!v0 && v0.buttons === 1 ? true : false;
}, test.limit.quick);

test.run('once the button is pressed, the server\'s DEBUG verb says true', 0.2, async function () {
  if (loaded !== true) return false;
  await pressIn(ID);
  return (await until(function () { return call(N.base, ID + '.debug', {}).then(function (r) { return !!r.body && r.body.debug === true; }); }, 8000)) ? true : false;
}, test.limit.quick);
test.run('the row then says turn off DEBUG Zz Debug', 0.2, async function () {
  if (loaded !== true) return false;
  return (await until(function () { return view(ID).then(function (v) { return !!v && /turn off DEBUG/i.test(v.text); }); }, 8000)) ? true : false;
}, test.limit.quick);
test.run('with DEBUG switched off elsewhere, the page follows with no reload and says turn on DEBUG again', 0.2, async function () {
  if (loaded !== true) return false;
  await call(N.base, ID + '.debug', { on: false });
  return (await until(function () { return view(ID).then(function (v) { return !!v && /turn on DEBUG/i.test(v.text); }); }, 8000)) ? true : false;
}, test.limit.quick);

test.run('for a new app server, activated and running, the row says turn on DEBUG with its manifest\'s label', 0.2, async function () {
  if (loaded !== true || !nodeUp()) return false;
  await until(function () { return call(N.base, 'spirit.app.search', { q: '' }).then(function (r) { return ((r.body && r.body.items) || []).some(function (i) { return i.key === NEW_ID; }); }); }, 30000);
  await call(N.base, 'spirit.app.active', { key: NEW_ID, active: true });
  if (!(await until(function () { return call(N.base, NEW_ID + '.pid').then(function (r) { return r.status === 200; }); }, 30000))) return false;
  await make(NEW_ID);
  return (await until(function () { return view(NEW_ID).then(function (v) { return !!v && /turn on DEBUG/i.test(v.text) && v.text.indexOf(NEW_LABEL) !== -1; }); }, 10000)) ? true : false;
}, test.limit.long, { why: 'it activates a new app server, waits for it to answer, then for the row' });

test.run('the page opens again', 0.2, async function () {
  if (!c || c.error) return false;
  return (await open()) ? true : false;
}, test.limit.quick);
test.run('the detail of Zz Debug is made', 0.2, async function () {
  if (!c || c.error) return false;
  detail = await c.evaluate('spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/search/app/detail/script.js"); }).then(function () { var b = document.createElement("div"); b.id = "zzDetail"; document.body.appendChild(b); window.__d = spirit.element.search.app.detail.create(b, { row: { key: ' + JSON.stringify(ID) + ', label: ' + JSON.stringify(LABEL) + ', icon: "🐛" }, panel: true }); return true; })');
  return detail === true ? true : false;
}, test.limit.slow, { why: 'it loads or waits on a Chrome page, which takes past a second on Windows' });
test.run('the detail loads changeAppIcon.js and changeAppLabel.js', 0.2, async function () {
  if (detail !== true) return false;
  return (await until(function () { return Promise.resolve(['changeAppIcon', 'changeAppLabel'].every(function (f) { return asked().some(function (u) { return u.indexOf('spirit/element/search/app/' + f + '/script.js') !== -1; }); })); }, 10000)) ? true : false;
}, test.limit.quick);
test.run('the DEBUG row comes right after the Deactivate row', 0.2, async function () {
  if (detail !== true) return false;
  return (await until(function () { return order().then(function (o) { const a = o.findIndex(function (t) { return /Deactivate/.test(t); }); return a !== -1 && /\bDEBUG/.test(o[a + 1] || ''); }); }, 10000)) ? true : false;
}, test.limit.quick);

test.run('every row of the detail carries its own 1em above it', 0.2, async function () {
  if (detail !== true) return false;
  gaps = await c.evaluate('(function () { var b = document.getElementById("zzDetail"); var rows = Array.prototype.slice.call(b.querySelectorAll(".shell-row-form")).filter(function (r) { return r.getBoundingClientRect().height > 0; }); var em = parseFloat(getComputedStyle(b).fontSize); var out = []; for (var i = 1; i < rows.length; i++) out.push(Math.round(rows[i].getBoundingClientRect().top - rows[i - 1].getBoundingClientRect().bottom)); return { em: Math.round(em), gaps: out, margins: rows.map(function (r) { return Math.round(parseFloat(getComputedStyle(r).marginTop)); }) }; }())');
  return !!gaps && gaps.margins.length > 1 && gaps.margins.every(function (m) { return m === gaps.em; }) ? true : false;
}, test.limit.quick);
test.run('the gap between two rows of the detail is that 1em, not more', 0.2, function () {
  if (!gaps) return false;
  return gaps.gaps.length > 0 && gaps.gaps.every(function (g) { return Math.abs(g - gaps.em) <= 1; }) ? true : false;
}, test.limit.quick);

test.run('no uncaught error was thrown on the page during the whole suite', 0.2, function () {
  if (!c || c.error) return false;
  const thrown = c.heard.filter(function (m) { return m.method === 'Runtime.exceptionThrown'; });
  return !thrown.length ? true : false;
}, test.limit.quick);
