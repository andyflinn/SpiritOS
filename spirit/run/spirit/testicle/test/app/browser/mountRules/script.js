'use strict';
function underTest(p) { return require('../../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const S = require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const H = S.requireScript('spirit/testicle/headLessChrome/script.js');
const { until, findChrome, scratchNode, chromePage } = H;
let test = null;
const appOf = function (rel) { return (/^spirit\/app\/([^/]+)\/.+\.js$/.exec(rel) || [])[1] || ''; };
const FILES = S.requireScript('spirit/fs/fileSystem/script.js');
const inReach = function (rel) { return !!appOf(rel) && !underTest(rel) && fs.existsSync(path.join(RUN, rel)) && FILES.fileServable(rel); };
let TARGETS = [];
const OWED_AT = { 'script.js': 'verbs', 'client/script.js': 'client' };
const owed = function (app) { return Object.keys(OWED_AT).filter(function (n) { return fs.existsSync(path.join(RUN, 'spirit', 'app', app, ...n.split('/'))); }); };
const idOf = function (app) { return S.dottedPath('spirit/app/' + app); };
const hasServer = function (app) { const d = path.join(RUN, 'spirit', 'app', app); return fs.existsSync(path.join(d, 'manifest.json')) && fs.existsSync(path.join(d, 'server', 'script.js')); };

const PAGE = S.requireScript('spirit/testicle/test/browser/pageRules/script.js');
const W = {};
function fresh() { Object.keys(W).forEach(function (k) { delete W[k]; }); Object.assign(W, { node: null, page: null, fail: false, reports: {}, judged: {} }); }
fresh();
function cleanup() {
  test.after(async function () {
    try { if (W.page && W.page.sock) W.page.sock.close(); } catch (e) {  }
    try { if (W.page && W.page.kid) W.page.kid.kill(); } catch (e) {  }
    try { if (W.chrome && W.chrome.close) W.chrome.close(); } catch (e) {  }
    if (W.node && W.node.release) await W.node.release();
  });
}

const HANG_MS = 1000;
const LOAD_LIMIT_MS = 20000;
const SETTLE_LIMIT_MS = 2000;
function answers(page) {
  return Promise.race([Promise.resolve(page.evaluate('1')).then(function () { return true; }, function () { return true; }),
    new Promise(function (r) { setTimeout(function () { r(false); }, HANG_MS); })]);
}

async function heldOn(page, app) {
  const keys = JSON.stringify(owed(app).map(function (n) { return ['app', app, OWED_AT[n]]; }));
  let held = [];
  await until(async function () {
    const h = await page.evaluate('(function () { var r = window.spirit || {}; return ' + keys + '.filter(function (k) { return k.reduce(function (o, x) { return o == null ? undefined : o[x]; }, r) !== undefined; }).map(function (k) { return k[2]; }); }())');
    held = (Array.isArray(h) ? h : []).map(function (at) { return Object.keys(OWED_AT).filter(function (n) { return OWED_AT[n] === at; })[0]; });
    return held.length === owed(app).length;
  }, SETTLE_LIMIT_MS);
  return { held: held, owed: owed(app) };
}
async function sharedLoad(rel, tools) {
  const P = await PAGE.opened(rel, tools);
  if (P.fail || !P.page || P.debugStatus !== 200) { W.reports[rel] = { fail: true }; return P; }
  if (P.noElement) { W.reports[rel] = { none: true }; return P; }
  if (P.stage !== 'mounted') { W.reports[rel] = { fail: true }; return P; }
  W.reports[rel] = await heldOn(P.page, appOf(rel));
  return P;
}
async function world(tools) {
  if (!TARGETS.length) { W.fail = true; return; }
  const chrome = findChrome();
  if (!chrome) { W.fail = true; return; }
  const one = tools && typeof tools.shared === 'function' && TARGETS.length === 1 ? TARGETS[0] : '';
  if (one) {
    const P = await sharedLoad(one, tools);
    if (P.fail || !P.page) { W.fail = true; sayWorld(); W.worldSaid = true; judge(one); return; }
    if (!judgedApps().length) { sayWorld(); W.worldSaid = true; judge(one); return; }
  }
  const apps = Array.from(new Set(TARGETS.map(appOf))).filter(hasServer);
  const chromeStarted = process.env.SPIRIT_CHROME_PORT ? Promise.resolve(null) : H.sharedChrome(chrome);
  W.node = await scratchNode({ servers: apps.map(function (n) { return S.dottedPath('spirit/app/' + n); }) });
  W.chrome = await chromeStarted;
  if (!W.node.up || !W.node.debug) { W.fail = true; return; }
  const silent = [];
  W.answered = {};
  for (const a of apps) {
    const ok = await until(function () {
      return fetch(W.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: 'spirit.verb', args: { branch: idOf(a), which: '' } }) })
        .then(function (r) { return r.json(); }).then(function (b) { return !!b && Array.isArray(b.verbs) && b.verbs.length > 0; }, function () { return false; });
    }, 30000);
    W.answered[a] = !!ok;
    if (!ok) silent.push(a);
  }
  if (silent.length) { W.fail = true; return; }
  if (W.chrome) {
    if (W.chrome.error) { W.fail = true; return; }
    process.env.SPIRIT_CHROME_PORT = String(W.chrome.port);
  }
  sayWorld();
  W.worldSaid = true;
  const closePage = function () { try { if (W.page && W.page.sock) W.page.sock.close(); } catch (e) {  } try { if (W.page && W.page.kid) W.page.kid.kill(); } catch (e) {  } try { if (W.page && W.page.profile) fs.rmSync(W.page.profile, { recursive: true, force: true }); } catch (e) {  } W.page = null; };
  if (one) judge(one);
  for (const rel of one ? [] : TARGETS) {
    closePage();
    W.page = await chromePage(chrome);
    if (W.page.error) { W.reports[rel] = { fail: true }; continue; }
    const app = appOf(rel);
    W.page.send('Page.navigate', { url: W.node.base + '/spirit/app/testicle/pages/mount.html?module=' + rel.replace(/\.js$/, '') });
    let report = null;
    let hung = false;
    await until(async function () {
      if (!(await answers(W.page))) { hung = true; return true; }
      const x = await W.page.evaluate('JSON.stringify(document.getElementById("mount-box").report ? { state: document.getElementById("mount-box").report.state, error: String(document.getElementById("mount-box").report.error || "") } : null)');
      try { report = x ? JSON.parse(x) : null; } catch (e) { report = null; }
      return !!report && report.state !== 'loading';
    }, LOAD_LIMIT_MS);
    if (hung) { W.reports[rel] = { fail: true }; judge(rel); continue; }
    if (!report || report.state === 'loading') { W.reports[rel] = { fail: true }; judge(rel); continue; }
    if (report.state === 'failed') {
      W.reports[rel] = /(?:places|hands back) no element with a create/.test(report.error) ? { none: true } : { fail: true };
      judge(rel);
      continue;
    }
    W.reports[rel] = await heldOn(W.page, app);
    judge(rel);
  }
  closePage();
  try { await appsPhase(chrome); } catch (e) { W.appsFail = true; }
  closePage();
}

