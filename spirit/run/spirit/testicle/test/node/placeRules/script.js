'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

function appliesTo(scriptPath) {
  return true;
}

function productScripts(RUN) {
  return execFileSync('git', ['ls-files'], { cwd: RUN, encoding: 'utf8' }).split('\n')
    .filter(function (f) { return /^spirit\/.+\.js$/.test(f) && !underTest(f) && f !== 'spirit/script.js' && fs.existsSync(path.join(RUN, f)); });
}
const LOAD = SPIRIT.requireScript('spirit/testicle/loadProbe/script.js');
function requireOnNode(RUN, run, rel) { return LOAD.spawned(run, LOAD.askOf(RUN, rel)); }

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const rel = String(scriptPath || '');
  const E = tools.nodeCopy || (tools.nodeCopy = { run: '', root: '', given: [], said: false });
  if (rel) E.given.push(rel);
  if (!E.said) {
    E.said = true;
    const { until } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
    test.run('the node its runner hands it, with the apps of the scripts on, is the tree to require the scripts in', 0.2, async function () {
      const n = tools.node && tools.node.node;
      if (!n || !n.base || !(n.run || n.root)) return false;
      E.node = n;
      E.run = n.run || path.join(n.root, 'spirit', 'run');
      if (typeof tools.before === 'function') await tools.before(E.run);
      const apps = (E.given.length ? E.given : tools.files().all.filter(function (f) { return f.indexOf('spirit/app/') === 0; }))
        .map(function (f) { return (/^spirit\/app\/([^/]+)\//.exec(f) || [])[1]; }).filter(function (x, i, all) { return x && all.indexOf(x) === i && fs.existsSync(path.join(E.run, 'spirit', 'app', x, 'manifest.json')); });
      const post = function (call, args) { return fetch(n.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args || {} }) }).then(function (r) { return r.json().then(function (x) { return { status: r.status, body: x }; }, function () { return { status: r.status, body: null }; }); }, function () { return { status: 0, body: null }; }); };
      await Promise.all(apps.map(async function (x) {
        const name = SPIRIT.dottedPath('spirit/app/' + x);
        await post('spirit.app.active', { key: name, active: true });
        if (!fs.existsSync(path.join(E.run, 'spirit', 'app', x, 'script.js'))) return;
        await until(function () { return post('spirit.verb', { branch: name, which: '' }).then(function (r) { return !!r.body && Array.isArray(r.body.verbs) && r.body.verbs.length > 0; }); }, 15000);
      }));
      const env = path.join(E.run, 'spirit', 'state', 'environment.json');
      if (!fs.existsSync(env)) { fs.mkdirSync(path.dirname(env), { recursive: true }); fs.writeFileSync(env, JSON.stringify({ PORT: Number(new URL(n.base).port) })); }
      return fs.existsSync(path.join(E.run, 'spirit/script.js')) || false;
    }, test.limit.slow, { why: 'it turns on, on the node it is handed, the apps of the scripts it judges' });
  }

  if (!rel) {
    test.run('more than a hundred product scripts are found, each to be required alone on the node and on a page', 0.2, function () {
      E.req = productScripts(RUN);
      return E.req.length > 100 || false;
    }, test.limit.quick);
    test.run('some of the product scripts load on the node', 0.2, async function () {
      if (!E.run || !E.req) return false;
      E.nodeLoaded = []; E.nodeBad = []; E.wrote = []; E.printed = []; E.timed = []; E.wired = [];
      const facts = new Array(E.req.length);
      let next = 0;
      await Promise.all(Array.from({ length: require('os').availableParallelism() }, async function () {
        while (next < E.req.length) { const i = next++; facts[i] = await requireOnNode(RUN, E.run, E.req[i]); }
      }));
      for (let i = 0; i < E.req.length; i++) {
        const f = E.req[i];
        const r = facts[i];
        if (r.runNew && r.runNew.length) E.wrote.push(f);
        if (r.err) continue;
        if (r.program) continue;
        if (r.printed) E.printed.push(f);
        if (r.timers > 0) E.timed.push(f);
        if (r.wire > 0) E.wired.push(f);
        E.nodeLoaded.push(f);
        if (r.promise) E.nodeBad.push(f);
        else if (!r.placed) E.nodeBad.push(f);
      }
      return E.nodeLoaded.length > 0 || false;
    }, test.limit.long, { why: 'it spawns node to require each product script' });
    test.run('on the node, every script that loads answers at once and stands at spirit.<path minus spirit>', 0.4, function () {
      if (!E.nodeLoaded) return false;
      return (E.nodeLoaded.length > 0 && !E.nodeBad.length) || false;
    }, test.limit.quick);
    test.run('on the node, loading a script leaves nothing new in run:// beside spirit/', 0.6, function () {
      if (!E.nodeLoaded) return false;
      return (E.nodeLoaded.length > 0 && !E.wrote.length) || false;
    }, test.limit.quick);
    test.run('on the node, a script that loads prints nothing', 0.4, function () {
      if (!E.nodeLoaded) return false;
      return (E.nodeLoaded.length > 0 && !E.printed.length) || false;
    }, test.limit.quick);
    test.run('on the node, a script that loads leaves no timer running', 0.4, function () {
      if (!E.nodeLoaded) return false;
      return (E.nodeLoaded.length > 0 && !E.timed.length) || false;
    }, test.limit.quick);
    test.run('on the node, every connection a script opens as it loads goes through spirit', 0.6, function () {
      if (!E.nodeLoaded) return false;
      return (E.nodeLoaded.length > 0 && !E.wired.length) || false;
    }, test.limit.quick);
    return;
  }
  let asked = null;
  const facts = function () { if (!asked) asked = (E.run && fs.existsSync(path.join(RUN, rel))) ? requireOnNode(RUN, E.run, rel) : Promise.resolve(null); return asked; };
  test.run('on the node, the script loads, answers at once and stands at spirit.<path minus spirit>', 0.4, async function () {
    const r = await facts();
    if (!r) return false;
    if (r.err) return false;
    if (r.program) return true;
    if (r.promise) return false;
    return r.placed || false;
  }, test.limit.slow, { script: rel, why: 'it spawns node to require the script' });
  test.run('on the node, loading it leaves nothing new in run:// beside spirit/', 0.6, async function () {
    const r = await facts();
    return (!!r && Array.isArray(r.runNew) && !r.runNew.length) || false;
  }, test.limit.slow, { script: rel, why: 'it waits for the script\'s require' });
  test.run('on the node, loading it prints nothing', 0.4, async function () {
    const r = await facts();
    if (!r || r.err) return false;
    if (r.program) return true;
    return (typeof r.printed === 'string' && !r.printed) || false;
  }, test.limit.slow, { script: rel, why: 'it waits for the script\'s require' });
  test.run('on the node, loading it leaves no timer running', 0.4, async function () {
    const r = await facts();
    if (!r || r.err) return false;
    if (r.program) return true;
    return (typeof r.timers === 'number' && r.timers <= 0) || false;
  }, test.limit.slow, { script: rel, why: 'it waits for the script\'s require' });
  test.run('on the node, every connection it opens as it loads goes through spirit', 0.6, async function () {
    const r = await facts();
    if (!r || r.err) return false;
    if (r.program) return true;
    return (typeof r.wire === 'number' && r.wire === 0) || false;
  }, test.limit.slow, { script: rel, why: 'it waits for the script\'s require' });
}

const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'node', own: false, forbids: FORBIDS_NAMES, checks: checks };
