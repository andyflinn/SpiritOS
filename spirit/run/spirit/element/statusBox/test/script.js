'use strict';

const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const REL = 'spirit/element/statusBox/script.js';
const APP = 'spirit.app.testicle';

const W = {};
const Z = 'spirit/app/testicle/temp/zzBox/';
const CLASSIFIER = 'spirit/testicle/scriptClassify/script.js';
const ev = function (expr) { return W.page.evaluate(expr).catch(function () { return null; }); };
const say = function (t, data) { return W.pub.send({ testicle: t }, data); };
const HANDS = '(function () { window.zz = { icons: [],' +
  ' mount: function () { var b = document.createElement("div"); b.id = "zzA"; b.style.cssText = "width:500px;height:60px"; document.body.appendChild(b);' +
  '   window.m_zzA = window.spirit.element.statusBox.create(b);' +
  '   var note = function () { var i = document.querySelector("#zzA .testicle-busy"), m = document.querySelector("#zzA .testicle-mode");' +
  '     var g = i ? String(i.innerText || i.textContent || "").trim() : ""; if (g && g !== window.zz.icons[window.zz.icons.length - 1]) window.zz.icons.push(g);' +
  '     window.zz.mode = m ? String(m.innerText || m.textContent || "").trim() : ""; };' +
  '   note(); new MutationObserver(note).observe(b, { subtree: true, childList: true, characterData: true }); setInterval(note, 100); return true; },' +
  '}; return true; }())';
const lastIcon = function () { return ev('window.zz.icons[window.zz.icons.length - 1]').then(function (g) { return String(g || ''); }); };
const running = function (o) { return JSON.stringify(o); };
const NO_LEADERS = { test: null, script: null };

