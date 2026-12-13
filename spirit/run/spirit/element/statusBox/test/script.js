'use strict';

const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REL = 'spirit/element/statusBox/script.js';
const APP = 'spirit.app.testicle';

const W = {};
const Z = 'spirit/app/testicle/temp/zzBox/';
const OK = Z + 'zzOk.js', OKS = Z + 'test/zzOk.js', BAD = Z + 'zzBad.js', BADS = Z + 'test/zzBad.js';
const CLASSIFIER = 'spirit/testicle/scriptClassify/script.js';
const WORDS = require(path.join(RUN, 'spirit', 'element', 'testicleWords', 'script.js'));

const ev = function (expr) { return W.page.evaluate(expr).catch(function () { return null; }); };
const say = function (t, data) { return W.pub.send({ testicle: t }, data); };
const HANDS = '(function () { window.zz = { rows: [], icons: [], nums: [], numsSeen: {},' +
  ' mount: function () { var b = document.createElement("div"); b.id = "zzA"; b.style.cssText = "width:500px;height:60px"; document.body.appendChild(b);' +
  '   window.m_zzA = window.spirit.element.statusBox.create(b);' +
  '   var note = function () { var r = document.querySelectorAll("#zzA .testicle-rows > .testicle-row"), i = document.querySelector("#zzA .testicle-busy"), m = document.querySelector("#zzA .testicle-mode");' +
  '     var pair = Array.prototype.map.call(r, function (x) { return String(x.textContent || "").trim(); }); var last = window.zz.rows[window.zz.rows.length - 1];' +
  '     if (pair.length === 2 && (!last || last[0] !== pair[0] || last[1] !== pair[1])) window.zz.rows.push(pair);' +
  '     Array.prototype.forEach.call(r, function (x) { if (!String(x.textContent || "").trim()) return; var n = x.firstElementChild; var s = { none: !n };' +
  '       if (n) { var c = getComputedStyle(n); s = { w: n.getBoundingClientRect().width, em: parseFloat(c.fontSize), align: c.textAlign, txt: String(n.textContent || "").trim(), seen: c.visibility !== "hidden" && c.display !== "none" && c.opacity !== "0" }; }' +
  '       var k = JSON.stringify(s); if (!window.zz.numsSeen[k]) { window.zz.numsSeen[k] = true; window.zz.nums.push(s); } });' +
  '     var g = i ? String(i.innerText || i.textContent || "").trim() : ""; if (g && g !== window.zz.icons[window.zz.icons.length - 1]) window.zz.icons.push(g);' +
  '     window.zz.mode = m ? String(m.innerText || m.textContent || "").trim() : ""; };' +
  '   note(); new MutationObserver(note).observe(b, { subtree: true, childList: true, characterData: true }); setInterval(note, 100); return true; },' +
  '}; return true; }())';
const ROWS_NOW = '(function () { return Array.prototype.map.call(document.querySelectorAll("#zzA .testicle-rows > .testicle-row"), function (x) { return String(x.textContent || "").trim(); }); }())';
const rowsNow = function () { return ev(ROWS_NOW); };
const rowsFrom = function (from) { return ev('window.zz.rows.slice(' + from + ')').then(function (r) { return r || []; }); };
const lastIcon = function () { return ev('window.zz.icons[window.zz.icons.length - 1]').then(function (g) { return String(g || ''); }); };
const NUM_NAME = /^(\d*):? ?(\S+)$/;
const fullName = function (file) { return String(file || ''); };
const names = function (row, file) { const m = NUM_NAME.exec(row); return !!m && m[2] === fullName(file); };
const running = function (o) { return JSON.stringify(o); };
const NO_LEADERS = { test: null, script: null };

