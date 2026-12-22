'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const http = require('http');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const planter = SPIRIT.requireScript('spirit/testicle/planter/script.js').planter;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const RUN = spirit.runRoot;

const SUBJECT = 'spirit/testicle/scriptClassify/script.js';
const RECORD = 'spirit/app/testicle/job/publishdata/scriptRecord/script.js';
const OWN = [SUBJECT, 'spirit/testicle/scriptClassify/nodeLoad/script.js', RECORD];
const TITLE = 'it loads, so it can be classified';
const DIGIT_TITLE = 'no folder of its path is named with a digit';
const NODE = 'spirit/zzclassify/nodeside/script.js';
const PAGE = 'spirit/zzclassify/pageSide.js';
const PAGE_HELPER = 'spirit/zzclassify/pageHelper.js';
const BOTH = 'spirit/zzclassify/bothSides.js', NODE_ONLY_HELPER = 'spirit/zzclassify/nodeHelper.js', PAGE_ONLY_HELPER = 'spirit/zzclassify/pageOnlyHelper.js';
const BROKEN = 'spirit/zzclassify/broken.js';
const UNHANDED = 'spirit/zzclassify/unhanded.js';
const NEVER = 'spirit/zzclassify/test/never.js';
const DIGIT = 'spirit/zzclassify/digitName.js';
const CAMEL = 'spirit/zzclassify/camelName.js';
const FOLDER = 'spirit/zzclassify/dir2/inner.js';
const BUILT = 'spirit/zzclassify/builtName.js';
const SERVED = 'spirit/zzclassify/served/script.js';
const IMMEDIATE = 'spirit/zzclassify/immediate.js';
const PLANTED = {};
PLANTED[NODE] = "'use strict';\nconst os = require('os');\nmodule.exports = { cpus: os.cpus().length, pid: process.pid };\n";
PLANTED[PAGE] = "'use strict';\nwindow.spirit.requireScript('" + PAGE_HELPER + "');\nmodule.exports = { title: window.document.title };\n";
PLANTED[BOTH] = "'use strict';\nconst S = typeof window === 'undefined' ? require('../script.js') : window.spirit;\nS.requireScript(typeof window === 'undefined' ? '" + NODE_ONLY_HELPER + "' : '" + PAGE_ONLY_HELPER + "');\nmodule.exports = typeof window === 'undefined' ? { both: 1, onNode: 1 } : { both: 1, inPage: 1 };\n";
PLANTED[NODE_ONLY_HELPER] = "'use strict';\nmodule.exports = { inNode: 1 };\n";
PLANTED[PAGE_ONLY_HELPER] = "'use strict';\nmodule.exports = { inPage: 1 };\n";
PLANTED[PAGE_HELPER] = "'use strict';\nmodule.exports = { helps: 1 };\n";
PLANTED[BROKEN] = "'use strict';\nthrow new Error('it fails to load');\n";
PLANTED[DIGIT] = "'use strict';\nmodule.exports = { base64: 1 };\n";
PLANTED[FOLDER] = "'use strict';\nmodule.exports = { plain: 1 };\n";
PLANTED[CAMEL] = "'use strict';\nmodule.exports = { camelCase: 1, UpperCase: 2 };\n";
PLANTED[BUILT] = "'use strict';\nconst o = {};\n['al' + 'pha', 'be' + 'ta'].forEach(function (k) { o[k] = 1; });\nmodule.exports = o;\n";
PLANTED[SERVED] = "'use strict';\nconst spirit = require('../../script.js');\nspirit.requireScript('spirit/server/app/script.js').serve({ 'item.get': { handler: function () { return {}; } }, 'model.add': { handler: function () { return {}; } } });\n";
PLANTED[NEVER] = "'use strict';\nfunction later() { return 1; }\nmodule.exports = {\n  unused: 1,\n  later: later,\n  shorthand,\n  nested: { inner: 2 },\n};\nfunction shorthand() {}\nthrow new Error('never run');\n";
PLANTED[IMMEDIATE] = "'use strict';\nsetImmediate(function () {});\nmodule.exports = { soon: 1 };\n";
PLANTED[UNHANDED] = "'use strict';\nmodule.exports = {};\n";
const HANDED = [NODE, PAGE, BROKEN, NEVER, DIGIT, CAMEL, FOLDER, BUILT, SERVED, BOTH, IMMEDIATE];
const MARKS = path.join(require('os').tmpdir(), 'zzclassify-marks-' + process.pid);
const QUICK = 'spirit/zzclassify/quick.js';
PLANTED[QUICK] = "'use strict';\nmodule.exports = { quick: 1 };\n";
const SLOW = ['spirit/zzclassify/slow.js'];
SLOW.forEach(function (rel) { PLANTED[rel] = "'use strict';\nif (typeof window === 'undefined') { require('fs').mkdirSync(" + JSON.stringify(MARKS) + ", { recursive: true }); require('fs').writeFileSync(require('path').join(" + JSON.stringify(MARKS) + ", " + JSON.stringify(path.posix.basename(rel)) + "), String(Date.now())); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10000); }\nmodule.exports = { slow: 1 };\n"; });
const ONE_AT_A_TIME = ['spirit/zzclassify/first.js', 'spirit/zzclassify/second.js'];
ONE_AT_A_TIME.forEach(function (rel) {
  const mark = function (end) { return "require('fs').writeFileSync(require('path').join(" + JSON.stringify(MARKS) + ", " + JSON.stringify(path.posix.basename(rel, '.js') + end) + "), String(Date.now()));"; };
  PLANTED[rel] = "'use strict';\nif (typeof window === 'undefined') { require('fs').mkdirSync(" + JSON.stringify(MARKS) + ", { recursive: true }); " + mark('.start') + " Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500); " + mark('.end') + " }\nmodule.exports = { held: 1 };\n";
});
const recordOf = function (run, rel) { return path.join(run, path.posix.dirname(rel), 'test', path.posix.basename(rel, '.js') + '.json'); };
const jsonOf = function (file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } };

