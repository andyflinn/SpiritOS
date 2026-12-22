'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
function underTest(p) { return spirit.requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }

const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
let RUN = spirit.runRoot;
let REPO = path.join(RUN, '..', '..');
let test = null;
function rootOf(tools) { RUN = (tools && typeof tools.run === 'string' && tools.run) || spirit.runRoot; REPO = path.join(RUN, '..', '..'); }

function appliesTo(scriptPath) {
  return !!scriptPath;
}
let full = '';
let rel = '';
let ADDRESS = '';
function useScript(a) {
  full = '';
  for (const p of [path.join(RUN, a), path.resolve(a), path.join(REPO, a)]) { if (a && fs.existsSync(p) && fs.statSync(p).isFile()) { full = p; break; } }
  rel = full ? path.relative(RUN, full).split(path.sep).join('/') : a;
  ADDRESS = '/spirit/app/testicle/pages/mount.html?module=' + rel.replace(/\.js$/, '');
}
function pageScript(file) {
  const f = String(file || '');
  return /^spirit\/.+\.js$/.test(f) && !underTest(f) && SERVABLE.fileServable(f);
}
const SERVABLE = SPIRIT.requireScript('spirit/fs/fileSystem/script.js');
const SERVERS = { servers: ['spirit.app.agent'] };
const OWN_PROOF = {
  'spirit/element/joinList/script.js': { test: 'spirit/element/joinList/test/script.js', check: 'a new join on the spirit job, taken into the client of the job branch, redraws the steps' },
  'spirit/app/join/element/script.js': { test: 'spirit/element/joinList/test/script.js', check: 'a new join on the spirit job, taken into the client of the job branch, redraws the steps' },
};
const MOST_BYTES = (function () {
  const out = [];
  (function walk(d) {
    let es = []; try { es = fs.readdirSync(path.join(RUN, d), { withFileTypes: true }); } catch (e) { es = []; }
    es.forEach(function (e) {
      const rel = d + '/' + e.name;
      if (e.isDirectory() && e.name !== 'test') walk(rel);
      else if (e.name === 'script.js') { let T = null; try { T = SPIRIT.requireScript(rel); } catch (x) { T = null; } if (T && typeof T.MAX_BYTES === 'number') out.push(T.MAX_BYTES); }
    });
  })('spirit/type');
  return out.length ? Math.max.apply(null, out) : 0;
})();
const { until, findChrome, providedPage, labCall } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { quietOf, loadMount, staged } = SPIRIT.requireScript('spirit/testicle/pageMount/script.js');
function placeKeys(rel) { const k = rel.replace(/\.js$/, '').split('/'); if (k.length > 1 && k[k.length - 1] === 'script') k.pop(); return k.slice(1); }
function listed(bad) { return !bad.length; }