test.run('spirit/element/statusBox/script.js exists', 0.2, function () {
  return fs.existsSync(path.join(RUN, REL)) || false;
}, test.limit.quick);
test.run('Chrome is on this machine', 0.2, function () {
  W.chrome = H.findChrome();
  return !!W.chrome || false;
}, test.limit.quick);
test.run('a scratch node comes up with its DEBUG on and testicle\'s server stood in, answering the mode interactive', 0.2, async function () {
  W.node = await H.scratchNode({ servers: [APP], before: function (run) { H.standIn(run, APP, { preferences: { interactive: true }, busy: false }); } });
  W.pub = H.publisher(W.node, APP);
  return (W.node.up && W.node.debug) || false;
}, test.limit.slow, { why: 'it starts a scratch node' });
test.run('the test publishes on testicle\'s job through spirit.publish', 0.2, async function () {
  if (!W.node || !W.node.up) return false;
  return (await H.until(function () { return say({ busy: false, running: '', owed: { suites: 0, classifications: 0 }, reds: 0, leaders: NO_LEADERS }); }, H.WAIT)) || false;
}, test.limit.slow, { why: 'it waits for testicle\'s job to stand' });
test.run('a page loads the box by itself and mounts it alone', 0.2, async function () {
  if (!W.chrome || !W.node || !W.node.up) return false;
  W.page = await H.chromePage(W.chrome);
  if (W.page.error) return false;
  await W.page.send('Page.navigate', { url: W.node.base + '/spirit/app/testicle/pages/mount.html?module=' + REL.replace(/\.js$/, '') });
  W.ok = await H.until(function () { return ev('!!(window.spirit && window.spirit.element && window.spirit.element.statusBox)').then(function (v) { return v === true; }); }, H.WAIT);
  if (W.ok) { await ev(HANDS); W.ok = (await ev('window.zz.mount()')) === true; }
  return !!W.ok || false;
}, test.limit.slow, { why: 'it opens a page in Chrome' });
test.after(function () {
  if (W.page && W.page.kid) W.page.kid.kill();
  if (W.node && W.node.child) W.node.child.kill();
  try { if (W.page && W.page.profile) fs.rmSync(W.page.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (W.node && W.node.root) H.freeTree(W.node); } catch (e) {  }
});

test.run('when mounted, it puts one box into its container with the mode and the busy icon', 0.2, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { var b = document.getElementById("zzA"); return { kids: b.children.length, mode: !!b.querySelector(".testicle-mode"), busy: !!b.querySelector(".testicle-busy") }; }())');
  return (r && r.kids === 1 && r.mode && r.busy) || false;
}, test.limit.quick);
test.run('its icons stand in a block on the left, and right of it a block of two rows, one above the other', 0.4, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { var b = document.getElementById("zzA"); var ic = b.querySelector(".testicle-icons"), ro = b.querySelector(".testicle-rows"); if (!ic || !ro) return null;' +
    ' var rows = ro.querySelectorAll(":scope > .testicle-row"); if (rows.length !== 2) return null; var a = ic.getBoundingClientRect(), c = ro.getBoundingClientRect(), r1 = rows[0].getBoundingClientRect(), r2 = rows[1].getBoundingClientRect();' +
    ' return { icons: !!ic.querySelector(".testicle-mode") && !!ic.querySelector(".testicle-busy"), left: a.right <= c.left + 1, stacked: r2.top >= r1.bottom - 1 }; }())');
  return (!!r && r.icons && r.left && r.stacked) || false;
}, test.limit.quick);
test.run('the whole status block is one shared bubble holding the icons and the two rows', 0.4, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { var s = document.querySelector("#zzA .testicle-status"); return !!s && s.classList.contains("shell-bubble") && !!s.querySelector(".testicle-icons") && !!s.querySelector(".testicle-rows"); }())');
  return r === true || false;
}, test.limit.quick);
const CENTRED = '(function () { var s = document.querySelector("#zzA .testicle-status"); if (!s) return null; var b = s.getBoundingClientRect(), c = getComputedStyle(s);' +
    ' var top = b.top + parseFloat(c.borderTopWidth) + parseFloat(c.paddingTop), bottom = b.bottom - parseFloat(c.borderBottomWidth) - parseFloat(c.paddingBottom), mid = (top + bottom) / 2;' +
    ' return Array.prototype.map.call(s.querySelectorAll(".testicle-mode, .testicle-busy"), function (x) { var g = document.createRange(); g.selectNodeContents(x); var q = g.getBoundingClientRect(); return q.height > 0 ? Math.abs((q.top + q.bottom) / 2 - mid) : 99; }); }())';