test.run('spirit/element/statusBox/script.js exists', 0.2, function () {
  return fs.existsSync(path.join(RUN, REL)) || false;
}, test.limit.quick);
test.run('Chrome is on this machine', 0.2, function () {
  W.chrome = H.findChrome();
  return !!W.chrome || false;
}, test.limit.quick);
test.run('the node testicle provides is there with its DEBUG on and testicle\'s server stood in, answering the mode interactive', 0.2, async function () {
  W.node = await H.providedNode({});
  if (!W.node.up) return false;
  W.stood = await H.standInOn(W.node, APP, { preferences: { preferences: { interactive: true } }, busy: false }, test);
  W.pub = H.publisher(W.node, APP);
  return (W.node.up && W.node.debug && W.stood.up) || false;
}, test.limit.slow, { why: 'it stands testicle\'s server in on the provided node' });
test.run('the test publishes on testicle\'s job through spirit.publish', 0.2, async function () {
  if (!W.node || !W.node.up) return false;
  return (await H.until(function () { return say({ busy: false, running: '' }, { owed: { suites: 0, classifications: 0 }, reds: 0, leaders: NO_LEADERS }); }, H.WAIT)) || false;
}, test.limit.slow, { why: 'it waits for testicle\'s job to stand' });
test.run('a page loads the box by itself and mounts it alone', 0.2, async function () {
  if (!W.chrome || !W.node || !W.node.up) return false;
  W.page = await H.providedPage(W.chrome);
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
  return (await W.pub.play([{ app: { testicle: { busy: false, running: '' } }, data: { leaders: NO_LEADERS }, landed: function () { return lastIcon().then(function (g) { return /🛌/.test(g); }); } }]))[0] || false;
}, test.limit.slow, { why: 'it publishes and waits for the box' });
test.run('while the stream says testicle classifies, the box shows its walking icon', 0.2, async function () {
  if (!W.ok) return false;
  const steps = [1, 2, 3, 4, 5].map(function (n) {
    return { app: { testicle: { busy: true, running: running({ classifier: CLASSIFIER, total: 30, classified: n, script: Z + 'zzC' + n + '.js' }) } }, data: { owed: { suites: 0, classifications: 30 - n } },
      landed: function () { return lastIcon().then(function (g) { return /\u{1F6B6}/u.test(g); }); } };
  });
  const got = await W.pub.play(steps);
  return (got.every(Boolean) && /🚶/.test(await lastIcon())) || false;
}, test.limit.slow, { why: 'it publishes five steps and waits for each' });
test.run('with the stream setting auto the box shows 🤖 by itself, and set back to interactive it shows 🖖', 0.4, async function () {
  if (!W.ok) return false;
  const got = await W.pub.play([
    { app: { testicle: { preferences: { interactive: false } } }, landed: function () { return ev('window.zz.mode').then(function (m) { return m === '🤖'; }); } },
    { app: { testicle: { preferences: { interactive: true } } }, landed: function () { return ev('window.zz.mode').then(function (m) { return m === '🖖'; }); } },
  ]);
  return got.every(Boolean) || false;
}, test.limit.slow, { why: 'it publishes the mode twice and waits for the box' });
const RED_BOX = '(function () { var b = document.getElementById("zzA"); if (!b) return null; var bar = b.getBoundingClientRect();' +
  ' var red = function (c) { var m = /rgba?\\((\\d+), (\\d+), (\\d+)(?:, ([\\d.]+))?\\)/.exec(c || ""); return !!m && (m[4] === undefined || Number(m[4]) > 0) && Number(m[1]) >= 150 && Number(m[2]) <= 110 && Number(m[3]) <= 110; };' +
    ' var hit = Array.prototype.filter.call(b.querySelectorAll("*"), function (e) { if (e.children.length) return false; var t = String(e.textContent || "").trim(); if (!/^\\d+$/.test(t)) return false;' +
  '   if (!e.getClientRects().length) return false; var c = getComputedStyle(e); if (c.visibility === "hidden" || c.opacity === "0") return false;' +
  '   for (var x = e; x && x !== b; x = x.parentElement) { var s = getComputedStyle(x); if (red(s.color) || red(s.backgroundColor)) return true; } return false; })[0];' +
  ' if (!hit) return JSON.stringify({ none: true });' +
  ' var box = hit; for (var x = hit; x && x !== b; x = x.parentElement) { var s = getComputedStyle(x); if (red(s.backgroundColor) || red(s.borderTopColor) && parseFloat(s.borderTopWidth) > 0) box = x; }' +
  ' var r = box.getBoundingClientRect(); var sb = box.parentElement && box.parentElement !== b ? box.parentElement : b; var sr = sb.getBoundingClientRect(), sc = getComputedStyle(sb);' +
  ' var inner = sr.right - parseFloat(sc.paddingRight) - parseFloat(sc.borderRightWidth); return JSON.stringify({ n: Number(String(hit.textContent).trim()), right: r.right, barRight: inner, px: parseFloat(getComputedStyle(hit).fontSize), barPx: parseFloat(getComputedStyle(b).fontSize), w: r.width, hw: hit.getBoundingClientRect().width, boxPx: parseFloat(getComputedStyle(box).fontSize) }); }())';
const redBox = function () { return ev(RED_BOX).then(function (t) { return t ? JSON.parse(t) : null; }); };
const redsStep = function (n) { return { data: { reds: n }, landed: function () { return redBox().then(function (x) { W.box = x; return !!x && !x.none && x.n === n; }); } }; };
test.run('the status bar shows the number of reds the stream brings in a red box', 0.4, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([redsStep(3)]))[0] || false;
}, test.limit.slow, { why: 'it publishes the reds and waits for the box' });
test.run('the red box stands right of the icons', 0.4, async function () {
  const b = W.box;
  const iconsRight = await ev('document.querySelector("#zzA .testicle-icons").getBoundingClientRect().right');
  return (!!b && !b.none && iconsRight > 0 && b.right > iconsRight) || false;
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
test.run('a count of five digits stands whole in the red box, which stays 3em wide', 0.6, async function () {
  if (!W.box || W.box.none) return false;
  const fits = (await W.pub.play([redsStep(98765)]))[0];
  const b = W.box;
  const whole = !!fits && !!b && b.hw <= b.w + 0.5 && Math.abs(b.w - 3 * b.boxPx) < 1;
  await W.pub.play([redsStep(3)]);
  return whole || false;
}, test.limit.slow, { why: 'it publishes the reds and waits for the box' });
test.run('with no reds in the stream the red box is not seen', 0.4, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([{ data: { reds: 0 }, landed: function () { return redBox().then(function (x) { return !!x && x.none === true; }); } }]))[0] || false;
}, test.limit.slow, { why: 'it publishes the reds and waits for the box' });
const ALARM = 'running everything took 2500 ms, past its limit 1000';
const BLUE_BOX = RED_BOX.replace('Number(m[1]) >= 150 && Number(m[2]) <= 110 && Number(m[3]) <= 110', 'Number(m[3]) >= 150 && Number(m[1]) <= 110');
const blueBox = function () { return ev(BLUE_BOX).then(function (t) { return t ? JSON.parse(t) : null; }); };
const colourStep = function (reds, blues) { return { data: { reds: reds, blues: blues }, landed: async function () { const r = await redBox(), b = await blueBox(); W.red = r; W.blue = b; return !!r && !!b && (reds ? r.n === reds : r.none === true) && (blues ? b.n === blues : b.none === true); } }; };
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