const APP_DIR = path.join(RUN, 'spirit', 'app');
function manifestOf(app) { try { return JSON.parse(fs.readFileSync(path.join(APP_DIR, app, app + '.json'), 'utf8')); } catch (e) { return null; } }
function scriptOf(app) {
  const own = 'spirit/app/' + app + '/' + app + '.js';
  const el = 'spirit/app/' + app + '/element.js';
  return TARGETS.indexOf(own) !== -1 ? own : TARGETS.indexOf(el) !== -1 ? el : '';
}
const judgedApps = function () { return Array.from(new Set(TARGETS.map(appOf))).filter(function (a) { return a !== 'app' && !!manifestOf(a) && !!scriptOf(a); }); };
function declared(app) {
  const m = manifestOf(app) || {};
  return { label: String((m.identity && m.identity.label) || app), icon: String((m.identity && m.identity.icon) || ''), shell: !!(m.shell && m.shell.mount === true), run: !!(m.node && m.node.run === true), mount: hasServer(app) };
}
async function appsPhase(chrome) {
  const apps = judgedApps();
  W.apps = {};
  if (!apps.length) return;
  W.page = await chromePage(chrome);
  if (W.page.error) { W.appsFail = true; return; }
  const P = W.page;
  P.send('Page.navigate', { url: W.node.base + '/' });
  if (!(await until(function () { return P.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, LOAD_LIMIT_MS))) { W.appsFail = true; return; }
  const parts = await P.evaluate('window.spirit.readyPromise.then(function () { return Promise.all(["spirit/app/app/element.js", "spirit/element/search/app/script.js", "spirit/element/search/app/detail/script.js"].map(function (p) { return spirit.requireScript(p); })); }).then(function () { return "loaded"; }, function () { return "no"; })');
  if (parts !== 'loaded') { W.appsFail = true; return; }
  const want = apps.map(function (a) { return Object.assign({ key: a }, declared(a)); });
  const labels = JSON.stringify(want.map(function (a) { return a.label; }));
  const off = want.filter(function (a) { return !a.shell && !a.run; }).map(function (a) { return idOf(a.key); });
  const activeRows = function () { return P.evaluate('(function () { var r = (spirit.client && spirit.client.app && spirit.client.app.data) ? spirit.client.app.data.rows() : {}; return JSON.stringify(' + JSON.stringify(off) + '.filter(function (k) { return r[k] && r[k].active === true; })); }())').then(function (x) { try { return JSON.parse(x); } catch (e) { return []; } }); };
  await P.evaluate('(function () { var a = spirit.app && spirit.app.api && spirit.app.api.activeApp; if (!a) return false; ' + JSON.stringify(off) + '.forEach(function (k) { try { a({ key: k, active: true }); } catch (e) { /* its disc below */ } }); return true; }())');
  await until(function () { return activeRows().then(function (on) { return on.length === off.length; }); }, 10000);
  const onNow = await activeRows();
  off.filter(function (k) { return onNow.indexOf(k) === -1; }).forEach(function (k) { const d = path.join(W.node.run, ...S.statePath(S.slashedPath(k)).split('/')); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'node.json'), JSON.stringify({ active: true })); });
  if (onNow.length !== off.length) await until(function () { return activeRows().then(function (on) { return on.length === off.length; }); }, 10000);
  W.activeOff = await activeRows();
  const drawnIn = function (expr) { return P.evaluate('(function () { var root = ' + expr + '; if (!root) return "[]"; var want = ' + labels + '; var out = []; root.querySelectorAll("*").forEach(function (e) { if (e.children.length || !e.getClientRects().length) return; var t = String(e.innerText || e.textContent || "").trim(); if (want.indexOf(t) !== -1 && out.indexOf(t) === -1) out.push(t); }); return JSON.stringify(out); }())').then(function (x) { try { return JSON.parse(x); } catch (e) { return null; } }); };
  const box = function (id) { return P.evaluate('(function () { var c = document.createElement("div"); c.id = ' + JSON.stringify(id) + '; c.style.cssText = "position:fixed;left:0;top:0;width:1200px;height:800px;display:flex;flex-direction:column"; document.body.appendChild(c); return true; }())'); };
  const gone = function (id, handle) { return P.evaluate('(function () { try { if (window[' + JSON.stringify(handle) + ']) window[' + JSON.stringify(handle) + '].destroy(); } catch (e) { /* gone */ } var c = document.getElementById(' + JSON.stringify(id) + '); if (c) c.remove(); return true; }())'); };
  const settled = async function (expr) { let last = ''; let same = 0; await until(async function () { const d = JSON.stringify(await drawnIn(expr)); same = d === last ? same + 1 : 0; last = d; return same >= 3; }, SETTLE_LIMIT_MS * 3); return drawnIn(expr); };
  await box('zz-tiles');
  await P.evaluate('(function () { window.zzTiles = spirit.app.app.element.create(document.getElementById("zz-tiles")); var c = document.getElementById("zz-tiles"); if (window.zzTiles && window.zzTiles.parentNode !== c && window.zzTiles.nodeType) c.appendChild(window.zzTiles); return true; }())');
  W.tiles = await settled('document.getElementById("zz-tiles")');
  await gone('zz-tiles', 'zzTiles');
  await box('zz-pane');
  await P.evaluate('(function () { window.zzPane = spirit.element.search.app.create(document.getElementById("zz-pane"), { face: "pane" }); return true; }())');
  W.pane = await settled('document.getElementById("zz-pane")');
  await gone('zz-pane', 'zzPane');
  await box('zz-drop');
  await P.evaluate('(function () { window.zzDrop = spirit.element.search.app.create(document.getElementById("zz-drop"), { face: "dropdown" }); return true; }())');
  await until(function () { return P.evaluate('(function () { var d = window.zzDrop, f = (d && d.list && d.list.field) || document.querySelector("#zz-drop input, #zz-drop [tabindex], #zz-drop button"); if (f) f.click(); return !!f; }())'); }, SETTLE_LIMIT_MS);
  W.drop = await settled('document.body');
  await gone('zz-drop', 'zzDrop');
  W.detail = {};
  for (const a of want.filter(function (x) { return x.run; })) {
    await box('zz-detail');
    await P.evaluate('(function () { window.zzDetail = spirit.element.search.app.detail.create(document.getElementById("zz-detail"), { row: ' + JSON.stringify({ key: idOf(a.key), label: a.label, icon: a.icon }) + ', panel: true }); return true; }())');
    const RUN_BTN = 'Array.prototype.filter.call(document.querySelectorAll("#zz-detail button"), function (b) { return /\\bRun\\b/.test(String(b.textContent || "")); })[0]';
    const hasRun = !!(await until(function () { return P.evaluate('!!(' + RUN_BTN + ')'); }, SETTLE_LIMIT_MS * 3));
    const activates = await P.evaluate('Array.prototype.filter.call(document.querySelectorAll("#zz-detail *"), function (e) { return !e.children.length && /^\\s*(de)?activate\\b/i.test(String(e.textContent || "")) && e.offsetParent !== null; }).length');
    W.detail[a.key] = { run: hasRun, activates: Number(activates) || 0 };
    await gone('zz-detail', 'zzDetail');
  }
  want.forEach(function (a) { W.apps[a.key] = a; judgeApp(a); });
}
function judgeApp(a) {
  const shown = function (list) { return Array.isArray(list) && list.indexOf(a.label) !== -1; };
  const ok = function () { return !W.fail && !W.appsFail; };
  const el = 'spirit/app/' + a.key + '/element.js';
  if (a.shell && TARGETS.indexOf(el) !== -1) test.forScript(el, function () {
    test.run('its app\'s manifest says shell.mount true: it mounts alone on a bare page', 0.4, function () {
      const r = W.reports[el];
      return (!W.fail && !!r && !r.fail && !r.none) || false;
    }, test.limit.quick);
  });
  test.forScript(scriptOf(a.key), function () {
    if (a.mount) {
      test.run('its manifest says node.mount true: its server starts on the node and answers its interface', 0.4, function () {
        return (!!W.answered && W.answered[a.key] === true) || false;
      }, test.limit.quick);
      test.run('its manifest says node.mount true: its folder in spirit/state/ holds only node.json, cache/, data/ and on Linux door.sock', 0.4, function () {
        const dir = W.node && W.node.run ? path.join(W.node.run, ...S.statePath('spirit/app/' + a.key).split('/')) : '';
        if (!dir || !fs.existsSync(dir)) return false;
        const may = ['node.json', 'cache', 'data'].concat(process.platform === 'win32' ? [] : ['door.sock']);
        return fs.readdirSync(dir).every(function (e) { return may.indexOf(e) !== -1; }) || false;
      }, test.limit.quick);
    }
    if (!a.shell) {
      test.run('its manifest says no shell.mount true: the app selector, mounted with no options, shows no tile of it, though it is made active', 0.4, function () {
        if (!ok() || !Array.isArray(W.tiles)) return false;
        if (!a.run && (W.activeOff || []).indexOf(idOf(a.key)) === -1) return false;
        return !shown(W.tiles) || false;
      }, test.limit.quick);
    }
    if (a.shell && !fs.existsSync(path.join(RUN, el))) {
      test.run('its manifest says shell.mount true: its element.js is there', 0.4, function () { return false; }, test.limit.quick);
    }
    if (a.run) {
      test.run('its manifest says node.run: the app search as a pane lists it', 0.4, function () { return (ok() && shown(W.pane)) || false; }, test.limit.quick);
      test.run('its manifest says node.run: the app search as a dropdown does not list it', 0.4, function () { return (ok() && Array.isArray(W.drop) && !shown(W.drop)) || false; }, test.limit.quick);
      test.run('its manifest says node.run: its detail shows a Run button', 0.4, function () { return (ok() && !!W.detail[a.key] && W.detail[a.key].run) || false; }, test.limit.quick);
      test.run('its manifest says node.run: its detail shows no Activate', 0.4, function () { return (ok() && !!W.detail[a.key] && W.detail[a.key].run && W.detail[a.key].activates === 0) || false; }, test.limit.quick);
    }
  });
}