test.run('its mode and busy icons stand vertically centred in the bubble', 0.4, async function () {
  if (!W.ok) return false;
  const ok = function (v) { return Array.isArray(v) && v.length === 2 && v.every(function (d) { return d <= 1.5; }); };
  let r = null;
  await H.until(function () { return ev(CENTRED).then(function (v) { r = v; return ok(v); }); }, H.WAIT);
  return ok(r) || false;
}, test.limit.slow, { why: 'it waits for the icons to be drawn' });
test.run('its mode and busy icons are drawn at 2em, twice the font size of its container', 0.4, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { var b = document.getElementById("zzA"), m = b.querySelector(".testicle-mode"), i = b.querySelector(".testicle-busy"); if (!m || !i) return null; var f = parseFloat(getComputedStyle(b).fontSize); return [m, i].every(function (x) { return Math.abs(parseFloat(getComputedStyle(x).fontSize) - 2 * f) < 0.5; }); }())');
  return r === true || false;
}, test.limit.quick);
test.run('it shows the mode testicle answers: 🖖, interactive', 0.2, async function () {
  if (!W.ok) return false;
  return (await H.until(function () { return ev('window.zz.mode').then(function (m) { return m === '🖖'; }); }, H.WAIT)) || false;
}, test.limit.slow, { why: 'it waits for the box' });
test.run('when the stream says idle, the box shows 🛌', 0.2, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([{ app: { testicle: { busy: false, running: '', leaders: NO_LEADERS } }, landed: function () { return lastIcon().then(function (g) { return /🛌/.test(g); }); } }]))[0] || false;
}, test.limit.slow, { why: 'it publishes and waits for the box' });
const FINISHED_ROWS = function () { return rowsNow().then(function (r) { return Array.isArray(r) && r.length === 2 && r[0] === '' && /classif/i.test(String(r[1])) && /(finished|done|every script)/i.test(String(r[1])) && !/^\d/.test(String(r[1])); }); };
test.run('when idle with no reds to lead and nothing waiting to be classified, row 1 is empty and row 2 says classify is finished', 0.4, async function () {
  if (!W.ok) return false;
  return (await H.until(FINISHED_ROWS, H.WAIT)) || false;
}, test.limit.slow, { why: 'it waits for the two rows' });

test.run('while the stream says testicle classifies, the box shows its walking icon', 0.2, async function () {
  if (!W.ok) return false;
  W.fromClassify = await ev('window.zz.rows.length');
  const steps = [1, 2, 3, 4, 5].map(function (n) {
    return { app: { testicle: { busy: true, owed: { suites: 0, classifications: 30 - n }, running: running({ classifier: CLASSIFIER, total: 30, classified: n, script: Z + 'zzC' + n + '.js' }) } },
      landed: function () { return rowsNow().then(function (r) { return Array.isArray(r) && new RegExp('^' + n + ' of 30').test(String(r[1])); }); } };
  });
  const got = await W.pub.play(steps);
  W.classified = got.every(Boolean);
  return /🚶/.test(await lastIcon()) || false;
}, test.limit.slow, { why: 'it publishes five steps and waits for each' });
test.run("while classifying, row 1 read the suites owed and the classifier by its full name", 0.4, async function () {
  if (!W.ok || W.fromClassify == null) return false;
  return (await rowsFrom(W.fromClassify)).some(function (p) { return names(p[0], CLASSIFIER); }) || false;
}, test.limit.quick);
const CLASSIFYING = /^(\d+) of (\d+):? (\S+\.js)$/;
test.run('while classifying, row 2 read "<n> of <total>" and a script file name, n counting up', 0.4, async function () {
  if (!W.ok || W.fromClassify == null || !W.classified) return false;
  const ns = (await rowsFrom(W.fromClassify)).map(function (p) { const m = CLASSIFYING.exec(p[1]); return m && Number(m[1]) <= Number(m[2]) ? Number(m[1]) : null; }).filter(function (n) { return n !== null; });
  const up = ns.every(function (n, i) { return i === 0 || n >= ns[i - 1]; });
  return (ns.length > 1 && ns[ns.length - 1] > ns[0] && up) || false;
}, test.limit.quick);

