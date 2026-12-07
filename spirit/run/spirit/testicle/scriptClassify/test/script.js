'use strict';
const SPIRIT = require('../../../script.js');

// spirit/run/spirit/testicle/scriptClassify/test/script.js
// The test of spirit/testicle/scriptClassify/script.js, the classifier, and of no other module (spec: ./script.md). Run as
// testicle runs it, a process of its own handed a list of scripts, it loads each on the node and in a page and reports, per
// script, its one test "it loads, so it can be classified", and tells testicle the class of each it could classify.
//
// HOW IT IS TRIED (testReport's test's way, spirit/testicle/testReport/test/script.js): a lab tree (headLessChrome's
// scratchTree) holding this tree's classifier, three planted scripts (one for the node, one for a page, one that fails to
// load) and one more it is not handed. Its environment.json names the port of a stand-in node this test stands up, which
// keeps every report it is sent; testicle's interface is read from disc, never asked of the node (goal/G49.41, goal/G49.45). The classifier boots its own
// scratch node and Chrome, as it does when nothing is handed. Neither Andy's node nor an agent's is touched.

const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn } = require('child_process');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');

const SUBJECT = 'spirit/testicle/scriptClassify/script.js';
const OWN = [SUBJECT, 'spirit/testicle/scriptClassify/nodeLoad/script.js'];
// The classifier's one test, its title and severity (its spec: "titled it loads, so it can be classified, severity 0.8").
const TITLE = 'it loads, so it can be classified';
// The planted scripts (zz: planted on purpose), each as it is: one that needs the node, one that needs a page, one that throws
// as it loads anywhere, and one the classifier is not handed.
const NODE = 'spirit/zzClassify/nodeSide.js';
const PAGE = 'spirit/zzClassify/pageSide.js';
const BROKEN = 'spirit/zzClassify/broken.js';
const UNHANDED = 'spirit/zzClassify/unhanded.js';
const PLANTED = {};
PLANTED[NODE] = "'use strict';\nconst os = require('os');\nmodule.exports = { cpus: os.cpus().length, pid: process.pid };\n";
PLANTED[PAGE] = "'use strict';\nmodule.exports = { title: window.document.title };\n";
PLANTED[BROKEN] = "'use strict';\nthrow new Error('it fails to load');\n";
PLANTED[UNHANDED] = "'use strict';\nmodule.exports = {};\n";
const HANDED = [NODE, PAGE, BROKEN];

// testicle's branch on the wire is its id, its folder's path in dots (goal/G49.19).
const TESTICLE = 'spirit.app.testicle';
// Each report answered as its verb file describes the reply (goal/G49.42: the caller checks every reply by it).
const rowOf = function (a) { return { key: a.script + '|' + a.suite + '|' + a.test, id: 1, script: a.script, suite: a.suite, test: a.test, current: true, verified: a.verified === true, tested: 1, judged: 'zzhash', suiteHash: 'zzhash', severity: a.severity, ms: 0, limitMs: 0 }; };
const successOf = function (a) { return { script: a.script, suite: a.suite, success: a.success === true }; };
// The stand-in node: its door, /spirit, keeping each report, suite success and class it is
// sent: testicle.result, suite.set and script.set (goal/G49.50, box v2).
function standInNode() {
  const kept = { set: [], success: [], classify: [] };
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () {
      let msg = null;
      try { msg = JSON.parse(body); } catch (e) { msg = null; }
      const send = function (status, obj) { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
      if (req.method !== 'POST' || req.url !== '/spirit' || !msg) return send(404, { ok: false, code: 'not-found' });
      const verb = String(msg.call || '').indexOf(TESTICLE + '.') === 0 ? String(msg.call).slice(TESTICLE.length + 1) : '';
      const row = function () { return Object.assign({}, msg.args); };
      if (verb === 'testicle.result') { kept.set.push(row()); return send(200, rowOf(msg.args)); }
      if (verb === 'suite.set') { kept.success.push(row()); return send(200, successOf(msg.args)); }
      // The script row as spirit/app/testicle/script.set.json describes its reply (goal/G49.42: the caller checks every reply by it,
      // and since goal/G49.45 this stand-in hands no interface of its own, so the one on disc judges).
      if (verb === 'script.set') { const kind = row(); kept.classify.push(kind); return send(200, { name: kind.script, hash: 'zzhash', deleted: false, changed: 0, reClassify: false, browserOnly: kind.browserOnly === true, nodeOnly: kind.nodeOnly === true }); }
      return send(404, { ok: false, code: 'no-such-verb' });
    });
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () { resolve(Object.assign(kept, { port: server.address().port, close: function () { server.close(); } })); });
  });
}