const TESTICLE = 'spirit.app.testicle';
const rowOf = function (a) { return { key: a.script + '|' + a.suite + '|' + a.test, id: 1, script: a.script, suite: a.suite, test: a.test, current: true, verified: a.verified === true, tested: 1, judged: 'abc123', suiteHash: 'abc123', severity: a.severity, ms: 0, limitMs: 0 }; };
const successOf = function (a) { return { script: a.script, suite: a.suite, success: a.success === true }; };
function standInNode() {
  const kept = { set: [], success: [], classify: [], exposed: [], scriptJson: true };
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
      if (verb === 'preferences') return send(200, { preferences: { interactive: true, scriptJson: kept.scriptJson } });
      if (verb === 'testicle.result') { kept.set.push(row()); return send(200, rowOf(msg.args)); }
      if (verb === 'exposed.set') { kept.exposed.push(row()); return send(200, {}); }
      if (verb === 'suite.set') { kept.success.push(row()); return send(200, successOf(msg.args)); }
      if (verb === 'script.set') { const kind = row(); kind.at = Date.now(); kept.classify.push(kind); return send(200, { name: kind.script, hash: 'abc123', deleted: false, changed: 0, reClassify: false, browserOnly: kind.browserOnly === true, nodeOnly: kind.nodeOnly === true }); }
      return send(404, { ok: false, code: 'no-such-verb' });
    });
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () { resolve(Object.assign(kept, { port: server.address().port, close: function () { server.close(); } })); });
  });
}

function classify(run, scripts) {
  return new Promise(function (resolve) {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k) && test.runVariables.indexOf(k) === -1) delete env[k]; });
    const kid = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs(SUBJECT, scripts), cwd: run, env: env });
    let out = '';
    kid.onStdout(function (c) { out += c; });
    kid.onStderr(function (c) { out += c; });
    const timer = setTimeout(function () { try { kid.kill(); } catch (e) {  } }, test.limit.long - 3000);
    kid.done.then(function (r) { clearTimeout(timer); resolve({ code: r.exitCode, out: out }); });
  });
}