const runRows = async function (script, suite, title, verified) {
  const from = await ev('window.zz.rows.length');
  const r = await W.pub.play([
    { app: { testicle: { busy: true, owed: { suites: 2, classifications: 0 }, running: running({ suite: suite, scripts: 1, started: Date.now(), tested: 0, script: script }) } },
      landed: function () { return rowsNow().then(function (x) { return Array.isArray(x) && names(x[0], suite); }); } },
    { app: { testicle: { busy: true, running: running({ suite: suite, scripts: 1, started: Date.now(), tested: 1, script: script }), table: 'testicle', change: 'updated',
      row: { key: script + '|' + suite + '|' + title + '|1', id: 1, script: script, suite: suite, test: title, current: true, verified: verified, tested: Date.now() } } },
      landed: function () { return rowsNow().then(function (x) { return Array.isArray(x) && /^1:? /.test(String(x[1])); }); } },
    { app: { testicle: { busy: false, running: '', owed: { suites: 1, classifications: 0 } } },
      landed: function () { return lastIcon().then(function (g) { return /🛌/.test(g); }); } },
  ]);
  if (!r.every(Boolean)) return null;
  return rowsFrom(from).then(function (all) { return all.filter(function (p) { return p[0] !== '' || p[1] !== ''; }); });
};
test.run("while zzOk's own suite runs, row 1 reads a number and its suite by its full name", 0.4, async function () {
  if (!W.ok) return false;
  W.okRows = await runRows(OK, OKS, 'zzOk holds', true);
  return (W.okRows || []).some(function (p) { return names(p[0], OKS); }) || false;
}, test.limit.slow, { why: 'it publishes a run and waits for the box' });
test.run("while zzOk's own suite runs, row 2 reads the tests reported, 1, and the script by its full name", 0.4, function () {
  return (W.okRows || []).some(function (p) { const m = NUM_NAME.exec(p[1]); return !!m && m[1] === '1' && names(p[1], OK); }) || false;
}, test.limit.quick);
const noTitleNoResult = function (rows, title) { return rows.length > 0 && !rows.some(function (p) { return p.join(' ').indexOf(title) !== -1 || /✅|❌|reported/.test(p.join(' ')); }); };
test.run('while zzOk\'s suite runs, neither row names its test title or a result', 0.4, function () {
  return noTitleNoResult(W.okRows || [], 'zzOk holds') || false;
}, test.limit.quick);
test.run('while zzBad\'s own suite runs, its rows read its suite and script, and neither names its title or a result', 0.4, async function () {
  if (!W.ok) return false;
  const rows = await runRows(BAD, BADS, 'zzBad fails', false);
  return ((rows || []).some(function (p) { return names(p[0], BADS) && names(p[1], BAD); }) && noTitleNoResult(rows || [], 'zzBad fails')) || false;
}, test.limit.slow, { why: 'it publishes a run and waits for the box' });
const NUM_OF = function (s) { const m = /^(\d*)/.exec(s.txt || ''); return m[1] === '' ? 0 : Number(m[1]); };
test.run('through classifying and both runs, every row began with its number in an element of its own, 4em wide, right aligned', 0.4, async function () {
  if (!W.ok) return false;
  const nums = (await ev('window.zz.nums')) || [];
  return (nums.length > 0 && nums.every(function (s) { return !s.none && s.em > 0 && Math.abs(s.w - 4 * s.em) < 1 && (s.align === 'right' || s.align === 'end'); })) || false;
}, test.limit.quick);
test.run('through classifying and both runs, a number that was zero was never seen, and one that was not was', 0.4, async function () {
  if (!W.ok) return false;
  const nums = ((await ev('window.zz.nums')) || []).filter(function (s) { return !s.none; });
  const zero = nums.filter(function (s) { return NUM_OF(s) === 0; });
  const more = nums.filter(function (s) { return NUM_OF(s) > 0; });
  return (zero.length > 0 && more.length > 0 && zero.every(function (s) { return !s.seen || s.txt === ''; }) && more.every(function (s) { return s.seen; })) || false;
}, test.limit.quick);
const LEADERS = { test: { suite: BADS, test: 'zzBad fails', n: 3 }, script: { script: BAD, n: 2 } };
const fileOf = function (f) { return String(f).slice(String(f).lastIndexOf('/') + 1); };
const holds = function (row, n, words) { return String(row).indexOf(String(n)) !== -1 && words.some(function (w) { return !!w && String(row).indexOf(w) !== -1; }); };
test.run('when idle and the stream names the reds\' leaders, row 1 names the test red for the most scripts, with its count', 0.4, async function () {
  if (!W.ok) return false;
  W.led = (await W.pub.play([{ app: { testicle: { busy: false, running: '', leaders: LEADERS } }, landed: function () { return rowsNow().then(function (r) { W.ledRows = r; return Array.isArray(r) && holds(r[0], 3, [LEADERS.test.test, fileOf(BADS)]); }); } }]))[0];
  return !!W.led || false;
}, test.limit.slow, { why: 'it publishes the leaders and waits for the box' });
test.run('when idle and the stream names the reds\' leaders, row 2 names the script with the most reds, with its count', 0.4, function () {
  const r = W.ledRows;
  return (Array.isArray(r) && holds(r[1], 2, [fileOf(BAD), BAD])) || false;
}, test.limit.quick);
test.run('its box keeps what it holds inside, with overflow hidden, each row one line, ellipsed', 0.2, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { var s = document.querySelector("#zzA .testicle-status"), l = document.querySelectorAll("#zzA .testicle-rows > .testicle-row"); if (!s || l.length !== 2) return null; return { box: getComputedStyle(s).overflow, rows: Array.prototype.every.call(l, function (x) { var c = getComputedStyle(x); return c.whiteSpace === "nowrap" && c.textOverflow === "ellipsis"; }) }; }())');
  return (!!r && r.box === 'hidden' && r.rows) || false;
}, test.limit.quick);
test.run('with the stream setting auto the box shows 🤖 by itself, and set back to interactive it shows 🖖', 0.4, async function () {
  if (!W.ok) return false;
  const got = await W.pub.play([
    { app: { testicle: { preferences: { interactive: false } } }, landed: function () { return ev('window.zz.mode').then(function (m) { return m === '🤖'; }); } },
    { app: { testicle: { preferences: { interactive: true } } }, landed: function () { return ev('window.zz.mode').then(function (m) { return m === '🖖'; }); } },
  ]);
  return got.every(Boolean) || false;
}, test.limit.slow, { why: 'it publishes the mode twice and waits for the box' });
const ROW1 = '(function () { var r = document.querySelector("#zzA .testicle-rows > .testicle-row"); var m = r ? /^(\\d+): /.exec(String(r.textContent || "").trim()) : null; return m ? Number(m[1]) : null; }())';
const owedStep = function (n) { return { app: { testicle: { busy: true, owed: { suites: n, classifications: 0 }, running: running({ suite: OKS, scripts: 1, started: Date.now(), tested: 0, script: OK }) } }, landed: function () { return ev(ROW1).then(function (x) { return x === n; }); } }; };
test.run('row 1\'s number is the count of suites owed the stream brings', 0.4, async function () {
  if (!W.ok) return false;
  W.owed = await W.pub.play([owedStep(2)]);
  return W.owed[0] || false;
}, test.limit.slow, { why: 'it publishes and waits for the box' });
test.run('as the stream counts suites owed down, row 1\'s number follows it', 0.4, async function () {
  if (!W.owed || !W.owed[0]) return false;
  const got = await W.pub.play([owedStep(1), { app: { testicle: { busy: false, running: '', owed: { suites: 0, classifications: 0 } } } }]);
  return got[0] || false;
}, test.limit.slow, { why: 'it publishes and waits for the box' });
const RED_BOX = '(function () { var b = document.getElementById("zzA"); if (!b) return null; var bar = b.getBoundingClientRect();' +
  ' var red = function (c) { var m = /rgba?\\((\\d+), (\\d+), (\\d+)(?:, ([\\d.]+))?\\)/.exec(c || ""); return !!m && (m[4] === undefined || Number(m[4]) > 0) && Number(m[1]) >= 150 && Number(m[2]) <= 110 && Number(m[3]) <= 110; };' +
    ' var hit = Array.prototype.filter.call(b.querySelectorAll("*"), function (e) { if (e.children.length) return false; var t = String(e.textContent || "").trim(); if (!/^\\d+$/.test(t)) return false;' +
  '   if (!e.getClientRects().length) return false; var c = getComputedStyle(e); if (c.visibility === "hidden" || c.opacity === "0") return false;' +
  '   for (var x = e; x && x !== b; x = x.parentElement) { var s = getComputedStyle(x); if (red(s.color) || red(s.backgroundColor)) return true; } return false; })[0];' +
  ' if (!hit) return JSON.stringify({ none: true });' +
  ' var box = hit; for (var x = hit; x && x !== b; x = x.parentElement) { var s = getComputedStyle(x); if (red(s.backgroundColor) || red(s.borderTopColor) && parseFloat(s.borderTopWidth) > 0) box = x; }' +
  ' var r = box.getBoundingClientRect(); var sb = box.parentElement && box.parentElement !== b ? box.parentElement : b; var sr = sb.getBoundingClientRect(), sc = getComputedStyle(sb);' +
  ' var inner = sr.right - parseFloat(sc.paddingRight) - parseFloat(sc.borderRightWidth); return JSON.stringify({ n: Number(String(hit.textContent).trim()), right: r.right, barRight: inner, px: parseFloat(getComputedStyle(hit).fontSize), barPx: parseFloat(getComputedStyle(b).fontSize), w: r.width, boxPx: parseFloat(getComputedStyle(box).fontSize) }); }())';
