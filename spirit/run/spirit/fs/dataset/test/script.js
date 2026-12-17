'use strict';
require('../../../script.js');


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const PLANTER = LOADER.requireScript('spirit/testicle/planter/script.js');
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');

function code(rel) { let t = ''; try { t = fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }

const W = {};
test.after(async function () {
  try { if (W.kid) W.kid.kill(); } catch (e) {  }
  try { if (W.node) await W.node.release(); } catch (e) {  }
  try { if (W.node) H.freeTree(W.node); } catch (e) {  }
});

const OLD_SHAPE = 'spirit/zzoldshape';
function plantOldShape(run) {
  const d = path.join(run, 'spirit', 'zzoldshape');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'api.js'), "'use strict';\nmodule.exports = { verbs: {} };\n");
  fs.writeFileSync(path.join(d, 'data.js'), "'use strict';\nmodule.exports = {};\n");
}
const ASKED = ['spirit/app/desk', 'spirit/app/testicle', 'spirit/app/job', 'spirit/fs', OLD_SHAPE, 'spirit/app/desk/server/script.js', 'spirit/zzfsflag', 'spirit/server/script.js', 'spirit/state'];
function caller() {
  const script = [
    "require('./spirit/script.js');",
    "const asked = " + JSON.stringify(ASKED) + ";",
    "Promise.resolve(spirit.requireScript('spirit/fs/dataset/script.js')).then(function () {",
    "  setInterval(function () {",
    "    let rows = null, ready = false;",
    "    try { const V = spirit.client.viewAt('spirit.fs'); const b = V.branch('files') || {}; ready = V.ready('files') === true; rows = {}; asked.forEach(function (p) { rows[p] = b[p] || null; }); rows.count = Object.keys(b).length; } catch (e) { rows = null; }",
    "    process.stdout.write(JSON.stringify({ ready: ready, rows: rows }) + '\\n');",
    "  }, 500);",
    "});",
  ].join('\n');
  const kid = spawn(process.execPath, ['-e', script], { cwd: W.node.run, stdio: ['ignore', 'pipe', 'ignore'] });
  W.last = null;
  let buf = '';
  kid.stdout.on('data', function (d) {
    buf += String(d);
    const lines = buf.split('\n'); buf = lines.pop();
    lines.forEach(function (l) { try { W.last = JSON.parse(l); } catch (e) {  } });
  });
  return kid;
}
const row = function (p) { return W.last && W.last.rows ? W.last.rows[p] : null; };
const until = async function (fn, ms) { for (let i = 0; i < ms / 50; i++) { if (fn()) return true; await H.sleep(50); } return !!fn(); };

test.run('spirit/fs/dataset/script.js exists', 0.2, function () {
  return fs.existsSync(path.join(RUN, 'spirit', 'fs', 'dataset', 'script.js')) || false;
}, test.limit.quick);
test.run('a scratch node comes up', 0.2, async function () {
  W.node = await H.providedNode({ before: PLANTER.planted(plantOldShape, test) });
  return (!!W.node && W.node.up) || false;
}, test.limit.slow, { why: 'it starts a scratch node' });
const up = function () { return !!W.node && W.node.up; };

test.run('a child process that requires spirit/fs/dataset/script.js alone holds the whole tree in the spirit.fs branch of spirit.client, marked complete', 0.4, async function () {
  if (!up()) return false;
  W.kid = caller();
  const whole = await until(function () { return !!W.last && W.last.ready && W.last.rows && W.last.rows.count > 100; }, 30000);
  return whole || false;
}, test.limit.slow, { why: 'it waits for a child process to hold the tree' });