const W = { node: null, tree: null, ran: null, plants: null, before: null };
const OWN_FOLDER = 'spirit/zzclassify';
const takeAway = function () {
  if (!W.tree) return;
  try { fs.rmSync(path.join(W.tree.run, OWN_FOLDER), { recursive: true, force: true }); } catch (e) {  }
  if (W.plants) W.plants.restore();
};
test.after(function () {
  try { if (W.node) W.node.close(); } catch (e) {  }
  takeAway();
  try { if (W.tree) LABH.freeTree(W.tree); } catch (e) {  }
});
const setsOf = function (rel) { return ((W.node && W.node.set) || []).filter(function (s) { return s && s.script === rel; }); };
const exposedOf = function (rel) { return ((W.node && W.node.exposed) || []).filter(function (e) { return e && e.script && e.script.name === rel; }); };
const classOf = function (rel) { return ((W.node && W.node.classify) || []).filter(function (c) { return c && c.script === rel; }); };
const digitRow = function (rel, want) {
  const s = setsOf(rel).filter(function (r) { return r.test === DIGIT_TITLE; });
  return s.length === 1 && s[0].suite === SUBJECT && s[0].severity === 0.9 && s[0].verified === want;
};
const reportedOnce = function (rel, want) {
  const s = setsOf(rel).filter(function (r) { return r.test === TITLE; });
  return s.length === 1 && s[0].suite === SUBJECT && s[0].test === TITLE && s[0].severity === 0.8 && s[0].verified === want;
};

test.run('a stand-in node and a lab tree holding the classifier and the planted scripts stand up', 0.2, async function () {
  W.node = await standInNode();
  W.tree = await LABH.scratchTree();
  const run = W.tree.run;
  W.before = OWN.concat(['spirit/state/environment.json']).map(function (rel) { const at = path.join(run, rel); return { rel: rel, had: fs.existsSync(at) ? fs.readFileSync(at) : null }; });
  W.plants = planter(run);
  OWN.forEach(function (rel) { W.plants.plant(rel, fs.readFileSync(path.join(RUN, rel))); });
  Object.keys(PLANTED).forEach(function (rel) { W.plants.plant(rel, PLANTED[rel]); });
  W.plants.plant(path.relative(run, recordOf(run, NODE)), JSON.stringify({ spec: { title: 'kept' } }));
  W.plants.plant('spirit/state/environment.json', JSON.stringify({ PORT: W.node.port }));
  return (W.node.port > 0 && HANDED.concat([UNHANDED]).every(function (rel) { return fs.existsSync(path.join(run, rel)); })) || false;
}, test.limit.slow, { why: 'it resets a lab tree and starts a stand-in node' });

test.run('the classifier handed three scripts runs to its end', 0.4, async function () {
  if (!W.tree) return false;
  W.ran = await classify(W.tree.run, HANDED);
  return /Test completed\./.test(W.ran.out) || false;
}, test.limit.long, { why: 'it boots its own scratch node and Chrome and loads each script twice' });

test.run('a script that calls setImmediate as it loads, which a page lacks, is reported classifyable, told node-only and has its names handed: spirit.zzclassify.immediate.soon', 0.8, function () {
  const c = classOf(IMMEDIATE);
  const e = exposedOf(IMMEDIATE);
  return (reportedOnce(IMMEDIATE, true) && c.length === 1 && c[0].nodeOnly === true && c[0].browserOnly === false && e.length === 1 && e[0].exposed.indexOf('spirit.zzclassify.immediate.soon') !== -1) || false;
}, test.limit.quick);
test.run('the node script is reported classifyable and told node-only', 0.8, function () {
  const c = classOf(NODE);
  return (reportedOnce(NODE, true) && c.length === 1 && c[0].nodeOnly === true && c[0].browserOnly === false) || false;
}, test.limit.quick);

test.run('the page script, which fails to load on the node, has the scripts its code names filed as its requires: its helper, named in a call, is among them', 0.8, function () {
  const c = classOf(PAGE)[0];
  let got = null;
  try { got = JSON.parse(String((c && c.requires) || 'null')); } catch (e) { got = null; }
  return (Array.isArray(got) && got.indexOf(PAGE_HELPER) !== -1 && got.indexOf(PAGE) === -1) || false;
}, test.limit.quick);
test.run('a script that names one helper for the node and one for a page has both filed as its requires, though each load pulls in only one', 0.8, function () {
  const c = classOf(BOTH)[0];
  let got = null;
  try { got = JSON.parse(String((c && c.requires) || 'null')); } catch (e) { got = null; }
  return (Array.isArray(got) && got.indexOf(NODE_ONLY_HELPER) !== -1 && got.indexOf(PAGE_ONLY_HELPER) !== -1) || false;
}, test.limit.quick);
test.run('a script that loads on the node and in a page has both loads\' exposed names filed, joined, each once', 0.8, function () {
  const e = exposedOf(BOTH)[0];
  const names = ((e && e.exposed) || []).map(function (x) { return String(x).split('.').pop(); });
  return (names.indexOf('onNode') !== -1 && names.indexOf('inPage') !== -1 && names.filter(function (n) { return n === 'both'; }).length === 1) || false;
}, test.limit.quick);
test.run('the page script is reported classifyable and told browser-only', 0.8, function () {
  const c = classOf(PAGE);
  return (reportedOnce(PAGE, true) && c.length === 1 && c[0].browserOnly === true && c[0].nodeOnly === false) || false;
}, test.limit.quick);