const redBox = function () { return ev(RED_BOX).then(function (t) { return t ? JSON.parse(t) : null; }); };
const redsStep = function (n) { return { app: { testicle: { reds: n } }, landed: function () { return redBox().then(function (x) { W.box = x; return !!x && !x.none && x.n === n; }); } }; };
test.run('the status bar shows the number of reds the stream brings in a red box', 0.4, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([redsStep(3)]))[0] || false;
}, test.limit.slow, { why: 'it publishes the reds and waits for the box' });
test.run('the red box stands right of the two rows', 0.4, async function () {
  const b = W.box;
  const rowsRight = await ev('document.querySelector("#zzA .testicle-rows").getBoundingClientRect().right');
  return (!!b && !b.none && rowsRight > 0 && b.right > rowsRight) || false;
}, test.limit.quick);
test.run('the red box\'s number is double large: 2em, twice the font size of the bar, as its icons are', 0.4, function () {
  const b = W.box;
  return (!!b && !b.none && b.barPx > 0 && Math.abs(b.px - 2 * b.barPx) < 0.5) || false;
}, test.limit.quick);
test.run('the red box is a fixed 3em wide', 0.4, function () {
  const b = W.box;
  return (!!b && !b.none && b.boxPx > 0 && Math.abs(b.w - 3 * b.boxPx) < 1) || false;
}, test.limit.quick);
test.run('a red more in the stream raises the number in the box, with no press', 0.4, async function () {
  if (!W.box || W.box.none) return false;
  return (await W.pub.play([redsStep(4)]))[0] || false;
}, test.limit.slow, { why: 'it publishes the reds and waits for the box' });
test.run('a red less in the stream lowers the number in the box again, with no press', 0.4, async function () {
  if (!W.box || W.box.none) return false;
  return (await W.pub.play([redsStep(3)]))[0] || false;
}, test.limit.slow, { why: 'it publishes the reds and waits for the box' });
test.run('with no reds in the stream the red box is not seen', 0.4, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([{ app: { testicle: { reds: 0 } }, landed: function () { return redBox().then(function (x) { return !!x && x.none === true; }); } }]))[0] || false;
}, test.limit.slow, { why: 'it publishes the reds and waits for the box' });
const ALARM = 'running everything took 2500 ms, past its limit 1000';
const alarmNow = function () { return ev('(function () { var i = document.querySelector("#zzA .testicle-busy"), r = document.querySelectorAll("#zzA .testicle-rows > .testicle-row"); return JSON.stringify({ outline: i ? getComputedStyle(i).outlineStyle + " " + getComputedStyle(i).outlineColor : "", row2: r[1] ? String(r[1].textContent || "").trim() : "" }); }())').then(function (t) { return t ? JSON.parse(t) : null; }); };
const BLUE_BOX = RED_BOX.replace('Number(m[1]) >= 150 && Number(m[2]) <= 110 && Number(m[3]) <= 110', 'Number(m[3]) >= 150 && Number(m[1]) <= 110');
const blueBox = function () { return ev(BLUE_BOX).then(function (t) { return t ? JSON.parse(t) : null; }); };
const colourStep = function (reds, blues) { return { app: { testicle: { reds: reds, blues: blues } }, landed: async function () { const r = await redBox(), b = await blueBox(); W.red = r; W.blue = b; return !!r && !!b && (reds ? r.n === reds : r.none === true) && (blues ? b.n === blues : b.none === true); } }; };
test.run('the cognitive count the stream brings as blues is shown in a blue box, beside the red box and its own number', 0.8, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([colourStep(3, 5)]))[0] || false;
}, test.limit.slow, { why: 'it publishes both counts and waits for the boxes' });
test.run('the red box stands just right of the blue box, at the right edge of the status bar', 0.6, function () {
  const r = W.red, b = W.blue;
  return (!!r && !r.none && !!b && !b.none && r.right - r.w >= b.right - 1 && r.right - r.w - b.right <= r.boxPx && Math.abs(r.barRight - r.right) <= 2) || false;
}, test.limit.quick);
test.run('the blue box is built as the big red one: its number 2em, the box 3em wide', 0.4, function () {
  const b = W.blue;
  return (!!b && !b.none && Math.abs(b.px - 2 * b.barPx) < 0.5 && Math.abs(b.w - 3 * b.boxPx) < 1) || false;
}, test.limit.quick);
test.run('with no blues in the stream the blue box is not seen, and the red box keeps its number', 0.4, async function () {
  if (!W.blue || W.blue.none) return false;
  return (await W.pub.play([colourStep(3, 0)]))[0] || false;
}, test.limit.slow, { why: 'it publishes the counts and waits for the boxes' });
test.run('with blues and no reds only the blue box is seen', 0.4, async function () {
  if (!W.ok) return false;
  const ok = (await W.pub.play([colourStep(0, 2)]))[0];
  await W.pub.play([colourStep(0, 0)]);
  return ok || false;
}, test.limit.slow, { why: 'it publishes the counts and waits for the boxes' });