test.run('big counts never widen the bar: in a 520 px space it stays 520 px wide, both boxes inside', 0.8, async function () {
  if (!W.ok) return false;
  await ev('(function () { var g = document.createElement("div"); g.id = "zzG"; g.style.cssText = "display:grid;width:520px"; var b = document.createElement("div"); g.appendChild(b); document.body.appendChild(g); window.m_zzG = window.spirit.element.statusBox.create(b); return true; }())');
  const long = Z + 'a/very/long/way/down/to/a/script/with/a/long/name/indeed/'.repeat(3) + 'zzLong.js';
  await W.pub.play([{ app: { testicle: { busy: true, running: running({ suite: long, script: long, tested: 1 }) } }, data: { reds: 1234, blues: 567 }, landed: function () { return ev('String(document.querySelector("#zzG .testicle-reds").textContent) === "1234"').then(function (v) { return v === true; }); } }]);
  const w = await ev('(function () { var g = document.getElementById("zzG").getBoundingClientRect(); var at = function (q) { var r = document.querySelector("#zzG " + q).getBoundingClientRect(); return { w: r.width, right: r.right - g.left }; }; return { bar: at(".testicle-status"), red: at(".testicle-reds"), blue: at(".testicle-blues") }; }())');
  await ev('(function () { window.m_zzG.destroy(); document.getElementById("zzG").remove(); return true; }())');
  await W.pub.play([{ app: { testicle: { busy: false, running: '' } }, data: { reds: 0, blues: 0 }, landed: function () { return Promise.resolve(true); } }]);
  return (!!w && w.bar.w <= 521 && w.red.right <= 521 && w.blue.right <= 521) || false;
}, test.limit.slow, { why: 'it mounts a second box and publishes a long path' });

