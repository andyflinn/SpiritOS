'use strict';


const S = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = S.requireScript('spirit/testicle/testReport/script.js');
const { providedNode, until, sleep, providedPage, findChrome, labCall } = S.requireScript('spirit/testicle/headLessChrome/script.js');
const { planter } = S.requireScript('spirit/testicle/planter/script.js');

function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }

const MODULE = 'spirit.app.agent';
const ROWS = { model: 'zzModel', persona: 'zzPersona' };

async function call(base, verb, args) {
  return labCall(new URL(base).port, verb, args);
}
async function settled(read) {
  let last = null, still = 0;
  for (let t = 0; still < 6 && t < 100; t++) {
    const now = String(await read());
    still = now === last ? still + 1 : 0; last = now;
    await sleep(50);
  }
  return last;
}
async function liveJob(base) {
  const found = await call(base, 'spirit.job.search', { q: '' });
  const rows = await Promise.all(((found.body && found.body.items) || []).map(function (i) { return call(base, 'spirit.job.get', { key: i.key }); }));
  return rows.map(function (r) { return r.body && r.body.job; }).filter(function (j) { return !!j && j.kind === 'server' && j.module === MODULE && (j.status === 'running' || j.status === 'pending'); })[0] || null;
}
function answers(r) { return r.status === 200 && !!r.body && typeof r.body.debug === 'boolean'; }
function serverUp(base) { return until(function () { return call(base, MODULE + '.debug', {}).then(answers); }, 30000); }
function filesUnder(dir) {
  const out = [];
  (function walk(d) { (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []).forEach(function (e) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else out.push(p); }); }(dir));
  return out;
}