test.run('a long running path never widens the bar: in a 520 px space it stays 520 px wide, both boxes inside', 0.8, async function () {
  if (!W.ok) return false;
  await ev('(function () { var g = document.createElement("div"); g.id = "zzG"; g.style.cssText = "display:grid;width:520px"; var b = document.createElement("div"); g.appendChild(b); document.body.appendChild(g); window.m_zzG = window.spirit.element.statusBox.create(b); return true; }())');
  const long = Z + 'a/very/long/way/down/to/a/script/with/a/long/name/indeed/'.repeat(3) + 'zzLong.js';
  await W.pub.play([{ app: { testicle: { busy: true, running: running({ suite: long, script: long, tested: 1 }), reds: 1234, blues: 567 } }, landed: function () { return ev('String(document.querySelector("#zzG .testicle-rows").textContent).indexOf("zzLong.js") !== -1').then(function (v) { return v === true; }); } }]);
  const w = await ev('(function () { var g = document.getElementById("zzG").getBoundingClientRect(); var at = function (q) { var r = document.querySelector("#zzG " + q).getBoundingClientRect(); return { w: r.width, right: r.right - g.left }; }; return { bar: at(".testicle-status"), red: at(".testicle-reds"), blue: at(".testicle-blues") }; }())');
  await ev('(function () { window.m_zzG.destroy(); document.getElementById("zzG").remove(); return true; }())');
  await W.pub.play([{ app: { testicle: { busy: false, running: '', reds: 0, blues: 0 } }, landed: function () { return Promise.resolve(true); } }]);
  return (!!w && w.bar.w <= 521 && w.red.right <= 521 && w.blue.right <= 521) || false;
}, test.limit.slow, { why: 'it mounts a second box and publishes a long path' });

