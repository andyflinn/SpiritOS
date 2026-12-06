'use strict';
require('../../../../script.js');

// spirit/run/spirit/app/chat/server/test/script.js
// The tests of spirit/app/chat/server/script.js, and of no other module (spec: ./script.md; goal/G43.31). The box: "chat.json:
// identity icon 💬, label "Chat", not intrinsic; shell.mount true, with a tile; node.mount true, because the server runs on
// the node (Andy: "app icon remains the same. manifest shows node:mount AND shell:mount")", and "chat.js is the one file the
// node and the page load (Andy: "chat.js splits between browser and node.... the usual pattern"). In node it requires
// chat/server/server.js. On a page it brings element.js and draws it." (since goal/G49.33: engine/script.js and element/script.js). Its json and code read from the disc; then a scratch node of
// its own, the app switched on: the process the node runs for it, and its tile in a real Chrome, opened as a user opens it.
// One test.run per test (goal/G47.2).

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const APP = path.join(RUN, 'spirit', 'app', 'chat');

function json(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
function code(f) { try { return fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); } catch (e) { return ''; } }

// What the tests make, for the tests after them.
const X = { own: null, id: {}, src: '', node: null, call: null, page: null, TILE: '' };
test.after(function () {
  const page = X.page, node = X.node;
  if (page && page.kid) page.kid.kill();
  if (node && node.child) node.child.kill();
  try { if (page && page.profile) fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) { /* left */ }
  try { if (node && node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) { /* left */ }
});

// ── its manifest.json, flat (goal/G49.33; goal/G49.29, box v15: icon, label, intrinsic, remote; what kind of app it is, its folders say) ──
test.run('spirit/app/chat/manifest.json is there', 0.2, function () {
  X.own = json(path.join(APP, 'manifest.json'));
  X.id = X.own || {};
  return X.own ? true : false;
}, test.limit.quick);
// WHICH ICON IS ANDY'S, AND IT CHANGES (goal/G47.1, Andy: "I'm not sure if it's worth testing for specific icons.. hey will
// only settle slowly over the next while...", then "yes" to keeping 'it has an icon' and dropping which one).
test.run('it has an icon', 0.2, function () { return typeof X.id.icon === 'string' && X.id.icon.trim() !== '' ? true : false; }, test.limit.quick);
test.run('its label is Chat', 0.2, function () { return X.id.label === 'Chat' ? true : false; }, test.limit.quick);
test.run('it is not intrinsic', 0.2, function () { return !!X.own && X.id.intrinsic !== true ? true : false; }, test.limit.quick);
// "manifest shows node:mount AND shell:mount" (Andy, of the old format): in the new one its folders say both (spirit.appParts).
const PARTS = SPIRIT.appParts('spirit/app/chat');
const isPart = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
test.run('its face is element/script.js, so the shell mounts it', 0.2, function () {
  return !!X.own && isPart(PARTS.face) && !('shell' in X.own) ? true : false;
}, test.limit.quick);
test.run('its server is server/script.js, with its interface and client, so the node runs it', 0.2, function () {
  const has = function (rel) { return isPart(rel); };
  const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
  return !!X.own && isPart(PARTS.server) && isPart(PARTS.script) && isPart(PARTS.client) && !('node' in X.own) && SPIRIT.isAppPath('spirit/app/chat', has, read) === true ? true : false;
}, test.limit.quick);

// Since goal/G43.32 a page loads the main element itself (rule 4), and the server script is the node's alone.
// ── server/script.js: the node's script; element/script.js: the page's (goal/G43.32, rule 4; goal/G49.33) ──
test.run('server/script.js loads chat\'s engine, spirit/app/chat/engine/script.js, for the node', 0.2, function () {
  X.src = code(path.join(APP, 'server', 'script.js'));
  // goal/G49.33: server/server.js --> engine/script.js, chat.js --> server/script.js.
  return (/spirit\/app\/chat\/engine\/script\.js/).test(X.src) ? true : false;
}, test.limit.quick);
test.run('element/script.js stands for a page, and server/script.js does not load it', 0.2, function () {
  return fs.existsSync(path.join(APP, 'element', 'script.js')) && !/element\.js/.test(X.src) ? true : false;
}, test.limit.quick);
test.run('server/script.js draws nothing itself', 0.2, function () {
  return X.src !== '' && !/innerHTML|activateApp/.test(X.src) ? true : false;
}, test.limit.quick);

// ── switched on, the node runs server/script.js, which serves the branch spirit.app.chat, its id (goal/G49.19) ──
test.run('its server answers spirit.app.chat.chats.search', 0.2, async function () {
  const node = X.node = await H.scratchNode();
  if (!node.up || !node.root) return false;
  X.call = async function (name, args) {
    const r = await fetch(node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    const t = await r.text(); let b = null; try { b = JSON.parse(t); } catch (e) { b = null; }
    return { status: r.status, body: b, text: t };
  };
  await X.call('spirit.app.active', { key: 'spirit.app.chat', active: true });
  const up = await H.until(function () { return X.call('spirit.app.chat.chats.search', {}).then(function (r) { return r.status === 200; }); }, 40000);
  return up ? true : false;
}, test.limit.slow, { why: 'it starts a scratch node and asks its chat server' });
// THE JOB AS THE STREAM CARRIES IT, data included (goal/G49.52: job get no longer gives a job's data, only publish and subscribe carry what a process
// puts out): the snapshot the node's stream opens with, and the events that follow it for a moment, merged for the job asked.
const jobOf = async function () {
  const ctl = new AbortController();
  let job = null;
  let text = '';
  try {
    const r = await fetch(X.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }), signal: ctl.signal });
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
    if (kind === 'snapshot' && d && Array.isArray(d.jobs)) d.jobs.forEach(function (j) { if (j && j.id === 'spirit.app.chat') job = Object.assign({}, job || {}, j); });
    if (kind === 'job-updated' && d && d.id === 'spirit.app.chat') job = Object.assign({}, job || {}, d);
  });
  return job || {};
};
if (process.platform === 'linux') {
  test.run('the process the node runs for it is spirit/app/chat/server/script.js', 0.2, async function () {
    if (!X.call) return false;
    const job = await jobOf();
    const pid = Number((job.data && job.data.pid) || job.pid || 0);
    let cmd = '';
    try { cmd = pid ? fs.readFileSync('/proc/' + pid + '/cmdline', 'utf8').split('\0').join(' ') : ''; } catch (e) { cmd = ''; }
    return (/spirit\/app\/chat\/server\/script\.js/).test(cmd) ? true : false;
  }, test.limit.quick);
} else {
  test.run('the job the node runs for it names spirit/app/chat/server/script.js', 0.2, async function () {
    if (!X.call) return false;
    const job = await jobOf();
    return (/spirit(\/|\\\\)app(\/|\\\\)chat(\/|\\\\)server(\/|\\\\)script\.js/).test(JSON.stringify(job)) ? true : false;
  }, test.limit.quick);
}

