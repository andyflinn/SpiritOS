'use strict';
const SPIRIT = spirit;


const fs = require('fs');
const path = require('path');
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
  const filesOf = function (run) { return SPIRIT.requireScript('spirit/testicle/run/none/script.js').filesOf(run); };
  const REAL = 'spirit/bundle';
  const COPY_ROUTE = 'spirit/testicle/test/branchRules/test/copy';
  test.after(function () { try { fs.rmSync(tempFolder.path(COPY_ROUTE), { recursive: true, force: true }); } catch (e) {  } });
  const H = { node: null, proxy: null, handed: null, reached: 0, bodies: '' };
  test.after(function () { try { if (H.proxy) H.proxy.close(); } catch (e) {  } });
  const UP = 'the node its runner hands it is up';
  const judged = async function (run, titles) {
    const kept = [];
    const T = { limit: test.limit, run: function (t, severity, body) { kept.push({ title: t, body: body }); }, after: function () {}, forScript: function (s, fn) { fn(); }, hold: function () {}, release: function () {}, comment: function () {} };
    RULE.checks(REAL + '/script.js', { test: T, run: run, files: function () { return filesOf(run); }, spirit: SPIRIT, node: { node: H.handed } });
    const body = function (title) { const one = kept.filter(function (t) { return t.title === title; })[0]; return one ? one.body : null; };
    const up = body(UP);
    if (up) { try { await up(); } catch (e) {  } }
    const out = [];
    for (const title of titles) {
      const b = body(title);
      if (!b) { out.push(null); continue; }
      try { out.push((await b()) === true); } catch (e) { out.push(null); }
    }
    return out;
  };
  const copyOf = function (name, alter) {
    const run = path.join(tempFolder(COPY_ROUTE), name, 'spirit', 'run');
    const at = path.join(run, ...REAL.split('/'));
    fs.cpSync(path.join(H.node.run, ...REAL.split('/')), at, { recursive: true, filter: function (src) { return path.basename(src) !== 'test'; } });
    alter(at);
    return run;
  };
  const NEW_TITLES = ['its script.js, required on the node, stands at its folder\'s path on the spirit object with its verbs bound',
    'it serves exactly the verbs of its script.js', 'the node\'s api list names its branch, and the branch answers its verbs', 'the shell downloads its client/script.js'];
  const SYM_TITLE = 'every garbage call to its branch is refused by the sender and by the node with the same code and the same words';
  const ONE_TITLES = ['each verb\'s <verb>.json describes its request and its reply, every field by a type path',
    'its script.js lists its verbs by name alone: a verb\'s request and reply are described in its <verb>.json'];
  const SCRIPT_OF = function (verbs) { return "'use strict';\nspirit.requireScript('spirit/bundle/client/script.js');\nmodule.exports = { verbs: " + JSON.stringify(verbs) + " };\n"; };
  test.run('the provided node, as it is, gets an address in front of it that counts what reaches it', 0.2, async function () {
    H.node = await LABH.providedNode({});
    if (!H.node.up || !H.node.run) return false;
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
    const port = H.proxy.address().port;
    H.handed = { base: 'http://127.0.0.1:' + port, port: port, root: H.node.root, run: H.node.run, up: true };
    return true;
  }, test.limit.slow, { why: 'it puts an address in front of the provided node' });
  test.run('a real branch the provided node serves keeps the node part: placed, named in the api list, its verbs, its client', 0.4, async function () {
    if (!H.handed) return false;
    return (await judged(H.node.run, NEW_TITLES)).every(function (v) { return v === true; }) || false;
  }, test.limit.long, { why: 'it judges a real branch against the provided node' });
  test.run('the rule uses the node it is handed: its calls naming spirit.bundle reach that address', 0.8, function () {
    return (H.reached > 0 && /"spirit\.bundle[".]/.test(H.bodies)) || false;
  }, test.limit.quick);
  test.run('judged against that node, the real branch keeps the rule that both sides refuse alike', 0.6, async function () {
    if (!H.handed) return false;
    return (await judged(H.node.run, [SYM_TITLE]))[0] === true;
  }, test.limit.long, { why: 'it sends every garbage call to the provided node' });
  test.run('the real branch, each <verb>.json alone describing its request and its reply, keeps the two one-place rules', 0.6, async function () {
    if (!H.handed) return false;
    return (await judged(H.node.run, ONE_TITLES)).every(function (v) { return v === true; }) || false;
  }, test.limit.long, { why: 'it judges a real branch' });
  test.run('a copy of that one folder whose script.js declares a verb the node does not serve is red on its verbs and its placing', 0.4, async function () {
    if (!H.handed) return false;
    const run = copyOf('wider', function (at) {
      fs.writeFileSync(path.join(at, 'script.js'), SCRIPT_OF(['search', 'get', 'add', 'delete', 'zzpong']));
      fs.writeFileSync(path.join(at, 'zzpong.json'), fs.readFileSync(path.join(at, 'get.json')));
    });
    const got = await judged(run, NEW_TITLES.slice(0, 2));
    return (got[0] === false && got[1] === false) || false;
  }, test.limit.long, { why: 'it judges a changed copy against the provided node' });
  test.run('a copy of that one folder whose verb takes another type than the node\'s breaks the rule that both sides refuse alike', 0.6, async function () {
    if (!H.handed) return false;
    const run = copyOf('drift', function (at) {
      const get = JSON.parse(fs.readFileSync(path.join(at, 'get.json'), 'utf8'));
      get.request = JSON.parse(fs.readFileSync(path.join(at, 'search.json'), 'utf8')).request;
      fs.writeFileSync(path.join(at, 'get.json'), JSON.stringify(get));
    });
    return (await judged(run, [SYM_TITLE]))[0] === false;
  }, test.limit.long, { why: 'it sends every garbage call to the provided node' });
  test.run('a copy of that one folder with its verbs\' arguments in its script.js and no reply described breaks the two one-place rules', 0.6, async function () {
    if (!H.handed) return false;
    const run = copyOf('copies', function (at) {
      const verbs = {};
      ['search', 'get', 'add', 'delete'].forEach(function (v) {
        const j = JSON.parse(fs.readFileSync(path.join(at, v + '.json'), 'utf8'));
        verbs[v] = { owner: 'spirit/type/string/word/script.js' };
        delete j.reply;
        j.request = verbs[v];
        fs.writeFileSync(path.join(at, v + '.json'), JSON.stringify(j));
      });
      fs.writeFileSync(path.join(at, 'script.js'), SCRIPT_OF(verbs));
    });
    return (await judged(run, ONE_TITLES)).every(function (v) { return v === false; }) || false;
  }, test.limit.long, { why: 'it judges a changed copy' });
}

test.run('it starts no git for the tree: it reads the files it is handed in tools.files', 0.2, async function () {
  const jobs = spirit.requireScript('spirit/job/run/script.js');
  const was = { run: jobs.run, runSync: jobs.runSync, runAsync: jobs.runAsync, output: jobs.output };
  const S = require(require('path').join(__dirname, '../../../../..', 'script.js'));
  const RULE = S.requireScript('spirit/testicle/test/any/branchRules/script.js');
  const RUN_AT = require('path').resolve(require.resolve(require('path').join(__dirname, '../../../../..', 'script.js')), '..', '..');
  const TWO = ['spirit/app/desk/element/deskDetails/script.js', 'spirit/app/file/element/script.js'];
  let asked = 0;
  let listed = 0;
  Object.keys(was).forEach(function (k) { jobs[k] = function (o) { if (o && o.command === 'git') asked += 1; return was[k].apply(this, arguments); }; });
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
  } finally { Object.assign(jobs, was); }
}, test.limit.slow, { why: 'it judges two scripts of the checkout four times, reading the tree' });
