'use strict';
const SPIRIT = require('../../../../../script.js');

// spirit/run/spirit/testicle/test/any/branchRules/test/script.js
// THE BRANCH RULES MODULE ON A TREE OF ITS OWN (goal/G49.27, step 2a; spec: ./script.md). The box: "Each module has its own
// test ... planting a tiny script breaking a rule and one keeping it, so a module that passes everything is red." Two app
// branches are planted in a scratch run made a git tree (the module reads the tree from git), one whose manifest keeps the
// rule and one whose manifest names a kind; ../script.js judges each, its tests kept here and not reported, and the verdict
// of the rule's title is read. Neither branch has an api.js, so no test of it asks a node.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/branchRules/script.js');
// ITS TEMP FOLDER FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"), removed when the suite ends.
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/branchRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const KEEPS = 'spirit/app/zzkeeps';
const BREAKS = 'spirit/app/zzbreaks';
plant(KEEPS + '/zzkeeps.json', JSON.stringify({ identity: { icon: 'k', label: 'Keeps' } }));
plant(BREAKS + '/zzbreaks.json', JSON.stringify({ identity: { icon: 'b', label: 'Breaks' }, kind: 'server' }));
// Two new-shape app branches (goal/G49.31): script.js declares the verbs; one has a <verb>.json for each, one lacks one.
const NEW_KEEPS = 'spirit/app/zznewkeeps';
const NEW_BREAKS = 'spirit/app/zznewbreaks';
[NEW_KEEPS, NEW_BREAKS].forEach(function (d) {
  plant(d + '/manifest.json', JSON.stringify({ icon: 'n', label: 'New', intrinsic: false }));
  plant(d + '/client/script.js', "'use strict';\nmodule.exports = {};\n");
  plant(d + '/script.js', "'use strict';\nmodule.exports = { verbs: { go: {}, stop: {} } };\n");
  plant(d + '/go.json', JSON.stringify({ description: 'Go.', request: {} }));
});
plant(NEW_KEEPS + '/stop.json', JSON.stringify({ description: 'Stop.', request: {} }));
// Its AGENTS.md (goal/G49.31): zznewkeeps holds one with something in it; zznewbreaks none.
plant(NEW_KEEPS + '/AGENTS.md', '# zznewkeeps\n\nIts rules for agents.\n');
const GIT = { made: false };
try { execFileSync('git', ['init', '-q'], { cwd: PLANT, stdio: 'ignore' }); GIT.made = true; } catch (e) { GIT.made = false; }

// What checks says for one path, kept and not reported; the verdict of one title, true, false, or null when it was not said.
const RULE_TITLE = 'its manifest has no kind or operated: the node operates the server';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, spirit: SPIRIT, node: { node: null } });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource node, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'node' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('the planted run is a git tree', 0.2, function () {
  return GIT.made || false;
}, test.limit.quick);
// NO OLD FORMAT (goal/G49.38; Andy: "eliminate ALL support and documentation for legacy app support"): a folder whose own
// <name>.json says identity, a kind or none, is no branch, so the old manifest's kind rule judges neither.
test.run('a folder of the old format, its <name>.json naming no kind, is not judged by the old manifest rule', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === null;
}, test.limit.quick);
test.run('a folder of the old format, its <name>.json naming a kind, is not judged by the old manifest rule', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === null;
}, test.limit.quick);
const VERB_FILES = 'each verb of its script.js has its <verb>.json, each .json a verb but manifest.json, with the same arguments and rules';
test.run('a new-shape app whose script.js verbs each have their <verb>.json keeps the verb file rule', 0.4, async function () {
  return (await verdict(NEW_KEEPS, VERB_FILES)) === true;
}, test.limit.quick);
const AGENTS = 'every branch holds its AGENTS.md, and it is not empty';
test.run('a branch holding its AGENTS.md keeps the AGENTS.md rule', 0.4, async function () {
  return (await verdict(NEW_KEEPS, AGENTS)) === true;
}, test.limit.quick);
test.run('a branch with no AGENTS.md is red', 0.4, async function () {
  return (await verdict(NEW_BREAKS, AGENTS)) === false;
}, test.limit.quick);
// A folder of the old format, its <name>.json alone and no interface, is no branch: the AGENTS.md rule does not judge it.
const NOBRANCH = 'spirit/app/zznobranch';
plant(NOBRANCH + '/zznobranch.json', JSON.stringify({ identity: { icon: 'n', label: 'No branch' } }));
test.run('a folder of the old format with its <name>.json alone and no interface is no branch: the AGENTS.md rule does not judge it', 0.4, async function () {
  return (await verdict(NOBRANCH, AGENTS)) === null;
}, test.limit.quick);
test.run('a new-shape app with a verb in its script.js and no <verb>.json is red', 0.4, async function () {
  return (await verdict(NEW_BREAKS, VERB_FILES)) === false;
}, test.limit.quick);