test.run('an alarm in the stream is told in the second row, and the run icon takes a red outline', 0.4, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([{ app: { testicle: { alarm: ALARM } }, landed: function () { return alarmNow().then(function (a) { return !!a && a.row2 === ALARM && /solid/.test(a.outline) && /rgb\(2\d\d, 0, 0\)|rgb\(208, 0, 0\)/.test(a.outline); }); } }]))[0] || false;
}, test.limit.slow, { why: 'it publishes the alarm and waits for the box' });
test.run('an empty alarm in the stream takes the words and the outline away', 0.4, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([{ app: { testicle: { alarm: '' } }, landed: function () { return alarmNow().then(function (a) { return !!a && a.row2 !== ALARM && !/solid/.test(a.outline); }); } }]))[0] || false;
}, test.limit.slow, { why: 'it publishes the empty alarm and waits for the box' });
const idleStep = function (n, landed) { return { app: { testicle: { busy: false, running: '', owed: { suites: 0, classifications: n }, leaders: NO_LEADERS } }, landed: landed }; };
const row2 = function () { return rowsNow().then(function (r) { return Array.isArray(r) ? String(r[1]) : ''; }); };
test.run('idle, with scripts waiting to be classified, row 2 says how many: their number first and the word classified', 0.4, async function () {
  if (!W.ok) return false;
  const got = await W.pub.play([idleStep(3, function () { return row2().then(function (t) { return /^3\D/.test(t) && /classif/i.test(t); }); })]);
  return got[0] || false;
}, test.limit.slow, { why: 'it publishes the idle row and waits for the box' });
test.run('as the stream counts the scripts waiting down, row 2 follows it by itself', 0.4, async function () {
  if (!W.ok) return false;
  const got = await W.pub.play([idleStep(2, function () { return row2().then(function (t) { return /^2\D/.test(t) && /classif/i.test(t); }); }), idleStep(1, function () { return row2().then(function (t) { return /^1\D/.test(t) && /classif/i.test(t); }); })]);
  return got.every(Boolean) || false;
}, test.limit.slow, { why: 'it publishes two idle rows and waits for each' });
test.run('idle, with no script waiting, row 2 says classify is finished and shows no number', 0.4, async function () {
  if (!W.ok) return false;
  const got = await W.pub.play([idleStep(0, function () { return row2().then(function (t) { return /classif/i.test(t) && /(finished|done|every script)/i.test(t) && !/^\d/.test(t); }); })]);
  return got[0] || false;
}, test.limit.slow, { why: 'it publishes the idle row and waits for the box' });
test.run('while a classify runs, row 2 still reads the count of the scripts classified so far, not the idle line', 0.4, async function () {
  if (!W.ok) return false;
  const got = await W.pub.play([{ app: { testicle: { busy: true, owed: { suites: 0, classifications: 4 }, running: running({ classifier: CLASSIFIER, total: 5, classified: 1, script: Z + 'zzW1.js' }) } },
    landed: function () { return row2().then(function (t) { return /^1 of 5/.test(t); }); } }]);
  return got[0] || false;
}, test.limit.slow, { why: 'it publishes a running classify and waits for the box' });
test.run('once the box is destroyed, its container is empty', 0.2, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { window.m_zzA.destroy(); return document.getElementById("zzA").innerHTML; }())');
  return r === '' || false;
}, test.limit.quick);
