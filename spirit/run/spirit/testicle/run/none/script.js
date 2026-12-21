'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');

const RUN = spirit.runRoot;
const GENERAL = 'spirit/testicle/test';
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

function runRel(a) {
  const abs = path.isAbsolute(String(a)) ? String(a) : path.resolve(String(a));
  const r = path.relative(RUN, abs).split(path.sep).join('/');
  if (SPIRIT.requireScript('spirit/path/script.js').inRun(r) && fs.existsSync(abs)) return r;
  return String(a).split(path.sep).join('/').replace(/^\.?\//, '').replace(/^spirit\/run\//, '');
}
function givenOf(argv) {
  return argv.filter(function (a, i) { return a.indexOf('--') !== 0 && argv[i - 1] !== '--test'; }).map(runRel);
}

function found(root, load, every) {
  const at = root || RUN;
  const pull = load || function (rel) { return SPIRIT.requireScript(rel); };
  const dirs = [];
  (function into(rel) {
    let names = [];
    try { names = fs.readdirSync(path.join(at, rel), { withFileTypes: true }); } catch (e) { return; }
    const own = rel === GENERAL ? null : names.filter(function (d) { return d.isFile() && d.name === 'script.js'; })[0];
    if (own) dirs.push({ dir: rel, file: rel + '/' + own.name });
    names.filter(function (d) { return d.isDirectory() && !SPIRIT.requireScript('spirit/path/script.js').isUnderTest(d.name + '/'); }).map(function (d) { return d.name; }).sort()
      .forEach(function (n) { into(rel + '/' + n); });
  }(GENERAL));
  const only = every ? '' : String(process.env.SPIRIT_RULE_MODULES || '').replace(/\/+$/, '');
  return dirs.sort(function (a, b) { return a.dir < b.dir ? -1 : a.dir > b.dir ? 1 : 0; }).filter(function (d) { const dir = d.dir; return !only || dir === only || dir.indexOf(only + '/') === 0; }).map(function (d) {
    let m = null;
    try { m = pull(d.file); } catch (e) { m = null; }
    return { dir: d.dir, module: m && typeof m.checks === 'function' && typeof m.appliesTo === 'function' ? m : null };
  });
}
function forbidsOf(list, root, load) {
  const out = {};
  const all = process.env.SPIRIT_RULE_MODULES ? list.concat(found(root, load, true)) : list;
  all.forEach(function (r) { if (r.module && Array.isArray(r.module.forbids)) out[r.dir] = r.module.forbids.map(String); });
  return out;
}

function threw(dir, t) {
  const fail = function () { return false; };
  if (dir === 'spirit/testicle/test/any/generalRules') t.run('its general rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/any/branchRules') t.run('its branch rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/any/titleRules') t.run('its title rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/any/noFuckingGarbage') t.run('its garbage rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/any/searchRules') t.run('its search rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/any/testReachRules') t.run('its test reach rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/any/verbOpRules') t.run('its verb op rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/any/typeRules') t.run('its type rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/app/any/folderRules') t.run('its app folder rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/app/any/singularRules') t.run('its job and event singular rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/app/any/appAppRules') t.run('its app app rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/node/placeRules') t.run('its node place rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/browser/placeRules') t.run('its browser place rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/browser/pageRules') t.run('its page rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else if (dir === 'spirit/testicle/test/app/browser/mountRules') t.run('its app mount rules make their tests without throwing', 0.2, fail, t.limit.quick);
  else t.run('a general part of it makes its tests without throwing', 0.2, fail, t.limit.quick);
}

function reporterFor(dir, t) {
  const own = Object.create(t);
  own.run = function (title, severity, body, limit, opts) { return t.run(title, severity, body, limit, Object.assign({}, opts || {}, { module: dir })); };
  own.over = function (title, severity, files, judge, limit, opts) { return t.over(title, severity, files, judge, limit, Object.assign({}, opts || {}, { module: dir })); };
  return own;
}

const readKept = new Map();
function read(at) {
  const abs = path.isAbsolute(String(at)) ? String(at) : path.join(RUN, String(at));
  if (!readKept.has(abs)) { try { readKept.set(abs, { text: fs.readFileSync(abs, 'utf8') }); } catch (e) { readKept.set(abs, { error: e }); } }
  const held = readKept.get(abs);
  if (held.error) throw held.error;
  return held.text;
}
const readerFs = Object.assign({}, fs, { readFileSync: function (p, enc) { const e = typeof enc === 'string' ? enc : enc && enc.encoding; return e === 'utf8' || e === 'utf-8' ? read(p) : fs.readFileSync(p, enc); } });
const TREE_MS = 3000;
function readTree() {
  const repo = path.join(RUN, '..', '..');
  const began = Date.now();
  const listed = SPIRIT.requireScript('spirit/job/run/script.js').runSync({ command: 'git', args: ['ls-files'], cwd: repo }).stdout.split('\n').filter(Boolean);
  listed.forEach(function (f) { try { read(path.join(repo, f)); } catch (e) {  } });
  files().all.forEach(function (f) { try { read(f); } catch (e) {  } });
  return { files: listed.length, ms: Date.now() - began };
}

let filesKept = null;
function files() {
  if (!filesKept) filesKept = filesOf(RUN, process.env.SPIRIT_SCRIPT_LIST);
  return filesKept;
}
function filesOf(run, listFile) {
  const PATH = SPIRIT.requireScript('spirit/path/script.js');
  const all = [];
  (function walk(rel) {
    let names = [];
    try { names = fs.readdirSync(path.join(run, rel), { withFileTypes: true }); } catch (e) { return; }
    names.forEach(function (d) {
      const next = rel ? rel + '/' + d.name : d.name;
      if (d.isDirectory()) { if (!PATH.isStateFolder(d.name) && !PATH.isVendored(next)) walk(next); return; }
      if (d.isFile()) all.push(next);
    });
  }('spirit'));
  all.sort();
  let scripts = null;
  try { if (listFile) scripts = JSON.parse(fs.readFileSync(listFile, 'utf8')); } catch (e) { scripts = null; }
  if (!Array.isArray(scripts)) scripts = all.filter(PATH.isScript);
  return { scripts: scripts.slice().sort(), all: all };
}

function runModules(resource, list, given, tools, order) {
  const t = tools.test;
  const mine = list.filter(function (r) { return !r.module || r.module.resource === resource; });
  const toolsOf = {};
  let sharedNow = Object.create(null);
  const shared = function (key, make) {
    if (!(key in sharedNow)) { const handed = typeof tools.seed === 'function' ? tools.seed(key) : undefined; sharedNow[key] = Promise.resolve().then(handed !== undefined ? function () { return handed; } : make); }
    return sharedNow[key];
  };
  const dropShared = async function () {
    const held = sharedNow;
    sharedNow = Object.create(null);
    for (const key of Object.keys(held)) { try { const v = await held[key]; if (v && typeof v.close === 'function') await v.close(); } catch (e) {  } }
  };
  const toolsFor = function (r) {
    if (!toolsOf[r.dir]) toolsOf[r.dir] = Object.assign({}, tools, { files: files, read: read, fs: readerFs, shared: shared, test: reporterFor(r.dir, t), node: r.module.own === true ? { node: null, own: true } : tools.node });
    return toolsOf[r.dir];
  };
  const part = function (r, one) {
    const said = function () { if (one) t.forScript(one, function () { threw(r.dir, t); }); else threw(r.dir, t); };
    try {
      if (!r.module) throw new Error(r.dir + ' hands out no rule module');
      if (!r.module.appliesTo(one || '')) return null;
      return Promise.resolve(r.module.checks(one || '', toolsFor(r))).then(null, said);
    } catch (e) { said(); return null; }
  };
  if (order === 'script') {
    const staged = mine.slice().sort(function (x, y) { return ((x.module && Number(x.module.stage)) || 0) - ((y.module && Number(y.module.stage)) || 0); });
    return (async function () {
      if (!given.length) { for (const r of staged) await part(r, ''); return; }
      for (const one of given) {
        for (const r of staged) { let answer = null; t.forScript(one, function () { answer = part(r, one); }); await answer; }
        await dropShared();
      }
    }());
  }
  if (order === 'module') {
    return (async function () {
      for (const r of mine) {
        if (!given.length) { await part(r, ''); continue; }
        for (const one of given) { let answer = null; t.forScript(one, function () { answer = part(r, one); }); await answer; }
      }
    }());
  }
  if (!given.length) return Promise.all(mine.map(function (r) { return part(r, ''); }));
  const ran = function () { return typeof t.drained === 'function' ? t.drained() : new Promise(function (r) { setImmediate(r); }); };
  const turn = async function () {
    for (let k = 0; k < given.length; k += 1) {
      if (k) await ran();
      const answers = [];
      t.forScript(given[k], function () { mine.forEach(function (r) { answers.push(part(r, given[k])); }); });
      await Promise.all(answers);
    }
  };
  if (typeof t.feed !== 'function') return turn();
  t.feed(true);
  return turn().finally(function () { t.feed(false); });
}
function needed(resource, list, given, own) {
  return list.some(function (r) {
    return !!r.module && r.module.resource === resource && (own === undefined || (r.module.own === true) === own) &&
      (given.length ? given.some(function (one) { return r.module.appliesTo(one); }) : r.module.appliesTo(''));
  });
}
function timed(boot, limitMs) {
  let timer = null;
  const late = new Promise(function (resolve) { timer = setTimeout(function () { resolve(false); }, limitMs); });
  return Promise.race([Promise.resolve().then(boot).then(function (up) { return up === true; }, function () { return false; }), late])
    .then(function (up) { clearTimeout(timer); return up; });
}

module.exports = { RUN: RUN, GENERAL: GENERAL, TREE_MS: TREE_MS, runRel: runRel, givenOf: givenOf, found: found, forbidsOf: forbidsOf, threw: threw, reporterFor: reporterFor, runModules: runModules, needed: needed, timed: timed, files: files, filesOf: filesOf, read: read, readerFs: readerFs, readTree: readTree };

if (spirit.requireScript('spirit/path/script.js').isStarted('spirit/testicle/run/none/script.js')) {
  const list = found();
  const given = givenOf(process.argv.slice(2));
  if (!given.length) test.run('the tree is read once for every whole-tree rule: every tracked file of the repository, within three seconds', 0.6, function () {
    const r = readTree();
    return (r.files > 100 && r.ms <= TREE_MS) || false;
  }, test.limit.slow, { why: 'it reads every tracked file of the repository once, for all the whole-tree rules after it; it holds itself to three seconds' });
  runModules('none', list, given, { test: test, run: RUN, spirit: SPIRIT, node: { node: null }, forbids: forbidsOf(list) });
}
