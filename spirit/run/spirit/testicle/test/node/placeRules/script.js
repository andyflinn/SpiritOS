'use strict';
function underTest(p) { return require('../../../../script.js').requireScript('spirit/type/string/file/script/testicle/script.js').underTest(p); }
const SPIRIT = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

function appliesTo(scriptPath) {
  return true;
}

function placeKeys(rel) { const k = rel.replace(/\.js$/, '').split('/'); if (k.length > 1 && k[k.length - 1] === 'script') k.pop(); return k.slice(1); }
function productScripts(RUN) {
  return execFileSync('git', ['ls-files'], { cwd: RUN, encoding: 'utf8' }).split('\n')
    .filter(function (f) { return /^spirit\/.+\.js$/.test(f) && !underTest(f) && f !== 'spirit/script.js' && fs.existsSync(path.join(RUN, f)); });
}
const BRANCH_FILTER = { branch: SPIRIT.isBranchPath };
function isBranchScript(RUN, rel) { return /\/script\.js$/.test(rel) && BRANCH_FILTER.branch(path.posix.dirname(rel), function (p) { return fs.existsSync(path.join(RUN, p)); }) === true; }
function requireOnNode(RUN, run, rel) {
  return new Promise(function (resolve) {
    const iface = /\/api\.js$/.test(rel) || isBranchScript(RUN, rel);
    const probe = 'const path = require("path"); const s = require(path.join(process.cwd(), "spirit", "script.js"));' +
      'const timers = function () { return process.getActiveResourcesInfo().filter(function (k) { return k === "Timeout" || k === "Immediate"; }).length; }; const timersBefore = timers();' +
      'const viaSpirit = function (st) { return /[\\\\/]spirit[\\\\/](client[\\\\/])?script\\.js:/.test(st); }; const stackNow = function () { return String(new Error().stack).split("\\n").slice(3).join("\\n"); }; let wire = 0; const N = require("net"); const C = N.Socket.prototype.connect; N.Socket.prototype.connect = function () { const st = stackNow(); if (!/undici/.test(st) && !viaSpirit(st)) wire += 1; return C.apply(this, arguments); }; const F = globalThis.fetch; if (typeof F === "function") globalThis.fetch = function () { if (!viaSpirit(stackNow())) wire += 1; return F.apply(this, arguments); };' +
      'process.stdout.write("\\n@@start\\n");' +
      '(async function () { let at = null, err = false, promise = false; try { at = s.requireScript(' + JSON.stringify(rel) + '); promise = !!(at && typeof at.then === "function"); if (' + iface + ' && promise) at = await at; } catch (e) { err = !!String(e && e.message || e); }' +
      'await new Promise(function (r) { setTimeout(r, 200); });' +
      'const keys = ' + JSON.stringify(placeKeys(rel)) + '; const place = keys.reduce(function (o, k) { return o == null ? undefined : o[k]; }, s);' +
      'process.stdout.write("\\n@@" + JSON.stringify({ err: err, promise: ' + iface + ' ? false : promise, placed: ' + iface + ' ? place !== undefined : place !== undefined && place === at, timers: timers() - timersBefore, wire: wire }) + "\\n"); process.exit(0); }());';
    const beside = function () { try { return fs.readdirSync(run).filter(function (n) { return n !== 'spirit'; }); } catch (e) { return null; } };
    const runBefore = beside();
    const kid = spawn(process.execPath, ['-e', probe], { cwd: run, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    let out = '';
    kid.stdout.on('data', function (d) { out += d; });
    kid.stderr.on('data', function (d) { out += d; });
    let hung = false;
    const t = setTimeout(function () { hung = true; kid.kill('SIGKILL'); }, 20000);
    kid.on('close', function () {
      clearTimeout(t);
      const m = /\n@@(\{.*)\n/.exec(out);
      let r = null; try { r = m ? JSON.parse(m[1]) : null; } catch (e) { r = null; }
      const runAfter = beside();
      const said = /\n@@start\n([\s\S]*?)(\n@@\{|$)/.exec(out);
      const out2 = r || (hung ? { err: true, promise: false, placed: false } : { err: false, program: true, promise: false, placed: false });
      out2.runNew = runBefore && runAfter ? runAfter.filter(function (n) { return runBefore.indexOf(n) === -1; }) : null;
      out2.printed = said ? said[1].trim() : null;
      resolve(out2);
    });
  });
}

function checks(scriptPath, tools) {
  const test = tools.test;
  const RUN = tools.run;
  const rel = String(scriptPath || '');
  const E = tools.nodeCopy || (tools.nodeCopy = { run: '', root: '', given: [], said: false });
  if (rel) E.given.push(rel);
  if (!E.said) {
    E.said = true;
    const { scratchNode } = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
    test.run('a copy of the tree with a node of its own is made to require the scripts in', 0.2, async function () {
      const apps = (E.given.length ? E.given : execFileSync('git', ['ls-files', '--', 'spirit/app'], { cwd: RUN, encoding: 'utf8' }).split('\n'))
        .map(function (f) { return (/^spirit\/app\/([^/]+)\//.exec(f) || [])[1]; }).filter(function (a, i, all) { return a && all.indexOf(a) === i; });
      E.node = await scratchNode({ servers: apps.map(function (n) { return SPIRIT.dottedPath('spirit/app/' + n); }), before: tools.before });
      if (!E.node || !E.node.up) return false;
      if (!E.node.root) return false;
      E.root = E.node.root;
      E.run = path.join(E.root, 'spirit', 'run');
      const env = path.join(E.run, 'spirit', 'state', 'environment.json');
      if (!fs.existsSync(env)) { fs.mkdirSync(path.dirname(env), { recursive: true }); fs.writeFileSync(env, JSON.stringify({ PORT: Number(new URL(E.node.base).port) })); }
      return fs.existsSync(path.join(E.run, 'spirit/script.js')) || false;
    }, test.limit.slow, { why: 'it starts a scratch node on a copy of the tree' });
    test.after(async function () {
      if (E.node && E.node.child) { try { E.node.child.kill(); } catch (e) {  } await new Promise(function (r) { setTimeout(r, 300); }); }
      if (E.root) try { SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(E); } catch (e) {  }
    });
  }

  if (!rel) {
    test.run('more than a hundred product scripts are found, each to be required alone on the node and on a page', 0.2, function () {
      E.req = productScripts(RUN);
      return E.req.length > 100 || false;
    }, test.limit.quick);
    test.run('some of the product scripts load on the node', 0.2, async function () {
      if (!E.run || !E.req) return false;
      E.nodeLoaded = []; E.nodeBad = []; E.wrote = []; E.printed = []; E.timed = []; E.wired = [];
      for (const f of E.req) {
        const r = await requireOnNode(RUN, E.run, f);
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
module.exports = { appliesTo: appliesTo, resource: 'node', own: true, forbids: FORBIDS_NAMES, checks: checks };