{
  let STOP = false;
  let WAS_ON = false;
  let c, N, P, ids, where, open, selector, shown, shows, press, pressInstaller, tool, pressed, db, M, Pe, openTile, MODEL_ROW, PERSONA_ROW, added, liveId, onPage, serverIcon, debugRow, panelRows, kept, page, closed, deact, sidecars, code, old, thrown;
  test.after(async function () {
    if (c && c.sock) { try { c.sock.close(); } catch (e) {  } }
    if (!N || !N.run) return;
    const left = ((ids && ids.persona) || []).length + ((ids && ids.model) || []).length;
    if (left) {
      await call(N.base, 'spirit.app.active', { key: MODULE, active: true });
      await serverUp(N.base);
      for (const k of ['persona', 'model']) for (const id of ids[k]) await call(N.base, MODULE + '.' + k + '.delete', { id: id });
    }
    await call(N.base, 'spirit.app.active', { key: MODULE, active: false });
    await until(function () { return call(N.base, MODULE + '.debug', {}).then(function (r) { return !answers(r); }); }, 15000);
    if (P) P.restore();
    if (WAS_ON) { await call(N.base, 'spirit.app.active', { key: MODULE, active: true }); await serverUp(N.base); }
  });
  test.run('the provided node is up, the agent switched off on it', 0.2, async function () {
    if (STOP) return false;
    c = null;
    ids = { model: [], persona: [] };
    N = await providedNode();
    if (!N.up || !N.run) return false;
    const STATE = 'spirit/state/app/agent/node.json';
    const at = path.join(N.run, ...STATE.split('/'));
    P = planter(N.run, test);
    WAS_ON = answers(await call(N.base, MODULE + '.debug', {}));
    if (fs.existsSync(at)) P.plant(STATE, fs.readFileSync(at)); else P.remove(STATE);
    await call(N.base, 'spirit.app.active', { key: MODULE, active: false });
    return (await until(function () { return call(N.base, MODULE + '.debug', {}).then(function (r) { return !answers(r); }); }, 15000)) ? true : false;
  }, test.limit.slow, { setup: true, why: 'it switches the agent off on the provided node and waits for its server to stop' });
  test.run('a Chrome page opens on the node and has its spirit', 0.2, async function () {
    if (STOP) return false;
    if (!N.up) { STOP = true; return false; }
    where = findChrome();
    if (!where) { STOP = true; return false; }
    c = await providedPage(where);
    if (c.error) { STOP = true; return false; }
    open = async function () {
      await c.evaluate('window.__gone = true');
      await c.send('Page.navigate', { url: N.base + '/' });
      const up = await until(function () { return c.evaluate('!window.__gone && document.readyState === "complete" && !!document.body && !!(window.spirit && window.spirit.readyPromise)'); }, 20000);
      if (up) await settled(function () { return c.evaluate('document.readyState + document.documentElement.outerHTML.length + document.scripts.length'); });
      return up;
    };
    return (await open()) ? true : false;
  }, test.limit.slow, { setup: true, why: 'it opens a page in Chrome and waits for spirit' });
  test.run('before the agent is activated, no server job of it runs', 0.2, async function () {
    if (STOP) return false;
    selector = function (face) {
      return c.evaluate('(function () { if (window.__sel) window.__sel.destroy(); var old = document.getElementById("zzBox"); if (old) old.remove(); var b = document.createElement("div"); b.id = "zzBox"; b.className = "fill"; b.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;background:#fff;z-index:9999"; document.body.appendChild(b); return Promise.resolve(spirit.requireScript("spirit/element/script.js")).then(function (E) { window.__sel = E.create(b, { face: ' + JSON.stringify(face) + ' }); return "made"; }); }())');
    };
    shown = function () { return c.evaluate('(document.getElementById("zzBox") || {}).innerText || ""').then(function (t) { return String(t).replace(/\s+/g, ' '); }); };
    shows = function (words) { return until(function () { return shown().then(function (t) { return t.indexOf(words) !== -1; }); }, 8000); };
    press = function (words) {
      return c.evaluate('(function () { var box = document.getElementById("zzBox"); var all = Array.prototype.slice.call(box.querySelectorAll("*")).filter(function (e) { return e.offsetParent !== null && String(e.innerText || "").trim().indexOf(' + JSON.stringify(words) + ') !== -1 && !Array.prototype.some.call(e.children, function (k) { return String(k.innerText || "").indexOf(' + JSON.stringify(words) + ') !== -1; }); }); if (!all.length) return false; all[0].click(); return true; }())');
    };
    pressInstaller = function () {
      return c.evaluate('(function () { var fs = Array.prototype.slice.call(document.querySelectorAll("#zzBox .shell-row-form")); for (var i = 0; i < fs.length; i++) { var w = fs[i].querySelector(".shell-row-form-span"); var t = w ? String(w.textContent || "").trim() : ""; if (/^(Activate|Deactivate) Agent\\b/.test(t)) { fs[i].querySelector("button").click(); return t.split(" ")[0]; } } return ""; }())');
    };
    tool = function (name) { return c.evaluate('(function () { var b = document.querySelector("#zzBox [data-tool=' + name + ']"); if (!b) return false; if (!b.hasAttribute("data-current")) b.click(); return true; }())'); };

    return (!(await liveJob(N.base))) ? true : false;
  }, test.limit.quick);
  test.run('before the agent is activated, its verbs are not answered', 0.2, async function () {
    if (STOP) return false;
    return (!answers(await call(N.base, MODULE + '.debug', {}))) ? true : false;
  }, test.limit.quick);
  test.run('the agent\'s row is in the appSelector\'s pane', 0.2, async function () {
    if (STOP) return false;
    await selector('pane');
    return (await shows('Agent')) ? true : false;
  }, test.limit.slow, { why: 'it draws the appSelector in Chrome and waits for the row' });
  test.run('the agent has no tile yet', 0.2, async function () {
    if (STOP) return false;
    await selector('tiles');
    return ((await settled(shown)).indexOf('Agent') === -1) ? true : false;
  }, test.limit.slow, { why: 'it waits for the tiles to stop changing' });
  test.run('the agent\'s row has an Activate button, and it is pressed', 0.2, async function () {
    if (STOP) return false;

    await selector('pane');
    await shows('Agent');
    pressed = await until(function () { return pressInstaller().then(function (t) { return t === 'Activate'; }); }, 10000);
    return (pressed) ? true : false;
  }, test.limit.quick);
  test.run('once Activate is pressed, the server answers its verbs', 0.2, async function () {
    if (STOP) return false;
    return (await serverUp(N.base)) ? true : false;
  }, test.limit.quick);
  test.run('its server runs as a live job under the agent app\'s id', 0.2, async function () {
    if (STOP) return false;
    if (!answers(await call(N.base, MODULE + '.debug', {}))) { STOP = true; return false; }
    return (!!(await liveJob(N.base))) ? true : false;
  }, test.limit.quick);
  test.run('its rows are kept in spirit/state/app/agent/data/', 0.2, async function () {
    if (STOP) return false;
    db = path.join(N.run, 'spirit', 'state', 'app', 'agent', 'data', 'agent.db');
    return (fs.existsSync(db)) ? true : false;
  }, test.limit.quick);
  test.run('the server takes a model and a persona', 0.2, async function () {
    if (STOP) return false;

    M = await call(N.base, MODULE + '.model.add', { icon: '🧬', label: ROWS.model });
    Pe = await call(N.base, MODULE + '.persona.add', { icon: '🧙', label: ROWS.persona, persona: 'zz', model: M.body && M.body.id });
    if (M.body && M.body.id) ids.model.push(M.body.id);
    if (Pe.body && Pe.body.id) ids.persona.push(Pe.body.id);
    return ([M, Pe].every(function (r) { return r.status === 200 && r.body && r.body.id; })) ? true : false;
  }, test.limit.quick);
  test.run('its tile opens the app', 0.2, async function () {
    if (STOP) return false;

    openTile = async function () {
      await selector('tiles');
      await shows('Agent');
      await press('Agent');
      return until(function () { return c.evaluate('!!document.querySelector("#zzBox [data-tool=persona]")'); }, 15000);
    };
    return (await openTile()) ? true : false;
  }, test.limit.quick);
async function rowShows(name) { const hit = await tool(name); return !!(hit && await shows(ROWS[name])); }
  test.run('the model table shows the model row the test planted', 0.2, async function () {
    if (STOP) return false;
    MODEL_ROW = await rowShows('model');
    return (MODEL_ROW) ? true : false;
  }, test.limit.quick);
  test.run('the persona table shows the persona row the test planted', 0.2, async function () {
    if (STOP) return false;
    PERSONA_ROW = await rowShows('persona');
    return (PERSONA_ROW) ? true : false;
  }, test.limit.quick);
  test.run('the server adds one more persona', 0.2, async function () {
    if (STOP) return false;

    added = await call(N.base, MODULE + '.persona.add', { icon: '🧪', label: 'zzLive', persona: 'zz' });
    liveId = added.body && added.body.id;
    if (liveId) ids.persona.push(liveId);
    return (!!liveId) ? true : false;
  }, test.limit.quick);
  test.run('it reaches the page\'s agent branch, its reads at spirit.app.agent.client, with no reload', 0.2, async function () {
    if (STOP) return false;
    onPage = function () { return c.evaluate('(function () { var r = spirit.app && spirit.app.agent && spirit.app.agent.client && typeof spirit.app.agent.client.row === \"function\" && spirit.app.agent.client.row("persona", ' + JSON.stringify(String(liveId)) + '); return r ? r.label : ""; }())'); };
    return (!!liveId && await until(function () { return onPage().then(function (l) { return l === 'zzLive'; }); }, 8000)) ? true : false;
  }, test.limit.quick);
  test.run('the server\'s tool shows ⚙', 0.2, async function () {
    if (STOP) return false;

    serverIcon = await c.evaluate('(function () { var b = document.querySelector("#zzBox [data-tool=server]"); return b ? String(b.textContent || "").trim() : null; }())');
    return (/⚙/.test(String(serverIcon)) && !/🐞/.test(String(serverIcon))) ? true : false;
  }, test.limit.quick);
  test.run('the server tool\'s panel shows serverDEBUG, saying turn on DEBUG Agent', 0.2, async function () {
    if (STOP) return false;
    await tool('server');
    debugRow = function () { return c.evaluate('(function () { var rows = Array.prototype.slice.call(document.querySelectorAll("#zzBox .shell-row-form")).filter(function (r) { return /\\bDEBUG/.test(String(r.innerText || "")) && r.getBoundingClientRect().height > 0; }); return rows.length ? String(rows[0].innerText || "").replace(/\\s+/g, " ").trim() : ""; }())'); };
    return (await until(function () { return debugRow().then(function (t) { return /turn on DEBUG/i.test(t) && /Agent/.test(t); }); }, 10000)) ? true : false;
  }, test.limit.quick);
  test.run('above the DEBUG row, the panel shows the agent\'s icon, then its label', 0.2, async function () {
    if (STOP) return false;
    panelRows = function () { return c.evaluate('(function () { var d = Array.prototype.filter.call(document.querySelectorAll("#zzBox .shell-row-form"), function (r) { return /\\bDEBUG/.test(String(r.innerText || "")) && r.getBoundingClientRect().height > 0; })[0]; if (!d) return []; var p = d.parentElement; while (p && p.querySelectorAll(".shell-row-form").length < 3) p = p.parentElement; if (!p) return []; return Array.prototype.filter.call(p.querySelectorAll(".shell-row-form"), function (r) { return r.getBoundingClientRect().height > 0; }).map(function (r) { return String(r.innerText || "").replace(/\\s+/g, " ").trim(); }); }())'); };
    return (await until(function () { return panelRows().then(function (rows) { var i = rows.findIndex(function (t) { return /^✏️? ?Icon/.test(t) || /Icon/.test(t); }), l = rows.findIndex(function (t) { return /Label/.test(t); }), d = rows.findIndex(function (t) { return /\bDEBUG/.test(t); }); return i !== -1 && l !== -1 && d !== -1 && i < l && l < d; }); }, 10000)) ? true : false;
  }, test.limit.quick);
  test.run('pressing the DEBUG row turns the agent\'s DEBUG on', 0.2, async function () {
    if (STOP) return false;
    await c.evaluate('(function () { var rows = Array.prototype.slice.call(document.querySelectorAll("#zzBox .shell-row-form")).filter(function (r) { return /\\bDEBUG/.test(String(r.innerText || "")); }); if (rows[0]) rows[0].querySelector("button").click(); return 1; }())');
    return (await until(function () { return call(N.base, MODULE + '.debug', {}).then(function (r) { return !!r.body && r.body.debug === true; }); }, 8000)) ? true : false;
  }, test.limit.quick);
  test.run('the node keeps the agent\'s DEBUG in spirit/state/app/agent/node.json', 0.2, async function () {
    if (STOP) return false;
    kept = path.join(N.run, 'spirit', 'state', 'app', 'agent', 'node.json');
    return (await until(function () { return Promise.resolve((readJson(kept) || {}).debug === true); }, 8000)) ? true : false;
  }, test.limit.quick);
  test.run('no config.json of the agent\'s own is written', 0.2, async function () {
    if (STOP) return false;
    return (!fs.existsSync(path.join(N.run, 'spirit', 'state', 'app', 'agent', 'data', 'config.json'))) ? true : false;
  }, test.limit.quick);
  test.run('the panel then says turn off DEBUG', 0.2, async function () {
    if (STOP) return false;
    return (await until(function () { return debugRow().then(function (t) { return /turn off DEBUG/i.test(t); }); }, 8000)) ? true : false;
  }, test.limit.quick);
  test.run('the tick box is not on the page', 0.2, async function () {
    if (STOP) return false;

    page = await c.evaluate('document.getElementById("zzBox").innerText').then(String);
    return (!/DEBUG state in the title bar/.test(page)) ? true : false;
  }, test.limit.quick);
  test.run('the app\'s close button puts the app out of view', 0.2, async function () {
    if (STOP) return false;

    closed = await c.evaluate('(function () { var b = document.querySelector("#zzBox .app-container-close"); if (!b) return false; b.click(); return true; }())');
    return (closed && await until(function () { return c.evaluate('Array.prototype.every.call(document.querySelectorAll("#zzBox [data-tool=persona]"), function (e) { return !e.getClientRects().length; })'); }, 8000)) ? true : false;
  }, test.limit.long, { why: 'it presses close and waits for the app to hide' });
  test.run('the closed app opens again from its tile', 0.2, async function () {
    if (STOP) return false;
    return (await openTile()) ? true : false;
  }, test.limit.quick);
  test.run('the agent\'s row has a Deactivate button, and it is pressed', 0.2, async function () {
    if (STOP) return false;

    await selector('pane');
    await shows('Agent');
    deact = await until(function () { return pressInstaller().then(function (t) { return t === 'Deactivate'; }); }, 10000);
    return (deact) ? true : false;
  }, test.limit.quick);
  test.run('once Deactivate is pressed, the server stops', 0.2, async function () {
    if (STOP) return false;
    return (await until(function () { return liveJob(N.base).then(function (j) { return !j; }); }, 15000)) ? true : false;
  }, test.limit.quick);
  test.run('once the agent is deactivated, its verbs are not answered', 0.2, async function () {
    if (STOP) return false;
    return (!answers(await call(N.base, MODULE + '.debug', {}))) ? true : false;
  }, test.limit.quick);
  test.run('the deactivated agent\'s row stays in the pane', 0.2, async function () {
    if (STOP) return false;
    return (await shows('Agent')) ? true : false;
  }, test.limit.quick);
  test.run('the deactivated agent\'s tile goes', 0.2, async function () {
    if (STOP) return false;
    await selector('tiles');
    return ((await settled(shown)).indexOf('Agent') === -1) ? true : false;
  }, test.limit.slow, { why: 'it waits for the tiles to stop changing' });
  test.run('a restarted node starts the active agent\'s server', 0.2, async function () {
    if (STOP) return false;

    await call(N.base, 'spirit.app.active', { key: MODULE, active: true });
    await serverUp(N.base);
    return (await N.restart() && await serverUp(N.base)) ? true : false;
  }, test.limit.slow, { why: 'it restarts the provided node' });
  test.run('after the restart, the agent\'s tile opens the app', 0.2, async function () {
    if (STOP) return false;
    await open();
    return (await openTile()) ? true : false;
  }, test.limit.slow, { why: 'it reloads the page and opens the tile' });
  test.run('the persona row made before the restart is there', 0.2, async function () {
    if (STOP) return false;
    await tool('persona');
    return (await shows(ROWS.persona)) ? true : false;
  }, test.limit.slow, { why: 'it opens the persona tool in Chrome and waits for the row' });
  test.run('after all that, no sidecar of the agent stands anywhere', 0.2, async function () {
    if (STOP) return false;

    sidecars = filesUnder(path.join(N.run, 'spirit', 'state')).concat(filesUnder(path.join(N.run, 'spirit', 'app', 'agent')))
      .filter(function (f) { return /agent[^/\\]*\.sidecar\.json$/.test(f) });
    return (!sidecars.length) ? true : false;
  }, test.limit.quick);
  test.run('no code or test of the agent names a sidecar', 0.2, async function () {
    if (STOP) return false;
    code = filesUnder(path.join(RUN, 'spirit', 'app', 'agent')).filter(function (f) { return /\.js$/.test(f); })
      .filter(function (f) { return /sidecar/i.test(fs.readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '')); }).map(function (f) { return path.relative(RUN, f); })
      .filter(function (f) { return f !== path.relative(RUN, __filename); });
    return (!code.length) ? true : false;
  }, test.limit.quick);
  test.run('no code of the agent names its old folders', 0.2, async function () {
    if (STOP) return false;

    old = filesUnder(path.join(RUN, 'spirit', 'app', 'agent')).filter(function (f) { return /\.(js|html)$/.test(f) && f.split(path.sep).indexOf('test') === -1; })
      .filter(function (f) { return /process\/js\/agent|shell\/agent/.test(fs.readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '')); }).map(function (f) { return path.relative(RUN, f); })
      .filter(function (f) { return f !== path.relative(RUN, __filename); });
    return (!old.length) ? true : false;
  }, test.limit.quick);
  test.run('no uncaught error was thrown on the page during the whole suite', 0.2, async function () {
    if (STOP) return false;

    thrown = c.heard.filter(function (m) { return m.method === 'Runtime.exceptionThrown'; });
    return (!thrown.length) ? true : false;
  }, test.limit.quick);
}