const PAGE_MS = 15000;
function closeOf(P) {
  return async function () {
    const page = P.page;
    if (page && page.sock) try { page.sock.close(); } catch (e) {  }
    if (page && page.kid) try { page.kid.kill(); } catch (e) {  }
    if (page && page.profile) { if (page.kid && page.kid.exitCode === null && page.kid.signalCode === null && page.kid.once) await new Promise(function (r) { page.kid.once('exit', r); }); try { fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) {  } }
  };
}
function opened(one, tools) {
  rootOf(tools);
  const make = function () { return bounded(open(one, tools)).then(function (P) { if (!P.close) P.close = closeOf(P); return P; }); };
  return tools && typeof tools.shared === 'function' ? tools.shared('page:' + one, make) : make();
}
async function session(tools, batched) {
  const P = await opened(rel, tools);
  const R = reporter(P, batched);
  R.tell('mount', true);
  if (P.stage === 'mounted') await bounded(probes(P, R.tell));
  return R;
}
async function open(rel, tools) {
  const P = { stage: 'chrome', fail: false };
  const chrome = findChrome();
  if (!chrome) { P.fail = true; return P; }
  const own = (/^spirit\/app\/([^/]+)\//.exec(rel) || [])[1];
  const ownServer = !!own && fs.existsSync(path.join(RUN, 'spirit', 'app', own, 'manifest.json')) && fs.existsSync(path.join(RUN, 'spirit', 'app', own, 'server', 'script.js'));
  const ownId = own ? SPIRIT.dottedPath('spirit/app/' + own) : '';
  const needed = [];
  try {
    const src = fs.readFileSync(path.join(RUN, rel), 'utf8');
    const seen = /spirit\/app\/[A-Za-z0-9_-]+(?=\/script\.js)/g;
    let m;
    while ((m = seen.exec(src))) {
      const id = SPIRIT.dottedPath(m[0]);
      const parts = SPIRIT.appParts(m[0]);
      if (id !== ownId && needed.indexOf(id) === -1 && fs.existsSync(path.join(RUN, ...m[0].split('/'), 'manifest.json')) && fs.existsSync(path.join(RUN, ...parts.server.split('/')))) needed.push(id);
    }
  } catch (e) {  }
  const given = tools && tools.node && tools.node.node;
  if (!given || !given.base) { P.fail = true; return P; }
  const node = P.node = { base: given.base, port: Number(new URL(given.base).port), run: given.run || (given.root ? path.join(given.root, 'spirit', 'run') : ''), root: given.root, shared: true, up: true, debug: true };
  for (const id of SERVERS.servers.concat(ownServer && SERVERS.servers.indexOf(ownId) === -1 ? [ownId] : []).concat(needed.filter(function (x) { return SERVERS.servers.indexOf(x) === -1; }))) {
    await labCall(node.port, 'spirit.app.active', { key: id, active: true });
  }
  if (ownServer) {
    const served = await until(function () {
      return labCall(node.port, 'spirit.verb', { branch: ownId, which: '' }).then(function (r) { const b = r.body; return !!b && Array.isArray(b.verbs) && b.verbs.length > 0; });
    }, 30000);
    if (!served) { P.fail = true; return P; }
  }
  const page = P.page = await providedPage();
  OPENED.push(page);
  drawing = P;
  if (page.error) { P.fail = true; return P; }
  await loadMount(P, page, node, rel, tools.test.limit.quick);
  if (P.hung) { try { page.kid.kill(); } catch (e) {  } P.fail = true; return P; }
  return staged(P);
}
async function probes(P, tell) {
  const page = P.page;
  const quiet = quietOf(page);

  P.unbounded = JSON.parse(await page.evaluate('JSON.stringify(Array.prototype.map.call(document.getElementById("mount-box").report.box.children, function (el) { var cs = getComputedStyle(el); return { x: cs.overflowX, y: cs.overflowY }; }).filter(function (b) { return b.x === "visible" || b.y === "visible"; }))'));
  P.boxCount = await page.evaluate('document.getElementById("mount-box").report.box.children.length');
  const INPUTS = 'Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("textarea, input"), function (el) { return el.tagName === "TEXTAREA" || /^(|text|email|search|url|tel|password|number)$/.test(el.type || ""); })';
  P.inputCount = await page.evaluate(INPUTS + '.length');
  P.noMax = JSON.parse(await page.evaluate('JSON.stringify(' + INPUTS + '.filter(function (el) { return !(el.maxLength > 0); }).map(function () { return true; }))'));
  const PRESSABLE = 'Array.prototype.concat.call([], ' + INPUTS + ', Array.prototype.slice.call(document.getElementById("mount-box").report.box.querySelectorAll("button")))';
  P.pressableCount = await page.evaluate(PRESSABLE + '.length');
  P.deaf = [];
  for (let i = 0; i < P.pressableCount; i++) {
    const way = await page.send('Runtime.evaluate', { expression: '(function () { var box = document.getElementById("mount-box").report.box; var el = ' + PRESSABLE + '[' + i + ']; var a = []; for (var n = el; n && n !== box; n = n.parentElement) a.push(n); return a; }())' });
    const arr = way.result && way.result.result && way.result.result.objectId;
    if (!arr) { P.deaf.push(true); continue; }
    const props = await page.send('Runtime.getProperties', { objectId: arr, ownProperties: true });
    const nodes = ((props.result && props.result.result) || []).filter(function (p) { return /^\d+$/.test(p.name) && p.value && p.value.objectId; });
    let heard = false;
    for (const n of nodes) {
      const l = await page.send('DOMDebugger.getEventListeners', { objectId: n.value.objectId });
      if (l.result && (l.result.listeners || []).length) { heard = true; break; }
    }
    if (!heard) P.deaf.push(true);
  }
  const SPACING = '/(^|;)\\s*(margin|padding|gap|row-gap|column-gap)(-[a-z-]+)?\\s*:/i';
  P.spacedNodes = JSON.parse(await page.evaluate('JSON.stringify(Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("*"), function (el) { return !el.closest(".CodeMirror-sizer") && ' + SPACING + '.test(el.getAttribute("style") || ""); }).map(function () { return true; }))'));
  P.spacedRules = JSON.parse(await page.evaluate('JSON.stringify([].concat.apply([], Array.prototype.filter.call(document.styleSheets, function (s) { var o = s.ownerNode; return o && o.tagName === "STYLE" && !/^\\s*html, body \\{ height: 100%; margin: 0; \\}/.test(o.textContent); }).map(function (s) { var out = []; try { Array.prototype.forEach.call(s.cssRules, function (r) { if (r.style && !/(^|[\s,>+~])\.(CodeMirror|cm-)/.test(r.selectorText || "") && ' + SPACING + '.test(r.style.cssText)) out.push(true); }); } catch (e) { out.push(true); } return out; })))'));
  tell('layout', true);

  const PROBE = '(function () { var box = document.getElementById("mount-box").report.box; var out = [];' +
    ' function seen(el) { var r = el.getBoundingClientRect(); var v = { top: r.top, left: r.left, bottom: r.bottom, right: r.right };' +
    '  for (var n = el.parentElement; n; n = n.parentElement) { var cs = getComputedStyle(n); if (cs.overflowX === "visible" && cs.overflowY === "visible") { if (n === box) break; continue; } var c = n.getBoundingClientRect();' +
    '   if (cs.overflowX !== "visible") { v.left = Math.max(v.left, c.left); v.right = Math.min(v.right, c.right); } if (cs.overflowY !== "visible") { v.top = Math.max(v.top, c.top); v.bottom = Math.min(v.bottom, c.bottom); } if (n === box) break; }' +
    '  v.height = Math.max(0, v.bottom - v.top); v.width = Math.max(0, v.right - v.left); return v; }' +
    ' function grows(el, prop, kid) { var before = seen(el)[prop]; el.appendChild(kid); var after = seen(el); var bx = box.getBoundingClientRect();' +
    '  var r = { kept: Math.abs(after[prop] - before) <= 1, inside: after.bottom <= bx.bottom + 1 && after.right <= bx.right + 1, spilt: box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1 }; el.removeChild(kid); return r; }' +
    ' Array.prototype.forEach.call(box.querySelectorAll("*"), function (el) { var cs = getComputedStyle(el); if (!/auto|scroll/.test(cs.overflowY + cs.overflowX) || !el.getClientRects().length) return;' +
    '  if (el.closest(".CodeMirror") && /(^|\\s)CodeMirror-[vh]scrollbar(\\s|$)/.test(el.className)) return;' +
    '  var tall = document.createElement("div"); tall.style.cssText = "height:5000px;width:1px;flex:none";' +
    '  var wide = document.createElement("div"); wide.style.cssText = "width:5000px;min-width:5000px;height:1px;flex:none";' +
    '  var t = grows(el, "height", tall), w = grows(el, "width", wide);' +
    '  out.push({ tall: t, wide: w }); }); return out; }())';
  const ICONS = '(function () { var box = document.getElementById("mount-box").report.box; var mark = document["spirit/testicle/test/browser/pageRules"].iconMark || ""; var out = [];' +
    ' var walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); var n;' +
    ' while ((n = walk.nextNode())) { var g = n.textContent.match(/\\p{Extended_Pictographic}/gu); if (!g) continue; var el = n.parentElement;' +
    '  if (!el || el.textContent.replace(/[\\p{Extended_Pictographic}\\uFE0F\\u200D\\u{1F3FB}-\\u{1F3FF}\\s]/gu, "") !== "") continue;' +
    '  var inIcon = !!mark && !!el && !!el.closest("." + mark); if (inIcon || !el.getClientRects().length) continue;' +
    '  out.push(true); } return out; }())';
  await page.evaluate('Promise.resolve().then(function () { return spirit.requireScript("spirit/element/icon/script.js"); }).then(function (icon) { var p = document.createElement("div"); var i = icon.create(p, { glyph: "A" }); document["spirit/testicle/test/browser/pageRules"].iconMark = String(i && i.className || "").trim().split(/\\s+/)[0] || ""; }, function () { document["spirit/testicle/test/browser/pageRules"].iconMark = ""; })');
  P.iconMark = await page.evaluate('document["spirit/testicle/test/browser/pageRules"].iconMark || ""');
  const loose = {};
  const iconProbe = async function () { const s = await page.evaluate('JSON.stringify(' + ICONS + ')'); (s ? JSON.parse(s) : []).forEach(function (x) { loose[x] = true; }); };
  await quiet();
  await iconProbe();
  const seen = P.boxes = {};
  const bounded = function (p) { return p.tall.kept && p.tall.inside && !p.tall.spilt && p.wide.kept && p.wide.inside && !p.wide.spilt; };
  const probe = async function () { const s = await page.evaluate('JSON.stringify(' + PROBE + ')'); (s ? JSON.parse(s) : []).forEach(function (p) { if (!seen[p.box] || bounded(seen[p.box])) seen[p.box] = p; }); };
  await probe();
  const count = await page.evaluate('document.getElementById("mount-box").report.box.querySelectorAll("[data-tool],[data-tab]").length');
  for (let i = 0; i < count; i++) {
    await page.evaluate('(function () { var b = document.getElementById("mount-box").report.box.querySelectorAll("[data-tool],[data-tab]")[' + i + ']; if (b) b.click(); }())');
    await quiet();
    await probe();
    await iconProbe();
  }
  P.loose = Object.keys(loose);
  P.spills = await page.evaluate('(function () { var b = document.getElementById("mount-box").report.box; return b.scrollHeight > b.clientHeight + 1 || document.documentElement.scrollWidth > document.documentElement.clientWidth + 1; }())');
  tell('sizes', true);

  if (/^spirit\/app\/[^/]+\/element\.js$/.test(rel)) {
    const ROWS = 'Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("[data-key]"), function (x) { return x.getClientRects().length && !x.closest(".app-container"); })';
    const BOXES = 'Array.prototype.slice.call(document.getElementById("mount-box").report.box.querySelectorAll(".app-container"))';
    const SHOWN = BOXES + '.filter(function (x) { return x.style.display !== "none" && x.getClientRects().length; }).pop()';
    const press = function (i) { return page.evaluate('(function () { var r = ' + ROWS + '; if (!r[' + i + ']) return ""; r[' + i + '].click(); return String(r[' + i + '].getAttribute("data-key")); }())'); };
    const closeShown = function () { return page.evaluate('(function () { var b = ' + SHOWN + '; var x = b && b.querySelector(".app-container-close"); if (x) x.click(); return !!x; }())'); };
    const R = P.rowPanels = { judged: false };
    const n0 = await page.evaluate(BOXES + '.length');
    const k1 = await press(0);
    await quiet();
    const n1 = await page.evaluate(BOXES + '.length');
    if (k1 && n1 > n0 && await page.evaluate('(function () { var b = ' + SHOWN + '; if (!b) return false; b.__zzFirstRow = true; return true; }())')) {
      await closeShown(); await quiet();
      const k2 = await press(1);
      await quiet();
      if (k2 && k2 !== k1) {
        R.judged = true;
        R.own = await page.evaluate('(function () { var b = ' + SHOWN + '; return !!b && b.__zzFirstRow !== true && ' + BOXES + '.length === ' + (n1 + 1) + '; }())');
        await closeShown(); await quiet();
        await press(0);
        await quiet();
        R.left = await page.evaluate('(function () { var b = ' + SHOWN + '; return !!b && b.__zzFirstRow === true; }())');
        await closeShown(); await quiet();
      }
    }
  }
  tell('rows', true);
  const typed = 'x'.repeat(MOST_BYTES * 2);
  const FIELDS = 'Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("textarea, input"), function (el) { return (el.tagName === "TEXTAREA" || /^(|text|email|search|url|tel|password)$/.test(el.type || "")) && el.getClientRects().length && !el.disabled && !el.readOnly; })';
  const fieldCount = await page.evaluate(FIELDS + '.length');
  const fields = P.fields = [];
  for (let i = 0; i < fieldCount; i++) {
    const at = await page.evaluate('(function () { var box = document.getElementById("mount-box").report.box; var el = ' + FIELDS + '[' + i + ']; if (!el) return ""; el.focus(); el.value = "";' +
      ' return true; }())');
    if (!at) continue;
    await page.send('Input.insertText', { text: typed });
    const kept = await page.evaluate('(function () { var el = ' + FIELDS + '[' + i + ']; var n = el ? new TextEncoder().encode(el.value).length : 0; if (el) el.value = ""; return n; }())');
    fields.push({ at: at, kept: kept });
  }
  tell('fields', true);

  let pressed = 0;
  for (let i = 0; i < 60; i++) {
    if (!(await page.evaluate('document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.press(' + i + ')'))) break;
    pressed += 1;
    const t0 = Date.now();
    await quiet();
    await page.evaluate('document["spirit/testicle/test/browser/pageRules"].watch.settle()');
  }
  const W = P.W = JSON.parse(await page.evaluate('JSON.stringify(document["spirit/testicle/test/browser/pageRules"].watch || null, function (k, v) { return k === "listeners" || k === "intervals" ? undefined : v; })')) || { net: [], subs: [], writes: [], moved: [] };
  const branchOfName = function (name) {
    const n = String(name || '');
    const parts = (n === 'spirit' || n.indexOf('spirit.') === 0 ? n : 'spirit.' + n).split('.');
    for (let i = parts.length; i > 1; i--) {
      const dir = path.join(RUN, ...parts.slice(0, i));
      try { if (fs.statSync(dir).isDirectory() && fs.existsSync(path.join(dir, 'script.js')) && fs.existsSync(path.join(dir, 'client', 'script.js'))) return parts.slice(0, i).join('.'); } catch (e) {  }
    }
    return '';
  };
  P.usedBranches = [];
  const used = function (name) { const b = branchOfName(name); if (b && P.usedBranches.indexOf(b) === -1) P.usedBranches.push(b); };
  (W.branches || []).forEach(used);
  (W.subs || []).forEach(function (x) { if (x.mine && (x.kind === 'data.watch' || x.kind === 'data.watchPath') && x.path) used(String(x.path).split('/')[0]); });
  const before = function (name, req) { const b = branchOfName(name); if (!b) return true; const dir = b.split('.').join('/'); return (req || []).some(function (r) { const w = String(r).replace(/^\.?\//, '').replace(/\.js$/, ''); return w === dir + '/script' || w === dir + '/client/script' || w === dir; }); };
  P.unrequired = [];
  const unrequired = function (name, req) { const b = branchOfName(name); if (b && !before(name, req) && P.unrequired.indexOf(b) === -1) P.unrequired.push(b); };
  (W.subs || []).forEach(function (x) { if (x.self && (x.kind === 'data.watch' || x.kind === 'data.watchPath') && x.path) unrequired(String(x.path).split('/')[0], x.req); });
  (W.selfCalls || []).forEach(function (c) { unrequired(c.name, c.req); });
  P.unjudged = P.unrequired.filter(function (b) { return before(b, W.unjudged || []); });
  P.unrequired = P.unrequired.filter(function (b) { return P.unjudged.indexOf(b) === -1; });
  P.unloaded = JSON.parse(await page.evaluate('JSON.stringify(' + JSON.stringify(P.usedBranches) + '.filter(function (f) { var at = f.split(".").slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, window.spirit || {}); return !(at && (at.api || at.verbs)); }))'));
  tell('wire', true);
  tell('branches', true);

  await until(function () {
    return page.evaluate('(function () { var D = window.spirit && window.spirit.client; var paths = []; ((document["spirit/testicle/test/browser/pageRules"].watch || {}).subs || []).forEach(function (x) { if (x.mine && x.live && x.kind === "data.watch" && x.path && /^[^/]+\\/[^/]+\\/[^/]+/.test(x.path)) paths.push(x.path); }); return !D || typeof D.getPath !== "function" || paths.every(function (p) { return D.getPath(p) !== undefined; }); }())').then(function (held) { return !!held; }, function () { return true; });
  }, HELD_LIMIT_MS);
  let probed = JSON.parse(await page.evaluate('Promise.resolve(document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.probe ? document["spirit/testicle/test/browser/pageRules"].watch.probe() : []).then(function (x) { return JSON.stringify(x); })'));
  const DROPDOWNS = 'Array.prototype.filter.call(document.getElementById("mount-box").report.box.querySelectorAll("button[id$=field]"), function (b) { var p = document.getElementById(b.id.replace(/field$/, "popup")); return p && p.hidden && b.getClientRects().length; })';
  const closed = probed.some(function (x) { return x.redrew; }) ? 0 : await page.evaluate(DROPDOWNS + '.length');
  for (let i = 0; i < closed; i++) {
    await page.evaluate('(function () { var b = ' + DROPDOWNS + '[' + i + ']; if (b) b.click(); }())');
    await quiet();
    let again = [];
    try { again = JSON.parse(await page.evaluate('Promise.resolve(document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.probe ? document["spirit/testicle/test/browser/pageRules"].watch.probe() : []).then(function (x) { return JSON.stringify(x || []); })') || '[]'); } catch (e) { again = []; }
    probed = probed.map(function (x) { const y = again.filter(function (z) { return z.path === x.path; })[0]; return y && y.redrew ? Object.assign({}, x, { redrew: true, hidden: false }) : x; });
    await page.evaluate('document.body.click()');
    await quiet();
  }
  P.probed = probed;
  tell('watch', true);
  P.outside = JSON.parse(await page.evaluate('JSON.stringify(document["spirit/testicle/test/browser/pageRules"].watch && document["spirit/testicle/test/browser/pageRules"].watch.drawnOutside ? document["spirit/testicle/test/browser/pageRules"].watch.drawnOutside() : [])'));
  tell('outside', true);
  P.destroyed = await page.evaluate('(function () { var m = document.getElementById("mount-box").report; if (typeof m.destroy !== "function") return "none"; m.destroy(); return m.box.childElementCount === 0 ? "empty" : "left"; }())');
  if (P.destroyed !== 'none') {
    await quiet();
    P.after = JSON.parse(await page.evaluate('JSON.stringify((document["spirit/testicle/test/browser/pageRules"].watch || { subs: [] }).subs)'));
    P.cycle = JSON.parse(await page.evaluate('(function () { var W = document["spirit/testicle/test/browser/pageRules"].watch; var file = ' + JSON.stringify(rel) + ';' +
      ' var el = ' + JSON.stringify(placeKeys(rel)) + '.reduce(function (o, k) { return o == null ? undefined : o[k]; }, window.spirit);' +
      ' if (!W || !W.held || !el || typeof el.create !== "function") return JSON.stringify(null);' +
      ' var frames = function () { return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); }); };' +
      ' var box = document.createElement("div"); box.setAttribute("data-spirit-cycle", ""); document.body.appendChild(box); var before = W.held(); box.remove();' +
      ' document.body.appendChild(box);' +
      ' return Promise.resolve(el.create(box)).then(function (m) { return frames().then(function () { if (m && typeof m.destroy === "function") m.destroy(); return frames(); }); })' +
      '   .then(function () { var after = W.held(); return JSON.stringify({ before: before, after: after, emptied: box.childElementCount === 0 }); }, function (e) { return JSON.stringify({ error: String(e && e.message || e) }); }); }())'));
  }
  P.stage = 'done';
  tell('destroy', true);
  return P;
}
const HELD_LIMIT_MS = 10000;
const KILL_LIMIT_MS = 20000;
const OPENED = [];
let drawing = null;
function bounded(work) {
  drawing = null;
  let timer = null;
  const late = new Promise(function (r) {
    timer = setTimeout(function () {
      const P = drawing;
      if (P && P.page && P.page.kid) { try { P.page.kid.kill(); } catch (e) {  } }
      r({ stage: (P && P.stage) || 'chrome', fail: true });
    }, PAGE_MS);
  });
  const done = work.then(null, function () { return { stage: 'chrome', fail: true }; });
  return Promise.race([done, late]).then(function (P) { clearTimeout(timer); drawing = null; return P; });
}

function reporter(P, batched) {
  const ownRel = rel;
  const before = function () { return !!P.fail; };
  const noMount = function () { return before() || P.debugStatus !== 200; };
  const G = {};
  const told = {};
  G.mount = function () {
    test.run('a scratch node with its DEBUG on and a Chrome page are ready', 0.2, function () {
      return !P.fail || false;
    }, test.limit.quick);
    test.run('the node answers its DEBUG page for it', 0.4, function () {
      return !before() && P.debugStatus === 200;
    }, test.limit.quick);
    if (P.noElement) {
      test.run('with no element installed, nothing it runs throws', 0.8, function () { return !noMount() && !P.thrown.length; }, test.limit.quick);
      test.run('with no element installed, every file it asks for is there', 0.4, function () { return !noMount() && !P.missing.length; }, test.limit.quick);
      test.run('with no element installed, it says no error on the console', 0.4, function () { return !noMount() && !P.errors.length; }, test.limit.quick);
      test.run('with no element installed, it does not pollute the window namespace: no name of its own lands on the window', 0.7, function () { return Array.isArray(P.leaked) && !P.leaked.length; }, test.limit.quick);
      test.run('with no element installed, the page it is loaded on holds no name on the window but spirit', 0.7, function () { return Array.isArray(P.pageLeaked) && !P.pageLeaked.length; }, test.limit.quick);
      Object.keys(G).forEach(function (n) { told[n] = true; });
      return;
    }
    test.run('it mounts by itself on a bare page that loads spirit.js and then this file alone', 0.8, function () {
      return !noMount() && !!P.report && P.report.state === 'mounted';
    }, test.limit.quick);
    test.run('nothing it runs throws', 0.8, function () { return !noMount() && !P.thrown.length; }, test.limit.quick);
    test.run('every file it asks for is there', 0.4, function () { return !noMount() && !P.missing.length; }, test.limit.quick);
    test.run('it says no error on the console', 0.4, function () { return !noMount() && !P.errors.length; }, test.limit.quick);
    test.run('it does not pollute the window namespace: no name of its own lands on the window', 0.7, function () { return Array.isArray(P.leaked) && !P.leaked.length; }, test.limit.quick);
    test.run('the page it is mounted on holds no name on the window but spirit', 0.7, function () { return Array.isArray(P.pageLeaked) && !P.pageLeaked.length; }, test.limit.quick);
  };
  G.layout = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    if (mounted && !P.boxCount) {}
    else test.run('mounted empty, the box it puts into its container declares a constraint: overflow not visible', 0.4, function () {
      if (notDrawn()) return false;
      return !P.unbounded.length || false;
    }, test.limit.quick);
    if (mounted && !P.inputCount) {}
    else {
      test.run('mounted empty, every input it draws has a maxlength', 0.4, function () {
        if (notDrawn()) return false;
        return !P.noMax.length || false;
      }, test.limit.quick);
    }
    if (mounted && !P.pressableCount) {}
    else {
      test.run('mounted empty, every input and button it draws has a listener on itself or on a node between it and its box', 0.6, function () {
        if (notDrawn()) return false;
        return !P.deaf.length || false;
      }, test.limit.quick);
    }
    test.run('mounted empty, no node of it carries margin, padding or gap in its style attribute, and no <style> block it adds sets them', 0.4, function () {
      if (notDrawn()) return false;
      const bad = (P.spacedNodes || []).concat(P.spacedRules || []);
      return !bad.length || false;
    }, test.limit.quick);
  };
  G.sizes = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    if (!mounted || Object.keys(P.boxes).length) {
      test.run('it keeps its height and its width when given far more than it holds', 0.4, function () {
        if (notDrawn()) return false;
        return listed(Object.keys(P.boxes).filter(function (k) {
          const p = P.boxes[k];
          return !p.tall.kept || !p.wide.kept || !p.tall.inside || !p.wide.inside || p.tall.spilt || p.wide.spilt;
        }));
      }, test.limit.quick);
    }
    test.run('every pictograph it draws lies inside the icon element', 0.4, function () {
      if (notDrawn()) return false;
      return (!!P.iconMark && !P.loose.length) || false;
    }, test.limit.quick);
    test.run('it never grows its box, and the page never scrolls sideways', 0.4, function () {
      if (notDrawn()) return false;
      return P.spills === false || false;
    }, test.limit.quick);
  };
  G.fields = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    if (mounted && !P.fields.length) {}
    else {
      test.run('every field it draws stops at its limit, typed past it', 0.4, function () {
        if (notDrawn()) return false;
        const free = P.fields.filter(function (f) { return f.kept > MOST_BYTES; });
        return !free.length || false;
      }, test.limit.quick);
    }
  };
  G.wire = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    const W = (P.W) || { net: [], subs: [], writes: [], moved: [], searches: [] };
    test.run('every call it puts on the wire goes through spirit', 0.4, function () {
      if (notDrawn()) return false;
      const own = W.net.filter(function (c) { return !c.spirit; });
      return !own.length || false;
    }, test.limit.quick);
    if (mounted && !W.writes.length) {}
    else {
      test.run('it sent writes and watches the store\'s paths for them', 0.4, function () {
        if (notDrawn()) return false;
        const watching = W.subs.filter(function (x) { return x.mine && x.live && x.kind === 'data.watch'; }).length;
        return watching > 0 || false;
      }, test.limit.quick);
    }
    if (mounted && !W.writes.length) {}
    else {
      test.run('while its writes were out it changed only busy marks, disabled buttons and fine print', 0.4, function () {
        if (notDrawn()) return false;
        return !W.moved.length || false;
      }, test.limit.quick);
    }
    const made = (W.searches || []).filter(function (x) { return !x.mount; });
    if (mounted && !made.length) {}
    else {
      test.run('its searches are each made with a branch of the store, no rows of their own', 0.4, function () {
        if (notDrawn()) return false;
        const off = made.filter(function (x) { return !x.data || x.rows; });
        return !off.length || false;
      }, test.limit.quick);
    }
  };
  G.watch = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    const probed = P.probed || [];
    const seenProbe = probed.filter(function (x) { return !x.hidden; });
    if (mounted && !probed.length) {}
    else if (mounted && !seenProbe.length) {}
    else if (mounted && OWN_PROOF[ownRel] && !seenProbe.some(function (x) { return x.redrew; })) {
      test.run('what it watches redraws it, proved in its own test', 0.4, function () {
        const p = OWN_PROOF[ownRel];
        const said = jobRun.runSync({ command: process.execPath, args: [path.join(RUN, p.test)], cwd: RUN, limitMs: 120000 }).stdout || '';
        return said.split('\n').some(function (l) { return l.indexOf(p.check + ' \u2705') !== -1; }) || false;
      }, test.limit.long, { why: 'it runs its own test in a child process' });
    }
    else {
      test.run('a change written into what it watches redraws it', 0.4, function () {
        if (notDrawn()) return false;
        return seenProbe.some(function (x) { return x.redrew; }) || false;
      }, test.limit.quick);
    }
  };
  G.branches = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    if (mounted && !(P.usedBranches || []).length) {}
    else {
      test.run('every BRANCH it calls or watches, it required that BRANCH\'s interface itself, before the call or the watch', 0.8, function () {
        if (notDrawn()) return false;
        return (!P.unloaded.length && !(P.unrequired || []).length) || false;
      }, test.limit.quick);
      test.run('every BRANCH it calls or watches could be judged: no BRANCH\'s interface was asked by other scripts past the watch\'s count before it asked itself', 0.4, function () {
        if (notDrawn()) return false;
        return !(P.unjudged || []).length || false;
      }, test.limit.quick);
    }
  };
  G.outside = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    const outside = P.outside || [];
    const drew = outside.reduce(function (n, x) { return n + x.drawn; }, 0);
    if (mounted && !drew) {}
    else {
      test.run('every row its searches draw is a row their branch of the store holds', 0.4, function () {
        if (notDrawn()) return false;
        const strays = outside.filter(function (x) { return x.outside.length; });
        return !strays.length || false;
      }, test.limit.quick);
    }
  };
  G.rows = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    if (P.rowPanels && P.rowPanels.judged) {
      test.run('a row pressed in it opens its detail in a panel of its own, not in another row\'s', 0.4, function () { return P.rowPanels.own === true || false; }, test.limit.quick);
      test.run('a row pressed again shows its own panel as it was left, not a new one', 0.4, function () { return P.rowPanels.left === true || false; }, test.limit.quick);
    }
  };
  G.destroy = function (mounted) {
    const notDrawn = function () { return noMount() || !mounted; };
    if (mounted && P.destroyed === 'none') test.run('it has no destroy of its own (an app is closed by the face)', 0.4, function () { return P.destroyed === 'none' || false; }, test.limit.quick);
    else {
      test.run('destroyed, its box is empty', 0.4, function () {
        if (notDrawn()) return false;
        return P.destroyed === 'empty' || false;
      }, test.limit.quick);
      const mine = (P.after || []).filter(function (x) { return x.mine; });
      if (mounted && !mine.length) {}
      else {
        test.run('destroyed, it lets every subscription it made go', 0.4, function () {
          if (notDrawn()) return false;
          const held = mine.filter(function (x) { return x.live; });
          return !held.length || false;
        }, test.limit.quick);
      }
      test.run('created once more and destroyed, it leaves no listener on window or document, no interval and no element on the page', 0.4, function () {
        if (notDrawn()) return false;
        const c = P.cycle;
        return (!!c && !c.error && c.emptied && c.after.listeners <= c.before.listeners && c.after.intervals <= c.before.intervals && c.after.nodes <= c.before.nodes) || false;
      }, test.limit.quick);
    }
  };
  const tell = function (name, m) {
    if (told[name] || !G[name]) return;
    told[name] = true;
    if (batched) test.forScript(ownRel, function () { G[name](m); });
    else G[name](m);
  };
  return { P: P, tell: tell, rest: function () { Object.keys(G).forEach(function (n) { tell(n, false); }); pageAfter(P); } };
}
function pageAfter(P) {
  test.after(closeOf(P));
}