test.run('spirit/app/testicle, holding script.js, client/script.js and manifest.json, is a row with app true and branch true, and no api field', 0.4, function () {
  const r = row('spirit/app/testicle');
  return (!!r && r.app === true && r.branch === true && !('api' in r)) || false;
}, test.limit.quick);
test.run('spirit/app/desk, holding manifest.json, is a row with app true', 0.4, function () {
  const r = row('spirit/app/desk');
  return (!!r && r.app === true) || false;
}, test.limit.quick);
test.run('spirit/fs, holding script.js and client/script.js and no manifest, is a row with branch true and app false, and no api field', 0.4, function () {
  const r = row('spirit/fs');
  return (!!r && r.branch === true && !('api' in r) && r.app === false) || false;
}, test.limit.quick);
test.run('a folder holding api.js and data.js, no script.js and no manifest, is a row with branch false and app false, and no api field (goal/G49.38: the api mark went)', 0.4, function () {
  const r = row(OLD_SHAPE);
  return (!!r && !('api' in r) && r.branch === false && r.app === false) || false;
}, test.limit.quick);
test.run('spirit/app/job, holding manifest.json and no job.js, is a row with app true', 0.4, function () {
  const r = row('spirit/app/job');
  return (!!r && r.app === true) || false;
}, test.limit.quick);
test.run('a file, spirit/app/desk/server/script.js, is a row with app false and no api field', 0.4, function () {
  const r = row('spirit/app/desk/server/script.js');
  return (!!r && !('api' in r) && r.app === false) || false;
}, test.limit.quick);
test.run("a folder that gains script.js and client/script.js turns branch true in the caller's dataset", 0.4, async function () {
  if (!up() || !W.kid) return false;
  const dir = path.join(W.node.run, 'spirit', 'zzfsflag');
  fs.mkdirSync(path.join(dir, 'client'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nmodule.exports = { verbs: {} };\n");
  fs.writeFileSync(path.join(dir, 'client', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  W.dir = dir;
  const on = await until(function () { const r = row('spirit/zzfsflag'); return !!r && r.branch === true; }, 15000);
  return on || false;
}, test.limit.slow, { why: 'it waits for the watcher to see the new files' });
test.run('the same folder losing its client/script.js turns branch false again', 0.4, async function () {
  if (!W.dir) return false;
  fs.rmSync(path.join(W.dir, 'client', 'script.js'), { force: true });
  const off = await until(function () { const r = row('spirit/zzfsflag'); return !!r && r.branch === false; }, 15000);
  return off || false;
}, test.limit.slow, { why: 'it waits for the watcher to see the file gone' });

test.run('job.js keeps no tree of its own: no fsTree in its code', 0.4, function () {
  const c = code('spirit/job/engine/script.js');
  return (c !== '' && !/\bfsTree\b/.test(c)) || false;
}, test.limit.quick);
test.run('spirit.js knows nothing of fs streaming: it names neither followStream, spirit/fs/client/script.js nor spirit/fs/dataset/script.js', 0.4, function () {
  const c = code('spirit/script.js');
  return (c !== '' && !/followStream|spirit\/fs\/client\/script\.js|spirit\/fs\/dataset\/script\.js/.test(c)) || false;
}, test.limit.quick);

test.run('a node process\'s dataset holds spirit/server/script.js', 0.2, async function () {
  if (!up() || !W.kid) return false;
  return (await until(function () { return !!row('spirit/server/script.js'); }, 10000)) || false;
}, test.limit.slow, { why: 'it waits for the child processs dataset row' });
test.run('a node process\'s dataset holds the node\'s own state folder, spirit/state', 0.2, async function () {
  if (!up() || !W.kid) return false;
  return (await until(function () { return !!row('spirit/state'); }, 10000)) || false;
}, test.limit.slow, { why: 'it waits for the child process dataset row' });
const P = {};
test.after(function () { try { if (P.chrome && P.chrome.kid) P.chrome.kid.kill(); } catch (e) {  } });
const PAGE_ROWS = "(function () { try { var V = window.spirit.client.viewAt('spirit.fs'); var b = V.branch('files') || {}; return JSON.stringify({ ready: V.ready('files') === true, count: Object.keys(b).length, desk: !!b['spirit/app/desk/element/script.js'], server: !!b['spirit/server/script.js'], state: Object.keys(b).some(function (k) { return k === 'spirit/state' || k.indexOf('spirit/state/') === 0; }) }); } catch (e) { return 'null'; } })()";
async function pageRows() { try { return JSON.parse(await P.chrome.evaluate(PAGE_ROWS)); } catch (e) { return null; } }
test.run('a page on the node holds the whole servable tree in the spirit.fs branch of its spirit.client', 0.4, async function () {
  if (!up()) return false;
  P.chrome = await H.providedPage(H.findChrome());
  if (!P.chrome || P.chrome.error) return false;
  await P.chrome.send('Page.navigate', { url: W.node.base + '/' });
  await H.until(function () { return P.chrome.evaluate('!!(window.spirit && window.spirit.readyPromise)'); }, 10000);
  await P.chrome.evaluate("window.spirit && window.spirit.readyPromise ? window.spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/fs/script.js'); }).then(function () { return true; }, function () { return true; }) : false");
  for (let i = 0; i < 200; i++) { P.rows = await pageRows(); if (P.rows && P.rows.ready && P.rows.desk) break; await H.sleep(50); }
  return (!!P.rows && P.rows.ready && P.rows.desk && P.rows.count > 100) || false;
}, test.limit.slow, { why: 'it opens a page in Chrome and waits for the tree' });
test.run('a page\'s dataset holds spirit/server/script.js, as everything that is on github', 0.2, function () {
  return (!!P.rows && P.rows.ready && P.rows.desk && P.rows.server === true) || false;
}, test.limit.quick);
test.run('a page\'s dataset holds nothing of spirit/state', 0.2, function () {
  return (!!P.rows && P.rows.ready && P.rows.desk && P.rows.state === false) || false;
}, test.limit.quick);
