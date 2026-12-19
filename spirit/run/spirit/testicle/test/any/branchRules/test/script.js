'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const RULE = SPIRIT.requireScript('spirit/testicle/test/any/branchRules/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/testicle/test/branchRules/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
function plant(rel, text) { const at = path.join(PLANT, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); return at; }

const KEEPS = 'spirit/app/zzkeeps';
const BREAKS = 'spirit/app/zzbreaks';
plant(KEEPS + '/zzkeeps.json', JSON.stringify({ identity: { icon: 'k', label: 'Keeps' } }));
plant(BREAKS + '/zzbreaks.json', JSON.stringify({ identity: { icon: 'b', label: 'Breaks' }, kind: 'server' }));
const NEW_KEEPS = 'spirit/app/zznewkeeps';
const NEW_BREAKS = 'spirit/app/zznewbreaks';
[NEW_KEEPS, NEW_BREAKS].forEach(function (d) {
  plant(d + '/manifest.json', JSON.stringify({ icon: 'n', label: 'New', intrinsic: false }));
  plant(d + '/client/script.js', "'use strict';\nmodule.exports = {};\n");
  plant(d + '/script.js', "'use strict';\nmodule.exports = { verbs: { go: {}, stop: {} } };\n");
  plant(d + '/go.json', JSON.stringify({ description: 'Go.', request: {} }));
});
plant(NEW_KEEPS + '/stop.json', JSON.stringify({ description: 'Stop.', request: {} }));
plant(NEW_KEEPS + '/AGENTS.md', '# zznewkeeps\n\nIts rules for agents.\n');
const APP_KEEPS = 'spirit/app/zzcgikeeps';
const APP_BREAKS = 'spirit/app/zzcgibreaks';
[APP_KEEPS, APP_BREAKS].forEach(function (d) {
  plant(d + '/manifest.json', JSON.stringify({ icon: 'c', label: 'Cgi', intrinsic: false }));
  plant(d + '/cgi/script.js', "'use strict';\nif (!process.argv) process.exit(" + (d === APP_KEEPS ? 2 : 0) + ");\n");
  plant(d + '/go.json', JSON.stringify({ description: 'Go.', request: {} }));
});
plant(APP_KEEPS + '/script.js', "'use strict';\nif (typeof require !== 'function') window.spirit.requireScript('spirit/server/app/verbs/script.js');\nmodule.exports = { verbs: ['go'] };\n");
plant(APP_KEEPS + '/engine/script.js', "'use strict';\nappServer.publish({});\n");
plant(APP_BREAKS + '/script.js', "'use strict';\nmodule.exports = { verbs: ['go', 'subscribe'] };\n");
plant(APP_BREAKS + '/engine/script.js', "'use strict';\nspirit.eventStream.publish({});\n");

const RULE_TITLE = 'its manifest has no kind or operated: the node operates the server';
async function verdict(scriptPath, title) {
  const kept = [];
  const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
  RULE.checks(scriptPath, { test: T, run: PLANT, files: function () { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(PLANT); }, spirit: SPIRIT, node: { node: null } });
  const one = kept.filter(function (t) { return t.title === title; })[0];
  if (!one) return null;
  try { return (await one.body()) === true; } catch (e) { return null; }
}