test.run('the script that fails to load is reported not classifyable and told no class', 0.8, function () {
  return (reportedOnce(BROKEN, false) && classOf(BROKEN).length === 0) || false;
}, test.limit.quick);

test.run('a script whose names exist only once it is loaded (built by code, written nowhere in its text) has them handed by exposed.set from the loaded object: spirit.zzclassify.builtName.alpha and spirit.zzclassify.builtName.beta', 0.8, function () {
  const e = exposedOf(BUILT);
  const list = e.length === 1 && Array.isArray(e[0].exposed) ? e[0].exposed.slice().sort() : null;
  return (!!list && JSON.stringify(list) === JSON.stringify(['spirit.zzclassify.builtName.alpha', 'spirit.zzclassify.builtName.beta'])) || false;
}, test.limit.quick);

test.run('the node script\'s members, cpus and pid, are handed to testicle by exposed.set as exact spirit paths: spirit.zzclassify.nodeside.cpus and spirit.zzclassify.nodeside.pid, once', 0.8, function () {
  const e = exposedOf(NODE);
  const list = e.length === 1 && Array.isArray(e[0].exposed) ? e[0].exposed.slice().sort() : null;
  return (!!list && JSON.stringify(list) === JSON.stringify(['spirit.zzclassify.nodeside.cpus', 'spirit.zzclassify.nodeside.pid'])) || false;
}, test.limit.quick);

test.run('a server script that gives appServer.serve the verbs item.get and model.add has them handed by exposed.set as the exact spirit paths spirit.zzclassify.served.item.get and spirit.zzclassify.served.model.add: its path, then the verb name as it is written', 0.8, function () {
  const e = exposedOf(SERVED);
  const list = e.length === 1 && Array.isArray(e[0].exposed) ? e[0].exposed.slice().sort() : null;
  return (!!list && JSON.stringify(list) === JSON.stringify(['spirit.zzclassify.served.item.get', 'spirit.zzclassify.served.model.add'])) || false;
}, test.limit.quick);

test.run('exposed.set is told the script as it was loaded: its name, the hash the node named for that file, and its size in bytes', 0.8, function () {
  const e = exposedOf(NODE);
  const sz = W.tree ? fs.statSync(path.join(W.tree.run, NODE)).size : -1;
  return (e.length === 1 && e[0].script.name === NODE && e[0].script.hash === 'abc123' && e[0].script.size === sz) || false;
}, test.limit.quick);

test.run('the classifier writes no file: the node script\'s test/<name>.json is as it was planted, spec only, byte for byte', 0.8, function () {
  const file = W.tree ? recordOf(W.tree.run, NODE) : null;
  return (!!file && fs.readFileSync(file, 'utf8') === JSON.stringify({ spec: { title: 'kept' } })) || false;
}, test.limit.quick);

test.run('the script that fails to load gets no file and no exposed.set', 0.8, function () {
  if (!W.tree) return false;
  return (!fs.existsSync(recordOf(W.tree.run, BROKEN)) && exposedOf(BROKEN).length === 0) || false;
}, test.limit.quick);
test.run('the page script is handed to testicle by exposed.set with the names its page load answered, as exact spirit paths: spirit.zzclassify.pageSide.title, once', 0.8, function () {
  const e = exposedOf(PAGE);
  const list = e.length === 1 && Array.isArray(e[0].exposed) ? e[0].exposed.slice().sort() : null;
  return (!!list && list.length === 1 && list[0] === 'spirit.zzclassify.pageSide.title') || false;
}, test.limit.quick);
test.run('a script in a folder whose name holds a digit gets a test of its own, "no folder of its path is named with a digit", at severity 0.9, not verified (Andy: "a digit in a folder name is 0.9")', 0.8, function () {
  return digitRow(FOLDER, false) || false;
}, test.limit.quick);
test.run('a member whose name holds a digit is allowed (Andy: "a function is allowed digits"): the script with base64 has that test verified', 0.8, function () {
  return (digitRow(DIGIT, true) && reportedOnce(DIGIT, true)) || false;
}, test.limit.quick);
test.run('a script in folders with no digit has that test verified, whatever the case of its members', 0.8, function () {
  return (digitRow(CAMEL, true) && digitRow(NODE, true) && reportedOnce(CAMEL, true)) || false;
}, test.limit.quick);
test.run('a script that is never loaded (one under a test folder) is handed by exposed.set with the keys of its module.exports, read from its text without running it: unused, later, shorthand and nested, no inner key', 0.8, function () {
  const e = exposedOf(NEVER);
  const want = ['unused', 'later', 'shorthand', 'nested'].map(function (k) { return 'spirit.zzclassify.test.never.' + k; });
  return (e.length === 1 && Array.isArray(e[0].exposed) && JSON.stringify(e[0].exposed) === JSON.stringify(want)) || false;
}, test.limit.quick);