const JOBS = { run: ['spirit.app.testicle.job.run', '▶️', /run/i], classify: ['spirit.app.testicle.job.classify', '🧮', /classify/i], gaps: ['spirit.app.testicle.cognitive.job.gaps', '🔎', /gaps/i], publishdata: ['spirit.app.testicle.job.publishdata', '📝', /publish/i] };
const feedJob = function (name, status) {
  const row = { id: JOBS[name][0], status: status || 'running', updatedAt: Date.now(), app: { job: { state: status === 'completed' ? 'done' : 'progress' } } };
  return ev('Promise.resolve(window.spirit.requireScript("spirit/client/script.js")).then(function (m) { m.takeJob(' + JSON.stringify(row) + '); ' + (status === 'completed' ? '' : 'm.takeJob(' + JSON.stringify({ id: row.id, alive: true }) + '); ') + 'return true; })').then(function (v) { return v === true; });
};
const JOB_ICONS = '(function () { return JSON.stringify(Array.prototype.map.call(document.querySelectorAll("#zzA [data-job]"), function (e) { return { job: e.getAttribute("data-job"), text: String(e.textContent || "").trim(), title: String(e.title || ""), size: parseFloat(getComputedStyle(e).fontSize), left: e.getBoundingClientRect().left, centre: (e.getBoundingClientRect().top + e.getBoundingClientRect().bottom) / 2 }; })); }())';
const jobIcons = function () { return ev(JOB_ICONS).then(function (s) { return s ? JSON.parse(s) : null; }); };
const jobIconsAre = function (names) { const want = JSON.stringify(names.map(function (n) { return JOBS[n][0]; }).sort()); return ev('new Promise(function (r) { var box = document.getElementById("zzA"); var ok = function () { return JSON.stringify(Array.prototype.map.call(box.querySelectorAll("[data-job]"), function (e) { return e.getAttribute("data-job"); }).sort()) === ' + JSON.stringify(want) + '; }; if (ok()) { r(true); return; } var o = new MutationObserver(function () { if (ok()) { o.disconnect(); r(true); } }); o.observe(box, { subtree: true, childList: true, attributes: true }); })').then(function (v) { return v === true; }); };
test.run('the whole status block is one shared bubble holding the icons, and its icons stand in a block on the left', 0.4, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { var s = document.querySelector("#zzA .testicle-status"); var ic = s && s.querySelector(".testicle-icons"); if (!ic) return false; return s.classList.contains("shell-bubble") && !!ic.querySelector(".testicle-mode") && !!ic.querySelector(".testicle-busy") && ic.getBoundingClientRect().left - s.getBoundingClientRect().left < 40; }())');
  return r === true || false;
}, test.limit.quick);
test.run('with no job running the bar shows no job icon', 0.4, async function () {
  if (!W.ok) return false;
  const l = await jobIcons();
  return (Array.isArray(l) && l.length === 0) || false;
}, test.limit.quick);
test.run('a running Run job shows one large icon, the manifest icon of Run, with a title naming the job', 0.8, async function () {
  if (!W.ok || !(await feedJob('run'))) return false;
  if (!(await jobIconsAre(['run']))) return false;
  const x = (await jobIcons())[0];
  return (x.text === JOBS.run[1] && JOBS.run[2].test(x.title)) || false;
}, test.limit.slow, { why: 'it feeds a job row and waits for the icon' });
test.run('a running classify job shows 🧮 titled classify, a running gaps job 🔎 titled gaps, a running publishdata job 📝 titled publish, each once, beside the Run icon', 0.8, async function () {
  if (!W.ok) return false;
  const shows = async function (names) {
    if (!(await jobIconsAre(names))) return false;
    const l = await jobIcons();
    return names.every(function (n) { const x = l.filter(function (y) { return y.job === JOBS[n][0]; }); return x.length === 1 && x[0].text === JOBS[n][1] && JOBS[n][2].test(x[0].title); });
  };
  if (!(await feedJob('run')) || !(await feedJob('gaps'))) return false;
  if (!(await shows(['run', 'gaps']))) return false;
  if (!(await feedJob('run', 'completed'))) return false;
  for (const n of ['classify', 'gaps']) if (!(await feedJob(n))) return false;
  if (!(await shows(['classify', 'gaps']))) return false;
  for (const n of ['classify', 'gaps']) if (!(await feedJob(n, 'completed'))) return false;
  if (!(await feedJob('publishdata'))) return false;
  return !!(await shows(['publishdata'])) || false;
}, test.limit.slow, { why: 'it feeds the job rows in the states that occur, testicle\'s one job beside gaps, then publishdata alone, and waits for the icons each time' });
test.run('the job icons are drawn at 2em, vertically centred in the bar, right of the mode and the busy icons', 0.8, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { var b = document.getElementById("zzA"), f = parseFloat(getComputedStyle(b).fontSize), m = b.querySelector(".testicle-mode").getBoundingClientRect(), i = b.querySelector(".testicle-busy").getBoundingClientRect(), s = b.querySelector(".testicle-status").getBoundingClientRect(); var js = Array.prototype.slice.call(b.querySelectorAll("[data-job]")); if (!js.length) return false; return js.every(function (e) { var q = e.getBoundingClientRect(); return Math.abs(parseFloat(getComputedStyle(e).fontSize) - 2 * f) < 0.5 && q.left >= m.right - 1 && q.left >= i.right - 1 && Math.abs((q.top + q.bottom) / 2 - (s.top + s.bottom) / 2) <= 4; }); }())');
  return r === true || false;
}, test.limit.quick);
test.run('a job that ends takes its icon away, the others stay', 0.8, async function () {
  if (!W.ok) return false;
  if (!(await feedJob('publishdata', 'completed'))) return false;
  for (const n of ['run', 'gaps']) if (!(await feedJob(n))) return false;
  if (!(await jobIconsAre(['run', 'gaps']))) return false;
  if (!(await feedJob('gaps', 'completed')) || !(await feedJob('run'))) return false;
  if (!(await jobIconsAre(['run']))) return false;
  if (!(await feedJob('run', 'completed'))) return false;
  return !!(await jobIconsAre([])) || false;
}, test.limit.slow, { why: 'it feeds ended job rows and waits for the icons to go' });
const COUNT_AT = function (sel) { return ev('(function () { var e = document.querySelector("#zzA ' + sel + '"); if (!e) return null; var q = e.getBoundingClientRect(); return JSON.stringify({ text: String(e.textContent || "").trim(), title: String(e.title || ""), left: q.left, right: q.right, shown: q.width > 0 && getComputedStyle(e).visibility !== "hidden" }); }())').then(function (s) { return s ? JSON.parse(s) : null; }); };
const countsStep = function (cls, owed, want) { return { data: { owed: { classifications: cls, suites: owed }, reds: 5, blues: 6 }, landed: function () { return COUNT_AT('[data-unclassified]').then(function (u) { return COUNT_AT('[data-needrun]').then(function (n) { return !!u && !!n && u.text === String(cls) && n.text === String(owed); }); }); } }; };
test.run('the right side shows the unclassified count and the need running count, the stream\'s, each titled with its words', 0.8, async function () {
  if (!W.ok) return false;
  if (!(await W.pub.play([countsStep(7, 3)]))[0]) return false;
  const u = await COUNT_AT('[data-unclassified]'), n = await COUNT_AT('[data-needrun]');
  return (!!u && !!n && u.shown && n.shown && /classif/i.test(u.title) && /run/i.test(n.title)) || false;
}, test.limit.slow, { why: 'it publishes the counts and waits for the box' });
test.run('right to left the bar ends with red, blue, need running, unclassified, and the counts stand right of the job icons', 0.8, async function () {
  if (!W.ok) return false;
  const u = await COUNT_AT('[data-unclassified]'), n = await COUNT_AT('[data-needrun]'), b = await COUNT_AT('.testicle-blues'), r = await COUNT_AT('.testicle-reds');
  const ic = await ev('document.querySelector("#zzA .testicle-icons").getBoundingClientRect().right');
  return (!!u && !!n && !!b && !!r && u.right <= n.left + 1 && n.right <= b.left + 1 && b.right <= r.left + 1 && u.left >= ic - 1) || false;
}, test.limit.quick);
test.run('the counts follow the stream by themselves: new numbers replace the old, no press', 0.8, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([countsStep(9, 4), countsStep(0, 0)])).every(Boolean) || false;
}, test.limit.slow, { why: 'it publishes two counts and waits for each' });
const ALARM_NOW = function () { return ev('(function () { var i = document.querySelector("#zzA .testicle-busy"); return i ? JSON.stringify({ outline: getComputedStyle(i).outlineStyle + " " + getComputedStyle(i).outlineColor, title: String(i.title || "") }) : null; }())').then(function (t) { return t ? JSON.parse(t) : null; }); };
test.run('an alarm in the stream puts a red outline on the busy icon and its words in the icon\'s title', 0.4, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([{ app: { testicle: { alarm: ALARM } }, landed: function () { return ALARM_NOW().then(function (a) { return !!a && a.title.indexOf(ALARM) !== -1 && /solid/.test(a.outline) && /rgb\(2\d\d, 0, 0\)|rgb\(208, 0, 0\)/.test(a.outline); }); } }]))[0] || false;
}, test.limit.slow, { why: 'it publishes the alarm and waits for the box' });
test.run('an empty alarm in the stream takes the words and the outline away', 0.4, async function () {
  if (!W.ok) return false;
  return (await W.pub.play([{ app: { testicle: { alarm: '' } }, landed: function () { return ALARM_NOW().then(function (a) { return !!a && a.title.indexOf(ALARM) === -1 && !/solid/.test(a.outline); }); } }]))[0] || false;
}, test.limit.slow, { why: 'it publishes the empty alarm and waits for the box' });
test.run('once the box is destroyed, its container is empty', 0.2, async function () {
  if (!W.ok) return false;
  const r = await ev('(function () { window.m_zzA.destroy(); return document.getElementById("zzA").innerHTML; }())');
  return r === '' || false;
}, test.limit.quick);