// THE BRANCH PART USES THE NODE ITS RUN IS HANDED (goal/G47.1; Andy: "are the tests not ordered in the general test so that all
// tests requiring a scratch node can use the same one?", then "fix it, with red and code"): handed a list, the runner ran every
// part once a script, and its branch part booted a node of its own for each. Folded here from
// the old general runner's test (goal/G49.27: one test file per module; it runs spirit/testicle/run/node/script.js,
// its runner, on this module alone, SPIRIT_RULE_MODULES). Here the runner is handed a node, as testicle hands one
// (SPIRIT_MOUNT_BASE, SPIRIT_MOUNT_RUN), at an address in front of a real scratch node that counts what reaches it, and two
// scripts in two branches: their node worlds come up, and the calls they make reach the handed node.
{
  const http = require('http');
  const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
  // Two branches of the new shape, the node part judging a branch by its script.js: bundle's, a trunk branch every node serves (testicle,
  // here before, starts off since goal/G49.36), and one planted,
  // spirit/zznewshape/; the old shape went with goal/G49.38. The runner judges its own tree, so it runs from a copy of the tracked
  // tree with the plant in it, a git index of its own; the real tree is never written.
  const COPY_ROUTE = 'spirit/testicle/test/branchRules/test/tree';
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
  const COPY = { run: '' };
  const RUNNER = function () { return path.join(COPY.run, 'spirit', 'testicle', 'run', 'node', 'script.js'); };
  const SCRIPTS = ['spirit/bundle/script.js', 'spirit/zznewshape/script.js'];
  const NAMES = ['spirit.bundle', 'spirit.zznewshape'];
  // A BRANCH OF THE NEW SHAPE TOO (goal/G49.35): the node part judges it by its script.js, spirit/zznewshape/, its interface, its
  // client, its node work and its one verb's file, the same in the copy and on the node; a second copy declares a verb the node does not serve.
  const ZZ_NEW = {
    'script.js': "'use strict';\nif (typeof require === 'function') require('../script.js').requireScript('spirit/zznewshape/client/script.js'); else window.spirit.requireScript('spirit/zznewshape/client/script.js');\nmodule.exports = { verbs: { ping: { word: 'spirit/type/string/word/script.js' } } };\n",
    'client/script.js': "'use strict';\n(function branch(given, out) {\n  var OUT = out || {};\n  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;\n  var D = typeof require === 'function' ? require('../../script.js').requireScript('spirit/client/script.js') : given;\n  if (!D) { window.spirit.requireScript('spirit/client/script.js').then(function (got) { if (got) branch(got, OUT); }); return; }\n  D.makeStore(OUT, 'spirit.zznewshape', function () { return {}; });\n}());\n",
    'ping.json': JSON.stringify({ description: 'Ping.', request: { word: 'spirit/type/string/word/script.js' } }),
    // Its node work, as a trunk branch's (spirit/server/script.js loadBranches: the verbs a branch serves are its server's verbs(node)).
    'server/script.js': "'use strict';\nfunction verbs(node) {\n  return { ping: { request: { word: '' }, reply: {}, handler: function (req, res) { node.readJsonBody(req).then(function () { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }); res.end('{}'); }, function (e) { node.bodyRefused(req, res, e); }); } } };\n}\nmodule.exports = { verbs: verbs };\n",
    'AGENTS.md': '# zznewshape\n\nA planted branch.\n',
  };
  const ZZ_WIDER = "'use strict';\nif (typeof require === 'function') require('../script.js').requireScript('spirit/zznewshape/client/script.js'); else window.spirit.requireScript('spirit/zznewshape/client/script.js');\nmodule.exports = { verbs: { ping: { word: 'spirit/type/string/word/script.js' }, pong: { word: 'spirit/type/string/word/script.js' } } };\n";
  const plantNew = function (run, wider) {
    Object.keys(ZZ_NEW).forEach(function (rel) { const at = path.join(run, 'spirit', 'zznewshape', ...rel.split('/')); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, ZZ_NEW[rel]); });
    if (wider) {
      fs.writeFileSync(path.join(run, 'spirit', 'zznewshape', 'script.js'), ZZ_WIDER);
      fs.writeFileSync(path.join(run, 'spirit', 'zznewshape', 'pong.json'), JSON.stringify({ description: 'Pong.', request: { word: 'spirit/type/string/word/script.js' } }));
    }
  };
  const COPY2 = { run: '' };
  test.run('a copy of the tracked tree is made, with a branch planted in it, in a git index of its own', 0.2, function () {
    const root = tempFolder(COPY_ROUTE);
    const REPO = path.resolve(RUN, '..', '..');
    execFileSync('git', ['ls-files', '--', 'spirit/run'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter(Boolean)
      .filter(function (f) { return fs.existsSync(path.join(REPO, f)); })
      .forEach(function (f) { const d = path.join(root, f); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(path.join(REPO, f), d); });
    COPY.run = path.join(root, 'spirit', 'run');
    const at = path.join(COPY.run, 'spirit', 'zznewshape');
    plantNew(COPY.run, false);
    execFileSync('git', ['init', '-q'], { cwd: root, stdio: 'ignore' });
    execFileSync('git', ['add', '-A'], { cwd: root, stdio: 'ignore' });
    return (fs.existsSync(RUNNER()) && fs.existsSync(path.join(at, 'script.js'))) || false;
  }, test.limit.long, { why: 'it copies every tracked file into a scratch tree' });
  const H = { node: null, proxy: null, base: '', reached: 0, out: '', bodies: '' };
  test.after(async function () {
    try { if (H.proxy) H.proxy.close(); } catch (e) { /* closed */ }
    try { if (H.node && H.node.child) H.node.child.kill(); } catch (e) { /* gone */ }
    try { if (H.node && typeof H.node.release === 'function') await H.node.release(); } catch (e) { /* freed as this process ends */ }
  });
  test.run('a scratch node comes up with an address in front of it that counts what reaches it', 0.2, async function () {
    // The node serves the branches its tree holds when it starts: the planted branch stands there too, as in the copy the runner
    // judges (scratchNode's before, run before its node starts).
    H.node = await LABH.scratchNode({ before: function (run) {
      plantNew(run, false);
    } });
    if (!H.node.up) return false;
    H.proxy = http.createServer(function (req, res) {
      H.reached += 1;
      const chunks = [];
      req.on('data', function (c) { chunks.push(c); });
      req.on('end', function () {
        const body = Buffer.concat(chunks);
        H.bodies += req.url + ' ' + body.toString('utf8') + '\n';
        fetch(H.node.base + req.url, { method: req.method, headers: { 'content-type': req.headers['content-type'] || 'application/json' }, body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body })
          .then(function (r) { return r.arrayBuffer().then(function (b) { res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'application/json' }); res.end(Buffer.from(b)); }); })
          .catch(function () { res.writeHead(502); res.end(); });
      });
    });
    await new Promise(function (r) { H.proxy.listen(0, '127.0.0.1', r); });
    H.base = 'http://127.0.0.1:' + H.proxy.address().port;
    return true;
  }, test.limit.slow, { why: 'it starts a scratch node' });
  test.run('the rule is run on two scripts in two branches, handed that node as testicle hands one', 0.2, async function () {
    if (!H.base || !COPY.run) return false;
    const env = Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: H.base, SPIRIT_MOUNT_RUN: H.node.run, SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/branchRules' });
    H.out = await new Promise(function (resolve) {
      const kid = require('child_process').spawn(process.execPath, [RUNNER()].concat(SCRIPTS), { cwd: COPY.run, env: env, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '';
      kid.stdout.on('data', function (d) { out += d; });
      kid.stderr.on('data', function (d) { out += d; });
      const timer = setTimeout(function () { try { kid.kill(); } catch (e) { /* gone */ } }, 280000);
      kid.on('exit', function () { clearTimeout(timer); resolve(out); });
    });
    return /Test completed/.test(H.out) || false;
  }, test.limit.long, { why: 'it runs the node runner on two scripts' });
  test.run('the scratch node of each script\'s run comes up', 0.4, function () {
    const up = H.out.split('\n').filter(function (l) { return /a scratch node comes up for this suite ✅\s*$/.test(l); }).length;
    return up === SCRIPTS.length || false;
  }, test.limit.quick);
  // Each script's own: a run where the first used the handed node and the second booted its own would still have reached it
  // (cw's review), so each branch must be named in what reached it, bundle's calls and the planted branch's, each a branch of the trunk by
  // its folder in dots (goal/G49.19).
  test.run('each script uses the node it is handed, so calls naming spirit.bundle and calls naming spirit.zznewshape both reach it', 0.8, function () {
    const named = NAMES.filter(function (b) { return new RegExp('"' + b.split('.').join('\\.') + '[".]').test(H.bodies); });
    return named.length === 2 || false;
  }, test.limit.quick);
  // The verdict of a title in a run's printout: true for its ✅, false for its ❌, null when it was not printed.
  const said = function (out, title) {
    const l = out.split('\n').map(function (x) { return x.replace(/^\*+\s*/, '').trim(); }).filter(function (x) { return x.indexOf(title + ' ') === 0; })[0];
    return !l ? null : /✅$/.test(l) ? true : /❌$/.test(l) ? false : null;
  };
  // The node answers a branch's verb names, never its script.js (goal/G49.41, Q9), so the node part is: placed, named in the node's api
  // list with verbs, exactly its verbs, its client.
  const NEW_TITLES = ['its script.js, required on the node, stands at its folder\'s path on the spirit object with its verbs bound',
    'it serves exactly the verbs of its script.js', 'the node\'s api list names its branch, and the branch answers its verbs', 'the shell downloads its client/script.js'];
  test.run('a new-shape branch the node serves as its script.js says keeps the node part: placed, named in the api list, its verbs, its client', 0.4, function () {
    return NEW_TITLES.every(function (t) { return said(H.out, t) === true; }) || false;
  }, test.limit.quick);
  test.run('a copy is made whose new-shape branch declares a verb the node does not serve', 0.2, function () {
    if (!COPY.run) return false;
    const root2 = tempFolder(COPY_ROUTE + '2');
    fs.cpSync(path.dirname(path.dirname(COPY.run)), root2, { recursive: true });
    COPY2.run = path.join(root2, 'spirit', 'run');
    plantNew(COPY2.run, true);
    execFileSync('git', ['add', '-A'], { cwd: root2, stdio: 'ignore' });
    return fs.readFileSync(path.join(COPY2.run, 'spirit', 'zznewshape', 'script.js'), 'utf8') === ZZ_WIDER || false;
  }, test.limit.long, { why: 'it copies the planted tree' });
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE + '2'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
  test.run('judged against that node, its verbs and its placing are red', 0.4, async function () {
    if (!H.base || !COPY2.run) return false;
    const env = Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: H.base, SPIRIT_MOUNT_RUN: H.node.run, SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/branchRules' });
    const out = await new Promise(function (resolve) {
      const kid = require('child_process').spawn(process.execPath, [path.join(COPY2.run, 'spirit', 'testicle', 'run', 'node', 'script.js'), 'spirit/zznewshape/script.js'], { cwd: COPY2.run, env: env, stdio: ['ignore', 'pipe', 'pipe'] });
      let o = '';
      kid.stdout.on('data', function (d) { o += d; });
      kid.stderr.on('data', function (d) { o += d; });
      const timer = setTimeout(function () { try { kid.kill(); } catch (e) { /* gone */ } }, 280000);
      kid.on('exit', function () { clearTimeout(timer); resolve(o); });
    });
    return (said(out, NEW_TITLES[0]) === false && said(out, NEW_TITLES[1]) === false) || false;
  }, test.limit.long, { why: 'it runs the node runner on the wider copy' });

  // BOTH SIDES OF THE WIRE REFUSE ALIKE (goal/G49.42; Andy: "assert the equal response to garbage/invalid verb arguments on both
  // sides of the wire....."): judged on the planted branch alone, once from the copy whose script.js is the node's, once from a
  // copy whose ping takes another type than the node's (a sender's script.js drifted from the receiver's).
  const SYM_TITLE = 'every garbage call to its branch is refused by the sender and by the node with the same code and the same words';
  const ZZ_DRIFT = ZZ_NEW['script.js'].replace("ping: { word: 'spirit/type/string/word/script.js' }", "ping: { word: 'spirit/type/number/integer/script.js' }");
  const runAlone = function (copyRun) {
    const env = Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: H.base, SPIRIT_MOUNT_RUN: H.node.run, SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/branchRules' });
    return new Promise(function (resolve) {
      const kid = require('child_process').spawn(process.execPath, [path.join(copyRun, 'spirit', 'testicle', 'run', 'node', 'script.js'), 'spirit/zznewshape/script.js'], { cwd: copyRun, env: env, stdio: ['ignore', 'pipe', 'pipe'] });
      let o = '';
      kid.stdout.on('data', function (d) { o += d; });
      kid.stderr.on('data', function (d) { o += d; });
      const timer = setTimeout(function () { try { kid.kill(); } catch (e) { /* gone */ } }, 280000);
      kid.on('exit', function () { clearTimeout(timer); resolve(o); });
    });
  };
  test.run('judged against that node, the planted branch whose script.js is the node\'s keeps the rule that both sides refuse alike', 0.6, async function () {
    if (!H.base || !COPY.run) return false;
    return said(await runAlone(COPY.run), SYM_TITLE) === true;
  }, test.limit.long, { why: 'it runs the node runner on the planted branch' });
  const COPY3 = { run: '' };
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE + '3'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
  test.run('a copy is made whose planted branch\'s ping takes another type than the node\'s', 0.2, function () {
    if (!COPY.run) return false;
    const root3 = tempFolder(COPY_ROUTE + '3');
    fs.cpSync(path.dirname(path.dirname(COPY.run)), root3, { recursive: true });
    COPY3.run = path.join(root3, 'spirit', 'run');
    fs.writeFileSync(path.join(COPY3.run, 'spirit', 'zznewshape', 'script.js'), ZZ_DRIFT);
    execFileSync('git', ['add', '-A'], { cwd: root3, stdio: 'ignore' });
    return (ZZ_DRIFT !== ZZ_NEW['script.js'] && fs.readFileSync(path.join(COPY3.run, 'spirit', 'zznewshape', 'script.js'), 'utf8') === ZZ_DRIFT) || false;
  }, test.limit.long, { why: 'it copies the planted tree' });
  test.run('judged against that node, the drifted copy breaks the rule that both sides refuse alike', 0.6, async function () {
    if (!H.base || !COPY3.run) return false;
    return said(await runAlone(COPY3.run), SYM_TITLE) === false;
  }, test.limit.long, { why: 'it runs the node runner on the drifted copy' });

  // ONE PLACE FOR A VERB'S REQUEST AND REPLY (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY
  // VALIDATION. ASSERTED. NOW!"): the planted branch as it stands, its ping's arguments in its script.js and its server code
  // as well as in ping.json and no reply described, breaks the three rules; a copy where ping.json alone describes the request
  // and the reply, its script.js reading it and its server code handing a handler only, keeps them.
  const ONE_TITLES = ['each verb\'s <verb>.json describes its request and its reply, every field by a type path',
    'its script.js names no type path: a verb\'s request and reply are described in its <verb>.json alone',
    'its server code hands no request or reply beside a handler: a verb\'s <verb>.json is the one place'];
  const ZZ_ONE = {
    'script.js': "'use strict';\nif (typeof require === 'function') require('../script.js').requireScript('spirit/zznewshape/client/script.js'); else window.spirit.requireScript('spirit/zznewshape/client/script.js');\nmodule.exports = { verbs: { ping: require('./ping.json').request } };\n",
    'ping.json': JSON.stringify({ description: 'Ping.', request: { word: 'spirit/type/string/word/script.js' }, reply: { said: 'spirit/type/string/word/script.js' } }),
    'server/script.js': "'use strict';\nfunction verbs(node) {\n  return { ping: { handler: function (req, res) { node.readJsonBody(req).then(function () { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }); res.end('{\"said\":\"pong\"}'); }, function (e) { node.bodyRefused(req, res, e); }); } } };\n}\nmodule.exports = { verbs: verbs };\n",
  };
  const COPY4 = { run: '' };
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE + '4'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
  test.run('judged against that node, the planted branch with copies of its ping\'s arguments and no reply described breaks the three one-place rules', 0.6, async function () {
    if (!H.base || !COPY.run) return false;
    const out = await runAlone(COPY.run);
    return ONE_TITLES.every(function (t) { return said(out, t) === false; }) || false;
  }, test.limit.long, { why: 'it runs the node runner on the planted branch' });
  test.run('a copy is made whose ping.json alone describes the ping\'s request and reply', 0.2, function () {
    if (!COPY.run) return false;
    const root4 = tempFolder(COPY_ROUTE + '4');
    fs.cpSync(path.dirname(path.dirname(COPY.run)), root4, { recursive: true });
    COPY4.run = path.join(root4, 'spirit', 'run');
    Object.keys(ZZ_ONE).forEach(function (rel) { fs.writeFileSync(path.join(COPY4.run, 'spirit', 'zznewshape', ...rel.split('/')), ZZ_ONE[rel]); });
    execFileSync('git', ['add', '-A'], { cwd: root4, stdio: 'ignore' });
    return fs.readFileSync(path.join(COPY4.run, 'spirit', 'zznewshape', 'ping.json'), 'utf8') === ZZ_ONE['ping.json'] || false;
  }, test.limit.long, { why: 'it copies the planted tree' });
  test.run('judged against that node, that copy keeps the three one-place rules', 0.6, async function () {
    if (!H.base || !COPY4.run) return false;
    const out = await runAlone(COPY4.run);
    return ONE_TITLES.every(function (t) { return said(out, t) === true; }) || false;
  }, test.limit.long, { why: 'it runs the node runner on the one-place copy' });
}