// The classifier run as testicle runs it (spirit/app/testicle/server/script.js launch): its file, the scripts as arguments, the
// run folder its working folder, a message channel, nothing handed (no SPIRIT_ variable), so it boots its own world.
function classify(run, scripts) {
  return new Promise(function (resolve) {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k)) delete env[k]; });
    const kid = spawn(process.execPath, [path.join(run, SUBJECT)].concat(scripts), { cwd: run, env: env, stdio: ['ignore', 'pipe', 'pipe', 'ipc'], windowsHide: true });
    let out = '';
    kid.stdout.on('data', function (c) { out += c; });
    kid.stderr.on('data', function (c) { out += c; });
    const timer = setTimeout(function () { try { kid.kill('SIGKILL'); } catch (e) { /* gone */ } }, test.limit.long - 20000);
    kid.on('close', function (code) { clearTimeout(timer); resolve({ code: code, out: out }); });
  });
}

const W = { node: null, tree: null, ran: null };
test.after(function () {
  try { if (W.node) W.node.close(); } catch (e) { /* closed */ }
  try { if (W.tree) LABH.freeTree(W.tree); } catch (e) { /* freed when this process ends */ }
});
// What the stand-in node kept for one script.
const setsOf = function (rel) { return ((W.node && W.node.set) || []).filter(function (s) { return s && s.script === rel; }); };
const classOf = function (rel) { return ((W.node && W.node.classify) || []).filter(function (c) { return c && c.script === rel; }); };
// Its one test for rel reported once, under its suite and title, at 0.8, verified as want.
const reportedOnce = function (rel, want) {
  const s = setsOf(rel);
  return s.length === 1 && s[0].suite === SUBJECT && s[0].test === TITLE && s[0].severity === 0.8 && s[0].verified === want;
};

test.run('a stand-in node and a lab tree holding the classifier and the planted scripts stand up', 0.2, async function () {
  W.node = await standInNode();
  W.tree = LABH.scratchTree();
  const run = W.tree.run;
  OWN.forEach(function (rel) { fs.mkdirSync(path.dirname(path.join(run, rel)), { recursive: true }); fs.copyFileSync(path.join(RUN, rel), path.join(run, rel)); });
  Object.keys(PLANTED).forEach(function (rel) { fs.mkdirSync(path.dirname(path.join(run, rel)), { recursive: true }); fs.writeFileSync(path.join(run, rel), PLANTED[rel]); });
  fs.mkdirSync(path.join(run, 'spirit', 'state'), { recursive: true });
  fs.writeFileSync(path.join(run, 'spirit', 'state', 'environment.json'), JSON.stringify({ PORT: W.node.port }));
  return (W.node.port > 0 && HANDED.concat([UNHANDED]).every(function (rel) { return fs.existsSync(path.join(run, rel)); })) || false;
}, test.limit.slow, { why: 'it resets a lab tree and starts a stand-in node' });

test.run('the classifier handed three scripts runs to its end', 0.4, async function () {
  if (!W.tree) return false;
  W.ran = await classify(W.tree.run, HANDED);
  return /Test completed\./.test(W.ran.out) || false;
}, test.limit.long, { why: 'it boots its own scratch node and Chrome and loads each script twice' });

test.run('the node script is reported classifyable and told node-only', 0.8, function () {
  const c = classOf(NODE);
  return (reportedOnce(NODE, true) && c.length === 1 && c[0].nodeOnly === true && c[0].browserOnly === false) || false;
}, test.limit.quick);

test.run('the page script is reported classifyable and told browser-only', 0.8, function () {
  const c = classOf(PAGE);
  return (reportedOnce(PAGE, true) && c.length === 1 && c[0].browserOnly === true && c[0].nodeOnly === false) || false;
}, test.limit.quick);

test.run('the script that fails to load is reported not classifyable and told no class', 0.8, function () {
  return (reportedOnce(BROKEN, false) && classOf(BROKEN).length === 0) || false;
}, test.limit.quick);

test.run('nothing is reported for a script it was not handed', 0.4, function () {
  const all = ((W.node && W.node.set) || []).concat((W.node && W.node.classify) || [], (W.node && W.node.success) || []);
  return (!!W.ran && all.length > 0 && all.every(function (r) { return r && HANDED.indexOf(r.script) !== -1; })) || false;
}, test.limit.quick);