function handedMissing() { test.run('the file it was handed is there', 0.2, function () { return false; }, test.limit.quick); }
function handedNoPage() { test.run('the file it was handed is a page script of the tree', 0.2, function () { return false; }, test.limit.quick); }

function checks(scriptPath, tools) {
  test = tools.test;
  rootOf(tools);
  const one = String(scriptPath || '');
  if (!tools.batch) {
    useScript(one);
    if (!full) { handedMissing(); return Promise.resolve(); }
    if (!pageScript(rel)) { handedNoPage(); return Promise.resolve(); }
    return session(tools, false).then(function (R) { R.rest(); });
  }
  return (async function () {
    useScript(one);
    const d = { rel: rel, full: full };
    d.R = d.full && pageScript(d.rel) ? await session(tools, true) : null;
    const P = d.R && d.R.P;
    OPENED.splice(0).concat(P && P.page && !P.keep ? [P.page] : []).forEach(function (pg) {
      try { if (pg.sock) pg.sock.close(); } catch (e) {  }
      try { if (pg.kid) pg.kid.kill(); } catch (e) {  }
    });
    useScript(d.full || d.rel);
    test.forScript(d.rel, function () {
      if (!d.full) handedMissing();
      else if (!d.R) handedNoPage();
      else d.R.rest();
    });
  }());
}

const FORBIDS_NAMES = [];
module.exports = { opened: opened, appliesTo: appliesTo, resource: 'browser', own: false, stage: 1, forbids: FORBIDS_NAMES, checks: checks };