test.run('it hands out appliesTo, its resource node, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'node' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);
test.run('a folder of the old format, its <name>.json naming no kind, is not judged by the old manifest rule', 0.4, async function () {
  return (await verdict(KEEPS, RULE_TITLE)) === null;
}, test.limit.quick);
test.run('a folder of the old format, its <name>.json naming a kind, is not judged by the old manifest rule', 0.4, async function () {
  return (await verdict(BREAKS, RULE_TITLE)) === null;
}, test.limit.quick);
const VERB_FILES = 'each verb of its script.js has its <verb>.json, each .json a verb but manifest.json';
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
const NOBRANCH = 'spirit/app/zznobranch';
plant(NOBRANCH + '/zznobranch.json', JSON.stringify({ identity: { icon: 'n', label: 'No branch' } }));
test.run('a folder of the old format with its <name>.json alone and no interface is no branch: the AGENTS.md rule does not judge it', 0.4, async function () {
  return (await verdict(NOBRANCH, AGENTS)) === null;
}, test.limit.quick);
test.run('a new-shape app with a verb in its script.js and no <verb>.json is red', 0.4, async function () {
  return (await verdict(NEW_BREAKS, VERB_FILES)) === false;
}, test.limit.quick);

const REQUIRES = 'an app with a server or cgi script does a spirit require of spirit/server/app/verbs/script.js in its script.js';
const NONE_OF_FIVE = 'it declares none of the five verbs spirit/server/app/verbs describes';
const THROUGH = 'it sends its pages nothing past spirit/server/app: no event stream publish and no job report of its own';
const LEAVES = 'its cgi script ends its own process only for a bad start, exit 2: leaving once all is sent is the app server\'s';
test.run('a planted cgi app that leaves by the app server keeps that rule', 0.4, async function () {
  return (await verdict(APP_KEEPS, LEAVES)) === true;
}, test.limit.quick);
test.run('a planted cgi app that breaks it is red: leaves by the app server', 0.4, async function () {
  return (await verdict(APP_BREAKS, LEAVES)) === false;
}, test.limit.quick);
test.run('a planted cgi app that requires the shared verbs keeps that rule', 0.4, async function () {
  return (await verdict(APP_KEEPS, REQUIRES)) === true;
}, test.limit.quick);
test.run('a planted cgi app that breaks it is red: requires the shared verbs', 0.4, async function () {
  return (await verdict(APP_BREAKS, REQUIRES)) === false;
}, test.limit.quick);
test.run('a planted cgi app that declares none of the five keeps that rule', 0.4, async function () {
  return (await verdict(APP_KEEPS, NONE_OF_FIVE)) === true;
}, test.limit.quick);
test.run('a planted cgi app that breaks it is red: declares none of the five', 0.4, async function () {
  return (await verdict(APP_BREAKS, NONE_OF_FIVE)) === false;
}, test.limit.quick);
test.run('a planted cgi app that publishes through the app server keeps that rule', 0.4, async function () {
  return (await verdict(APP_KEEPS, THROUGH)) === true;
}, test.limit.quick);
test.run('a planted cgi app that breaks it is red: publishes through the app server', 0.4, async function () {
  return (await verdict(APP_BREAKS, THROUGH)) === false;
}, test.limit.quick);

{
  const http = require('http');
  const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
  const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');
  const COPY_ROUTE = 'spirit/testicle/test/branchRules/test/tree';
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE), { recursive: true, force: true }); } catch (e) {  } });
  const COPY = { run: '' };
  const RUNNER = function () { return path.join(COPY.run, 'spirit', 'testicle', 'run', 'node', 'script.js'); };
  const SCRIPTS = ['spirit/bundle/script.js', 'spirit/zznewshape/script.js'];
  const NAMES = ['spirit.bundle', 'spirit.zznewshape'];
  const ZZ_NEW = {
    'script.js': "'use strict';\nif (typeof require === 'function') require('../script.js').requireScript('spirit/zznewshape/client/script.js'); else window.spirit.requireScript('spirit/zznewshape/client/script.js');\nmodule.exports = { verbs: { ping: { word: 'spirit/type/string/word/script.js' } } };\n",
    'client/script.js': "'use strict';\n(function branch(given, out) {\n  var OUT = out || {};\n  if (!out && typeof module !== 'undefined' && module) module.exports = OUT;\n  var D = typeof require === 'function' ? require('../../script.js').requireScript('spirit/client/script.js') : given;\n  if (!D) { var got = window.spirit.requireScript('spirit/client/script.js'); if (got && typeof got.then === 'function') got.then(function (g) { if (g && typeof g.getPath === 'function') branch(g, OUT); }); else if (got && typeof got.getPath === 'function') branch(got, OUT); return; }\n  D.makeStore(OUT, 'spirit.zznewshape', function () { return {}; });\n}());\n",
    'ping.json': JSON.stringify({ description: 'Ping.', request: { word: 'spirit/type/string/word/script.js' } }),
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
    try { if (H.proxy) H.proxy.close(); } catch (e) {  }
    if (!H.P) return;
    H.P.restore();
    await H.node.restart();
  });
  test.run('the provided node, started again with the branch planted in its tree, comes up with an address in front of it that counts what reaches it', 0.2, async function () {
    H.node = await LABH.providedNode({});
    if (!H.node.up || !H.node.run) return false;
    H.P = planter(H.node.run, test);
    Object.keys(ZZ_NEW).forEach(function (rel) { H.P.plant('spirit/zznewshape/' + rel, ZZ_NEW[rel]); });
    if (!(await H.node.restart())) return false;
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
  }, test.limit.slow, { why: 'it restarts the provided node with the branch planted' });
  test.run('the rule is run on two scripts in two branches, handed that node as testicle hands one', 0.2, async function () {
    if (!H.base || !COPY.run) return false;
    const env = Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: H.base, SPIRIT_MOUNT_RUN: H.node.run, SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/branchRules' });
    delete env.SPIRIT_WORLD_ASK;
    H.out = await new Promise(function (resolve) {
      const kid = require('child_process').spawn(process.execPath, SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/node/script.js', SCRIPTS), { cwd: COPY.run, env: env, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '';
      kid.stdout.on('data', function (d) { out += d; });
      kid.stderr.on('data', function (d) { out += d; });
      const timer = setTimeout(function () { try { kid.kill(); } catch (e) {  } }, 280000);
      kid.on('exit', function () { clearTimeout(timer); resolve(out); });
    });
    return /Test completed/.test(H.out) || false;
  }, test.limit.long, { why: 'it runs the node runner on two scripts' });
  test.run('the node handed to each script\'s run is up', 0.4, function () {
    const up = H.out.split('\n').filter(function (l) { return /the node its runner hands it is up ✅\s*$/.test(l); }).length;
    return up === SCRIPTS.length || false;
  }, test.limit.quick);
  test.run('each script uses the node it is handed, so calls naming spirit.bundle and calls naming spirit.zznewshape both reach it', 0.8, function () {
    const named = NAMES.filter(function (b) { return new RegExp('"' + b.split('.').join('\\.') + '[".]').test(H.bodies); });
    return named.length === 2 || false;
  }, test.limit.quick);
  const said = function (out, title) {
    const l = out.split('\n').map(function (x) { return x.replace(/^\*+\s*/, '').trim(); }).filter(function (x) { return x.indexOf(title + ' ') === 0; })[0];
    return !l ? null : /✅$/.test(l) ? true : /❌$/.test(l) ? false : null;
  };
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
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE + '2'), { recursive: true, force: true }); } catch (e) {  } });
  test.run('judged against that node, its verbs and its placing are red', 0.4, async function () {
    if (!H.base || !COPY2.run) return false;
    const env = Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: H.base, SPIRIT_MOUNT_RUN: H.node.run, SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/branchRules' });
    delete env.SPIRIT_WORLD_ASK;
    const out = await new Promise(function (resolve) {
      const kid = require('child_process').spawn(process.execPath, SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/node/script.js', ['spirit/zznewshape/script.js']), { cwd: COPY2.run, env: env, stdio: ['ignore', 'pipe', 'pipe'] });
      let o = '';
      kid.stdout.on('data', function (d) { o += d; });
      kid.stderr.on('data', function (d) { o += d; });
      const timer = setTimeout(function () { try { kid.kill(); } catch (e) {  } }, 280000);
      kid.on('exit', function () { clearTimeout(timer); resolve(o); });
    });
    return (said(out, NEW_TITLES[0]) === false && said(out, NEW_TITLES[1]) === false) || false;
  }, test.limit.long, { why: 'it runs the node runner on the wider copy' });

  const SYM_TITLE = 'every garbage call to its branch is refused by the sender and by the node with the same code and the same words';
  const ZZ_DRIFT = ZZ_NEW['script.js'].replace("ping: { word: 'spirit/type/string/word/script.js' }", "ping: { word: 'spirit/type/number/integer/script.js' }");
  const runAlone = function (copyRun) {
    const env = Object.assign({}, process.env, { SPIRIT_MOUNT_BASE: H.base, SPIRIT_MOUNT_RUN: H.node.run, SPIRIT_RULE_MODULES: 'spirit/testicle/test/any/branchRules' });
    delete env.SPIRIT_WORLD_ASK;
    return new Promise(function (resolve) {
      const kid = require('child_process').spawn(process.execPath, SPIRIT.requireScript('spirit/path/script.js').startArgs('spirit/testicle/run/node/script.js', ['spirit/zznewshape/script.js']), { cwd: copyRun, env: env, stdio: ['ignore', 'pipe', 'pipe'] });
      let o = '';
      kid.stdout.on('data', function (d) { o += d; });
      kid.stderr.on('data', function (d) { o += d; });
      const timer = setTimeout(function () { try { kid.kill(); } catch (e) {  } }, 280000);
      kid.on('exit', function () { clearTimeout(timer); resolve(o); });
    });
  };
  test.run('judged against that node, the planted branch whose script.js is the node\'s keeps the rule that both sides refuse alike', 0.6, async function () {
    if (!H.base || !COPY.run) return false;
    return said(await runAlone(COPY.run), SYM_TITLE) === true;
  }, test.limit.long, { why: 'it runs the node runner on the planted branch' });
  const COPY3 = { run: '' };
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE + '3'), { recursive: true, force: true }); } catch (e) {  } });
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

  const ONE_TITLES = ['each verb\'s <verb>.json describes its request and its reply, every field by a type path',
    'its script.js lists its verbs by name alone: a verb\'s request and reply are described in its <verb>.json'];
  const ZZ_ONE = {
    'script.js': "'use strict';\nif (typeof require === 'function') require('../script.js').requireScript('spirit/zznewshape/client/script.js'); else window.spirit.requireScript('spirit/zznewshape/client/script.js');\nmodule.exports = { verbs: ['ping'] };\n",
    'ping.json': JSON.stringify({ description: 'Ping.', request: { word: 'spirit/type/string/word/script.js' }, reply: { said: 'spirit/type/string/word/script.js' } }),
    'server/script.js': "'use strict';\nfunction verbs(node) {\n  return { ping: { handler: function (req, res) { node.readJsonBody(req).then(function () { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' }); res.end('{\"said\":\"pong\"}'); }, function (e) { node.bodyRefused(req, res, e); }); } } };\n}\nmodule.exports = { verbs: verbs };\n",
  };
  const COPY4 = { run: '' };
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE + '4'), { recursive: true, force: true }); } catch (e) {  } });
  test.run('judged against that node, the planted branch with copies of its ping\'s arguments and no reply described breaks the two one-place rules', 0.6, async function () {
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
  test.run('judged against that node, that copy keeps the two one-place rules', 0.6, async function () {
    if (!H.base || !COPY4.run) return false;
    const out = await runAlone(COPY4.run);
    return ONE_TITLES.every(function (t) { return said(out, t) === true; }) || false;
  }, test.limit.long, { why: 'it runs the node runner on the one-place copy' });
}

test.run('it starts no git for the tree: it reads the files it is handed in tools.files', 0.2, async function () {
  const cp = require('child_process');
  const was = cp.execFileSync;
  const S = require(require('path').join(__dirname, '../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/any/branchRules/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../..', 'script.js')), '..', '..');
  const TWO = ['spirit/app/desk/element/deskDetails/script.js', 'spirit/app/file/element/script.js'];
  let asked = 0;
  let listed = 0;
  cp.execFileSync = function (cmd) { if (cmd === 'git') asked += 1; return was.apply(this, arguments); };
  const judge = async function (batch) {
    const tools = { files: function () { listed += 1; return S.requireScript('spirit/testicle/run/none/script.js').filesOf(RUN_AT); }, run: RUN_AT, spirit: S, node: { node: null }, batch: batch, forbids: {} };
    for (const one of TWO) {
      const bodies = [];
      tools.test = { limit: test.limit, run: function (t, sev, body) { bodies.push(body); }, over: function (t, sev, files, judgeOne) { bodies.push(async function () { const l = typeof files === 'function' ? await files() : files; if (Array.isArray(l)) for (const f of l.slice(0, 3)) await judgeOne(f); }); }, hold: function () {}, release: function () {}, after: function () {}, forScript: function (s, fn) { fn(); } };
      try { RULE.checks(one, tools); } catch (e) {  }
      for (const b of bodies) { try { await b(); } catch (e) {  } }
    }
  };
  try {
    await judge(true); await judge(false);
    return (asked === 0 && listed > 0) || false;
  } finally { cp.execFileSync = was; }
}, test.limit.slow, { why: 'it judges two scripts of the checkout four times, reading the tree' });