function sayWorld() {
  test.run('there are scripts under spirit/app/ to judge, a scratch node with their apps\' servers on, and a Chrome page', 0.2, function () { return !W.fail || false; }, test.limit.quick);
}
function judge(rel) {
  W.judged[rel] = true;
  const r = W.reports[rel];
  if (r && r.none) return;
  if (r && r.owed && !r.owed.length) return;
  test.forScript(rel, function () {
    test.run('mounted alone with its app\'s server on, it loaded its own app\'s script.js and client/script.js', 0.8, function () {
      if (W.fail) return false;
      if (!r) return false;
      if (r.fail) return false;
      const missing = r.owed.filter(function (n) { return r.held.indexOf(n) === -1; });
      return !missing.length || false;
    }, test.limit.quick);
  });
}
function appliesTo(scriptPath) {
  const p = String(scriptPath || '').replace(/\\/g, '/').replace(/^\.\//, '').replace(/^spirit\/run\//, '');
  return !p || p.indexOf('spirit/app/') === 0;
}
function start(R, tools) {
  TARGETS = (R.given.length ? R.given : tools.files().all.filter(function (f) { return f.indexOf('spirit/app/') === 0; })).filter(inReach);
  return world(R.shared ? tools : null).then(null, function () { W.fail = true; }).then(function () {
    if (!W.worldSaid) sayWorld();
    TARGETS.forEach(function (rel) { if (!W.judged[rel] && W.fail) judge(rel); });
    if (!W.apps) { W.appsFail = true; judgedApps().forEach(function (k) { judgeApp(Object.assign({ key: k }, declared(k))); }); }
    cleanup();
    test.release();
  });
}
function checks(scriptPath, tools) {
  if (scriptPath && typeof tools.shared === 'function') {
    fresh();
    test = tools.test;
    test.hold();
    return start({ given: [String(scriptPath)], shared: true }, tools);
  }
  const R = tools.appWorld || (tools.appWorld = { given: [], started: false });
  if (scriptPath) R.given.push(String(scriptPath));
  if (R.started) return;
  R.started = true;
  test = tools.test;
  test.hold();
  setImmediate(function () { start(R, tools); });
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'browser', own: true, forbids: FORBIDS_NAMES, checks: checks };