// ── its tile opens it, as a user opens it ──
test.run('the app selector\'s tiles are drawn on a page', 0.2, async function () {
  if (!X.call) return false;
  const chrome = H.findChrome();
  if (!chrome) return false;
  const page = X.page = await H.chromePage(chrome);
  if (!page || page.error) { X.page = page && page.kid ? page : null; return false; }
  await page.send('Page.navigate', { url: X.node.base + '/' });
  await H.until(function () { return page.evaluate('!!(window.spirit && window.spirit.readyPromise)').then(Boolean); }, H.WAIT);
  const tiles = await page.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/element/script.js"); }).then(function (E) { window.pageErrors = []; window.addEventListener("error", function (e) { window.pageErrors.push(true); }); var c = document.createElement("div"); c.id = "faces"; c.style.cssText = "position:fixed;left:0;top:0;width:1200px;height:760px;display:flex;flex-direction:column;background:#111;z-index:9"; document.body.appendChild(c); window.fsel = E.create(c, { face: "tiles" }); if (window.fsel.parentNode !== c) c.appendChild(window.fsel); return "made"; }, function () { return null; })');
  X.TILE = 'Array.prototype.filter.call(document.querySelectorAll("#faces .app-icon"), function (t) { return t.offsetParent !== null && String(t.textContent).indexOf("Chat") !== -1; })[0]';
  return tiles === 'made' ? true : false;
}, test.limit.slow, { why: 'it opens a page in Chrome and waits for the tiles' });
test.run('Chat has a tile, switched on', 0.2, async function () {
  const page = X.page;
  if (!page || !X.TILE) return false;
  return await H.until(function () { return page.evaluate('!!' + X.TILE); }, 10000) ? true : false;
}, test.limit.quick);
test.run('its tile shows 💬', 0.2, async function () {
  const page = X.page;
  if (!page || !X.TILE) return false;
  return await page.evaluate('(function () { var t = ' + X.TILE + '; return !!t && t.textContent.indexOf("💬") !== -1; }())')
    ? true : false;
}, test.limit.quick);
test.run('its tile opens the chat, with its input there', 0.2, async function () {
  const page = X.page;
  if (!page || !X.TILE) return false;
  await page.evaluate('(function () { var t = ' + X.TILE + '; if (t) t.click(); return !!t; }())');
  return await H.until(function () { return page.evaluate('(function () { var l = Array.prototype.filter.call(document.querySelectorAll("#faces .app-container"), function (c) { return c.offsetParent !== null; }).pop(); return !!l && Array.prototype.some.call(l.querySelectorAll("textarea"), function (t) { return /Enter sends/.test(t.getAttribute("placeholder") || ""); }); }())'); }, 15000)
    ? true : false;
}, test.limit.quick);
test.run('the page threw nothing', 0.2, async function () {
  const page = X.page;
  if (!page || !X.TILE) return false;
  const errs = JSON.parse(await page.evaluate('JSON.stringify(window.pageErrors || [])'));
  return errs.length === 0 ? true : false;
}, test.limit.quick);