test.run('nothing is reported for a script it was not handed', 0.4, function () {
  const all = ((W.node && W.node.set) || []).concat((W.node && W.node.classify) || [], (W.node && W.node.success) || []);
  return (!!W.ran && all.length > 0 && all.every(function (r) { return r && HANDED.indexOf(r.script) !== -1; })) || false;
}, test.limit.quick);


test.run('testicle\'s scriptJson switch off: the node script classified again leaves its test/<name>.json as it was and has exposed.set told its list again', 0.8, async function () {
  if (!W.tree || !W.node) return false;
  const file = recordOf(W.tree.run, NODE);
  const was = fs.readFileSync(file, 'utf8');
  const before = exposedOf(NODE).length;
  W.node.scriptJson = false;
  const r = await classify(W.tree.run, [NODE]);
  return (/Test completed\./.test(r.out) && fs.readFileSync(file, 'utf8') === was && exposedOf(NODE).length === before + 1) || false;
}, test.limit.long, { why: 'it boots its own scratch node and Chrome and loads the script twice' });

test.run('testicle\'s scriptJson switch on makes no difference to the classifier: the node script classified again leaves its test/<name>.json as it was, no fact written, and exposed.set told its list', 0.8, async function () {
  if (!W.tree || !W.node) return false;
  const file = recordOf(W.tree.run, NODE);
  const was = fs.readFileSync(file, 'utf8');
  const before = exposedOf(NODE).length;
  W.node.scriptJson = true;
  const r = await classify(W.tree.run, [NODE]);
  const j = jsonOf(file);
  return (/Test completed\./.test(r.out) && fs.readFileSync(file, 'utf8') === was && !!j && j.fact === undefined && exposedOf(NODE).length === before + 1) || false;
}, test.limit.long, { why: 'it boots its own scratch node and Chrome and loads the script twice' });

test.run('the classifier classifies a script as soon as its own load on the node is done, not after every handed script has loaded: handed one quick script and one that holds the node load past its 3 s limit, asleep, the quick one is told its class less than 2.5 s after the slow load began', 0.6, async function () {
  if (!W.tree || !W.node) return false;
  try { fs.rmSync(MARKS, { recursive: true, force: true }); } catch (e) {  }
  const r = await classify(W.tree.run, [QUICK].concat(SLOW));
  let began = Infinity;
  try { fs.readdirSync(MARKS).forEach(function (f) { began = Math.min(began, Number(fs.readFileSync(path.join(MARKS, f), 'utf8'))); }); } catch (e) { began = Infinity; }
  try { fs.rmSync(MARKS, { recursive: true, force: true }); } catch (e) {  }
  const told = classOf(QUICK)[0];
  return (/Test completed\./.test(r.out) && isFinite(began) && !!told && told.at - began < 2500) || false;
}, test.limit.long, { why: 'it boots its own scratch node and Chrome and loads two scripts, one of them until the node load limit' });

test.run('the classifier loads one script at a time: handed two scripts that each hold their node load 500 ms, the second load starts only after the first has ended', 0.6, async function () {
  if (!W.tree || !W.node) return false;
  try { fs.rmSync(MARKS, { recursive: true, force: true }); } catch (e) {  }
  const r = await classify(W.tree.run, ONE_AT_A_TIME);
  const at = {};
  try { fs.readdirSync(MARKS).forEach(function (f) { at[f] = Number(fs.readFileSync(path.join(MARKS, f), 'utf8')); }); } catch (e) {  }
  try { fs.rmSync(MARKS, { recursive: true, force: true }); } catch (e) {  }
  const spans = ['first', 'second'].map(function (n) { return { start: at[n + '.start'], end: at[n + '.end'] }; });
  if (!spans.every(function (s) { return isFinite(s.start) && isFinite(s.end); })) return false;
  spans.sort(function (x, y) { return x.start - y.start; });
  return (/Test completed\./.test(r.out) && spans[1].start >= spans[0].end) || false;
}, test.limit.long, { why: 'it boots its own scratch node and Chrome and loads two scripts, each held 500 ms on the node' });

const APP_ELEMENTS = ['spirit/app/desk/element/script.js', 'spirit/app/contact/element/script.js'];
const processRows = function () {
  try {
    const text = process.platform === 'win32'
      ? jobRun.output({ command: 'powershell', args: ['-NoProfile', '-Command', 'Get-CimInstance Win32_Process | ForEach-Object { [string]$_.ProcessId + " " + [string]$_.ParentProcessId + " " + $_.CommandLine }'], limitMs: 20000 })
      : jobRun.output({ command: 'ps', args: ['-A', '-o', 'pid=,ppid=,args='], limitMs: 20000 });
    return text.split(/\r?\n/).map(function (l) { const m = /^\s*(\d+)\s+(\d+)\s?(.*)$/.exec(l); return m ? { pid: Number(m[1]), ppid: Number(m[2]), args: m[3] } : null; }).filter(Boolean);
  } catch (e) { return []; }
};
const processTreeOf = function (rows, root) {
  const out = [];
  const inside = Object.create(null);
  inside[root] = true;
  let grew = true;
  while (grew) { grew = false; rows.forEach(function (r) { if (!inside[r.pid] && inside[r.ppid]) { inside[r.pid] = true; out.push(r); grew = true; } }); }
  return out;
};
function classifyWatched(run, scripts, ms) {
  return new Promise(function (resolve) {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k) && test.runVariables.indexOf(k) === -1) delete env[k]; });
    const kid = childNode.start({ args: SPIRIT.requireScript('spirit/path/script.js').startArgs(SUBJECT, scripts), cwd: run, env: env });
    const seen = Object.create(null);
    let out = '';
    let open = true;
    kid.onStdout(function (c) { out += c; });
    kid.onStderr(function (c) { out += c; });
    const look = function () { if (!open) return; processTreeOf(processRows(), kid.pid).forEach(function (r) { seen[r.pid] = r.args; }); setTimeout(look, 50); };
    setTimeout(look, 50);
    const timer = setTimeout(function () { try { kid.kill(); } catch (e) {  } }, ms);
    kid.done.then(function () {
      open = false;
      clearTimeout(timer);
      Object.keys(seen).forEach(function (pid) { try { process.kill(Number(pid)); } catch (e) {  } });
      const args = Object.keys(seen).map(function (pid) { return seen[pid]; });
      const dirs = Object.create(null);
      args.filter(function (a) { return /--remote-debugging-port/.test(a) && !/--type=/.test(a); }).forEach(function (a) { const m = /--user-data-dir=("[^"]+"|\S+)/.exec(a); dirs[m ? m[1] : a] = true; });
      const nodes = Object.keys(seen).filter(function (pid) { return SPIRIT.requireScript('spirit/path/script.js').startsNode(seen[pid]); });
      resolve({ out: out, chromes: Object.keys(dirs).length, nodes: nodes.length });
    });
  });
}
test.run('the classifier starts one headless Chrome and one node before it classifies, and nothing it runs starts another: two app elements classified, the classifier\'s processes hold one Chrome and one node', 0.9, async function () {
  if (!W.tree) return false;
  const r = await classifyWatched(W.tree.run, APP_ELEMENTS, test.limit.long - 5000);
  return (r.chromes === 1 && r.nodes === 1) || false;
}, test.limit.long, { why: 'it classifies two app elements and watches every process the classifier starts' });
test.run('the suite leaves its lab tree as it found it: no spirit/zzclassify left, and every file it wrote outside it back as it was, or gone if it was not there', 0.4, function () {
  if (!W.tree || !W.plants || !W.before) return false;
  const run = W.tree.run;
  takeAway();
  W.plants = null;
  const same = W.before.every(function (b) { const at = path.join(run, b.rel); const now = fs.existsSync(at) ? fs.readFileSync(at) : null; return b.had === null ? now === null : !!now && now.equals(b.had); });
  return (!fs.existsSync(path.join(run, OWN_FOLDER)) && same) || false;
}, test.limit.quick);
