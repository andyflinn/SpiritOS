'use strict';
// spirit/run/spirit/testicle/test/any/branchRules/script.js
// A RULE MODULE OF THE GENERAL TEST (goal/G49.27, step 2a; box v5, Andy's Go: "spirit/testicle/ is the faceless test system",
// the general rules become modules, one rule set one module). Its checks are the part branchRules(ARGS) of
// the old -general runner of spirit/test/, moved here unchanged in what they check and in their titles; its runner now,
// which loads this module and calls it, is spirit/testicle/run/node/script.js (goal/G49.27, step 3). Its own test: ./test/script.js. A rule module hands out { appliesTo, resource, own, forbids, checks }:
//   appliesTo(scriptPath)      whether a path handed may be one this module judges (the runner asks it before checks)
//   resource                   'none' | 'node' | 'browser' | 'relay': what its checks stand on
//   own                        true when its checks change their node, which then is one of its own
//   forbids                    the names its checks look for, which the name rules skip in its own files (Andy: "All, cw's way")
//   checks(scriptPath, tools)  says its tests, each a test.run with its title; scriptPath '' judges every script it
//                              applies to. tools: { test, run, spirit, node, forbids }, the reporter, the run root judged, its
//                              spirit object, the run's one shared scratch node ({ node }) and every module's forbids by folder.
const SPIRIT = require('../../../../script.js');

function appliesTo(scriptPath) {
  // A branch folder is a folder under spirit/; which one, if any, holds the path handed is found by checks (its home),
  // which judges nothing for a path in no branch.
  return !scriptPath || /^spirit\//.test(String(scriptPath));
}

function checks(scriptPath, tools) {
const ARGS = scriptPath ? [scriptPath] : [];
const test = tools.test;

// EVERY RULE OF A BRANCH, JUDGED ON EACH BRANCH FOLDER (goal/G43.32; spec: ./script-sibling-branchRules.md). A general test,
// beside spirit.js, outside every branch. Andy: "make sure nobody can add an app implementing a branch, without adhering to
// the rules, this means that a test outside of each branch must assert this.", "such a general test must therefore
// "recognize" a branch folder, and assert all rulers relating to branches.", "would that not actually be a general test
// script-sibling-branchRules?", and to Q7: "branch test only needs to associate a failure with either spirit/<name>/ or
// spirit/app/<name>/".
//
//   SPIRIT_RULE_MODULES=spirit/testicle/test/any/branchRules node spirit/testicle/run/node/script.js spirit/app/desk   one branch, its folder the argument
//   SPIRIT_RULE_MODULES=spirit/testicle/test/any/branchRules node spirit/testicle/run/node/script.js                   every branch
//
// Each rule is one test (goal/G47.2: one title per test, unique in its suite): its answer names every branch folder that
// breaks it. A rule is said only when a branch it applies to is judged, so none passes on nothing.
//
// A branch is recognized by its folder (testModule.js branchesOf; Andy: "app-branches are easily identified using the
// patterns: spirit/app/<name>/<name>.js, spirit/app/<name>/<name>.json", "and system branches by: spirit.<name>.api.js &&
// spirit.<name>.data.js"). Every check is named by its branch folder. What it took in, per branch, from the five tests
// that held branch rules (goal/G43.32, Q6: "absolutely, AND MAKE SURE NO TEST GETS LOST."): spirit-branchFinder.js,
// data-caches.js, apiDoor-branchGate.js, server-appBranch.js, introSpector-branchVerbs.js; what judges no branch went back
// to the test of the module it judges (../client/test/script.js, which data-caches.js went into, ./script.js, its branchFinder part). A scratch node; never a live one.

const fs = require('fs');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const RUN = tools.run;
const H = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { branchesOf } = SPIRIT.requireScript('spirit/testicle/testModule/script.js');
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;

const ASK_MS = 8000;
const BATCH = 10;
// A file tracked but not on disk reads as empty, so a deletion not yet committed is judged and never crashes the report.
function has(rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } }
// A file's code, comments left out. This part's own: de889b3e took it away, and part 2 threw on it, so no test on a node ran.
function code(file) { let t = ''; try { t = fs.readFileSync(file, 'utf8'); } catch (e) { return ''; } return t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1'); }
// NOBODY ADDS A BRANCH PAST THE RULES: the tree is every file git keeps and every file not yet added that git does not
// ignore, so a new app's branch is judged before it is committed.
const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: RUN, encoding: 'utf8' }).split('\n').filter(Boolean);
// NEW-SHAPE BRANCHES TOO (goal/G49.15, box v16; goal/G49.23): a folder holding script.js and client/script.js, by the system's
// own rule, spirit.isBranchPath in the spirit object; branchesOf knows the old shape (api.js and data.js) and the apps alone.
const BRANCH_FILTER = { branch: SPIRIT.isBranchPath };
const ALL = (function () {
  const old = branchesOf(RUN);
  const known = old.map(function (b) { return b.dir; });
  const inTree = function (rel) { return tracked.indexOf(rel) !== -1 && has(rel); };
  const dirs = tracked.filter(function (f) { return /^spirit\/.+\/script\.js$/.test(f) && !/(^|\/)test\//.test(f) && !VENDORED_FOLDERS.holds(f); })
    .map(function (f) { return path.posix.dirname(f); });
  const fresh = dirs.filter(function (d, i) { return dirs.indexOf(d) === i && known.indexOf(d) === -1 && BRANCH_FILTER.branch(d, inTree) === true; })
    .map(function (d) { return { dir: d, name: path.posix.basename(d), kind: 'branch' }; });
  return old.concat(fresh).sort(function (x, y) { return x.dir < y.dir ? -1 : 1; });
}());
// WHAT FITS (box v94, 2: "all scripts listed in the arguments that fit"): a branch folder, or a file in one, which is judged
// as its branch; anything in no branch is not this part's, and it judges nothing.
const handed = ARGS[0] ? String(ARGS[0]).replace(/^\.\//, '').replace(/^spirit\/run\//, '').replace(/\/$/, '') : '';
// ONLY A FILE OF THE BRANCH FOLDER ITSELF (goal/G47.4; Andy: "if (folder is a branch folder) { run those tests here}", "the
// idea here is that better-organized general tests will run faster."): a file whose own folder is a branch folder, or the
// folder handed; a branch's elements and tests, in folders below it, are not judged as their branch again.
const home = handed ? ALL.filter(function (b) { return handed === b.dir || path.posix.dirname(handed) === b.dir; })[0] : null;
if (handed && !home) return;
const asked = home ? home.dir : '';
const TARGETS = asked ? ALL.filter(function (b) { return b.dir === asked; }) : ALL;

// Its name, as the node's api list names it (spirit/server/script.js loadBranches): its folder's path in dots (goal/G49.19).
TARGETS.forEach(function (b) { b.branch = SPIRIT.dottedPath(b.dir); });

// A rule judged on every branch it applies to: each judge answers true when its branch keeps it, false when it breaks it.
function overAll(list, judge) {
  let ok = true;
  list.forEach(function (b) { if (!judge(b)) ok = false; });
  return ok;
}
const apps = TARGETS.filter(function (b) { return b.kind === 'app'; });

// the branches
if (asked) {
  test.run('the folder handed is a branch folder', 0.2, function () {
    return TARGETS.length > 0;
  }, test.limit.quick);
} else {
  test.run('the branch folders are recognized, an app\'s (desk) and a system one (fs) among them', 0.2, function () {
    return (ALL.length >= 20 && ALL.some(function (b) { return b.dir === 'spirit/app/desk'; }) && ALL.some(function (b) { return b.dir === 'spirit/fs'; })) || false;
  }, test.limit.quick);
}
TARGETS.forEach(function (b) {
});

// ── 1. RECOGNIZED, AND ITS INTERFACE ────────────────────────────────────────────────────────────────────────────────
// A BRANCH IS ITS FOLDER'S PATH, NEVER A NAME TRANSLATED TO ONE (goal/G49.13; Andy: "WSL, general test: NO FUCKING translated old
// branch names! PATHS!!!!"): no index of api.js files by a name, and no guess of where a name's api.js may stand.
// THE NEW SHAPE'S VERBS AND THEIR .json FILES MATCH TOO (goal/G49.31; Andy: "is there no general test that asserts that all
// verbs in <app>/script.js have their corresponding verb.json"): a branch with no api.js whose script.js declares the verbs
// keeps the same rule, one to one; its manifest.json is no verb's.
// EACH BRANCH AS ITS FILES SAY (goal/G49.42, cw: "a branch's script.js now lists its verbs as names ... and the spirit object's
// loader puts the table from the verb files in its place"): its names from its script.js, each verb's request from its <verb>.json,
// the one place; a script.js still holding a table is kept as it is, for the rule below that its script.js names no type path.
const requestOf = function (dir, v) { try { const j = JSON.parse(fs.readFileSync(path.join(RUN, dir, v + '.json'), 'utf8')); return j && j.request && typeof j.request === 'object' && !Array.isArray(j.request) ? j.request : null; } catch (e) { return null; } };
const withScript = TARGETS.filter(function (b) { return has(b.dir + '/script.js'); }).filter(function (b) {
  // READ FRESH, NAMES COPIED: the loader puts the table in the list's place on the cached export, so a script this process loads
  // through spirit.requireScript (the runner loads the testicle app), before or after, hands the table, not what its file says.
  const at = path.join(RUN, b.dir, 'script.js');
  try { delete require.cache[require.resolve(at)]; b.smod = require(at); } catch (e) { b.smod = { threw: true }; }
  const v = b.smod && b.smod.verbs;
  b.snames = Array.isArray(v) ? v.slice() : null;
  if (Array.isArray(v)) { b.sverbs = {}; v.forEach(function (n) { b.sverbs[n] = requestOf(b.dir, n); }); }
  else b.sverbs = v && typeof v === 'object' ? v : null;
  return !!b.sverbs || !!b.smod.threw;
});
if (withScript.length) {
  // Its arguments are read from that file by the loader since goal/G49.42 (one place), so there is no second copy to compare.
  test.run('each verb of its script.js has its <verb>.json, each .json a verb but manifest.json', 0.4, function () {
    return overAll(withScript, function (b) {
      if (!b.sverbs) return false;
      const verbs = Object.keys(b.sverbs);
      let files = [];
      try { files = fs.readdirSync(path.join(RUN, b.dir)).filter(function (f) { return /\.json$/.test(f) && f !== 'manifest.json'; }).map(function (f) { return f.slice(0, -5); }); } catch (e) { return false; }
      if (files.some(function (f) { return verbs.indexOf(f) === -1; })) return false;
      return verbs.every(function (v) {
        let j = null;
        try { j = JSON.parse(fs.readFileSync(path.join(RUN, b.dir, v + '.json'), 'utf8')); } catch (e) { return false; }
        return !!j && typeof j === 'object' && !Array.isArray(j);
      });
    });
  }, test.limit.quick);
}

// ONE PLACE FOR A VERB'S REQUEST AND REPLY (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY
// VALIDATION. ASSERTED. NOW!", and of the verb files: "that part is obviously the json format for both sides of verbs"): each
// verb's <verb>.json describes its request and its reply, every field by a type path; a field holding fields is an object of
// them, a list of rows a list of one such object. No other file of the branch holds a copy: its script.js lists its verbs by
// name, a list of words (a page function's own argument check, or a manifest's, is no verb's and not judged here),
// its server code (server/, engine/, cgi/) hands no request or reply beside a handler.
function described(d) {
  if (typeof d === 'string') return !!typeOf(d);
  if (Array.isArray(d)) return d.length === 1 && described(d[0]);
  if (d && typeof d === 'object') return Object.keys(d).every(function (k) { return described(d[k]); });
  return false;
}
const verbFile = function (b, v) { try { return JSON.parse(fs.readFileSync(path.join(RUN, b.dir, v + '.json'), 'utf8')); } catch (e) { return null; } };
const SERVER_CODE = ['server/script.js', 'engine/script.js', 'cgi/script.js'];
if (withScript.length) {
  test.run('each verb\'s <verb>.json describes its request and its reply, every field by a type path', 0.6, function () {
    return overAll(withScript, function (b) {
      if (!b.sverbs) return false;
      return Object.keys(b.sverbs).every(function (v) {
        const j = verbFile(b, v);
        return !!j && !!j.request && typeof j.request === 'object' && !Array.isArray(j.request) && described(j.request) &&
          Object.prototype.hasOwnProperty.call(j, 'reply') && described(j.reply);
      });
    });
  }, test.limit.quick);
  test.run('its script.js lists its verbs by name alone: a verb\'s request and reply are described in its <verb>.json', 0.6, function () {
    return overAll(withScript, function (b) {
      const v = b.snames;
      return Array.isArray(v) && v.length > 0 && v.every(function (n) { return typeof n === 'string' && /^[A-Za-z][A-Za-z0-9.-]*$/.test(n); });
    });
  }, test.limit.quick);
  test.run('its server code hands no request or reply beside a handler: a verb\'s <verb>.json is the one place', 0.6, function () {
    return overAll(withScript, function (b) {
      return SERVER_CODE.every(function (rel) { return !has(b.dir + '/' + rel) || !/(^|[\s{,])(request|reply)\s*:/.test(code(path.join(RUN, b.dir, rel))); });
    });
  }, test.limit.quick);
}

// EVERY BRANCH HOLDS ITS AGENTS.md (goal/G49.31; Andy: "every BRANCH must hold AGENTS.md and <verb>.json files"): not empty;
// what it says is the branch's own. An app that is no branch holds none (spirit/testicle/test/app/any/appTreeRules/script.js).
// A branch is one that serves an interface: an old one with its api.js, a new one with script.js and client/script.js. An old
// face-only app, its <name>.json alone (join, goal/G49.34), is counted by branchesOf but is no branch, and holds no AGENTS.md.
const realBranches = TARGETS.filter(function (b) { return has(b.dir + '/script.js') && has(b.dir + '/client/script.js'); });
// Judged only where there is a branch, so a file of no branch judges nothing here rather than passing on nothing.
if (realBranches.length) {
  test.run('every branch holds its AGENTS.md, and it is not empty', 0.4, function () {
    return overAll(realBranches, function (b) {
      let t = '';
      try { t = fs.readFileSync(path.join(RUN, b.dir, 'AGENTS.md'), 'utf8'); } catch (e) { return false; }
      return t.trim().length > 0;
    });
  }, test.limit.quick);
}

// ── 1a. AN APP BRANCH'S DESCRIPTION─────────────────────────────────────────────────────────────────────────────────
// AGENT.md, an app: "the app branch's live at spirit/run/spirit/app/<name>/, each described by its own <name>/<name>.json
// (goal/G43.2)"; Andy, box: "containing identity:icon and identity:label", and "spirit.app also holds the branch's verb,
// search, so no app may take the name of a verb." (goal/G43.6); ./appServer.md: "<name>.json has no kind or
// operated. The node operates the server."
// ITS manifest.json, FLAT (goal/G49.29, box v15: icon, label, intrinsic, remote); the old <name>.json is read no more (goal/G49.38).
function manifestOf(b) {
  try { return JSON.parse(fs.readFileSync(path.join(RUN, b.dir + '/manifest.json'), 'utf8')); } catch (e) { return { threw: true }; }
}
if (apps.length) {
  // <branch>: its description
  test.run('its manifest names its icon and its label', 0.4, function () {
    return overAll(apps, function (b) {
      const j = manifestOf(b);
      return !!j && !j.threw && typeof j.icon === 'string' && !!j.icon && typeof j.label === 'string' && !!j.label;
    });
  }, test.limit.quick);
  test.run('its manifest has no kind or operated: the node operates the server', 0.4, function () {
    return overAll(apps, function (b) {
      const j = manifestOf(b);
      return !!j && !j.threw && !('kind' in j) && !('operated' in j);
    });
  }, test.limit.quick);
  test.run('its name is no verb of the app branch', 0.4, function () {
    let appVerbs = [];
    // Read from its <verb>.json files, never by loading spirit/app/script.js (goal/G49.27, Q4).
    try { appVerbs = fs.readdirSync(path.join(RUN, 'spirit', 'app')).filter(function (f) { if (!/\.json$/.test(f) || f === 'app.json') return false; try { const j = JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', f), 'utf8')); return !!j && typeof j.description === 'string'; } catch (e) { return false; } }).map(function (f) { return f.slice(0, -5); }); } catch (e) { appVerbs = []; }
    return overAll(apps, function (b) {
      return appVerbs.length > 0 && appVerbs.indexOf(b.name) === -1;
    });
  }, test.limit.quick);
}

// ── 3. ON A NODE: SERVED, GATED, FOUND ──────────────────────────────────────────────────────────────────────────────
// THE VALUES, FROM THE TYPE FILES (Andy's type system): each argument names its type file by its full path,
// spirit/type/<...>/script.js (goal/G49.13), and that file is asked. The wrong value is the first of TRIES its isValid throws for; the good one its defaultValue,
// or else the first of TRIES it answers true for. The old rule names (text, id, number, ...) are gone from here: their
// good value "x" failed a real id, so every call was refused for it and the door was never judged.
const TRIES = [true, 12345, 1.5, 'not a number', 'x', 'yes', 'http://192.0.2.1:9/', 'zz-no-such-file', 'a@b.example', {}, [], '', null];
function typeOf(rule) {
  const r = String(rule).replace(/\?$/, '');
  if (!/^spirit\/([A-Za-z][A-Za-z0-9]*\/)*type(\/[A-Za-z][A-Za-z0-9]*)+\/script\.js$/.test(r)) return null;
  try { return SPIRIT.requireScript(r); } catch (e) { return null; }
}
function takes(T, v) { try { return T.isValid(v) === true; } catch (e) { return false; } }
// undefined: the type takes every try, or none.
function wrongFor(T) { return TRIES.find(function (v) { return !takes(T, v); }); }
function goodFor(T) {
  let d; try { d = T.defaultValue(); } catch (e) { d = undefined; }
  if (d !== undefined && takes(T, d)) return d;
  return TRIES.find(function (v) { return takes(T, v); });
}
// A FIELD HOLDING FIELDS IS A TYPE OF ITS OWN HERE (goal/G49.50: job.run's callback): its good value the required fields' good
// ones, any value that is no such object its wrong one. Null where a field in it cannot be judged.
function typeFor(rule) {
  if (typeof rule === 'string') return typeOf(rule);
  // A LIST OF ONE DESCRIPTION (goal/G49.42, G49.52: fields inline, as the one argument check reads them): a list whose every row fits it; its good
  // value a list of one good row, any value that is no list its wrong one.
  if (Array.isArray(rule)) {
    const row = rule.length === 1 ? typeFor(rule[0]) : null;
    if (!row || goodFor(row) === undefined) return null;
    return {
      isValid: function (v) {
        if (!Array.isArray(v) || !v.every(function (x) { return takes(row, x); })) throw new Error('not that list');
        return true;
      },
      defaultValue: function () { return [goodFor(row)]; },
    };
  }
  if (!rule || typeof rule !== 'object' || Array.isArray(rule)) return null;
  const keys = Object.keys(rule);
  const T = {};
  keys.forEach(function (k) { T[k] = typeFor(rule[k]); });
  if (keys.some(function (k) { return !T[k] || goodFor(T[k]) === undefined; })) return null;
  const optional = function (k) { return /\?$/.test(String(rule[k])); };
  return {
    isValid: function (v) {
      const fits = !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every(function (k) { return !!T[k]; }) &&
        keys.every(function (k) { return v[k] === undefined ? optional(k) : takes(T[k], v[k]); });
      if (!fits) throw new Error('not that object');
      return true;
    },
    defaultValue: function () { const o = {}; keys.forEach(function (k) { if (!optional(k)) o[k] = goodFor(T[k]); }); return o; },
  };
}
function asksFor(fam, verb, decl) {
  const out = [];
  if (!decl || typeof decl !== 'object' || Array.isArray(decl)) return out;
  const keys = Object.keys(decl);
  // An argument with no type file, or with no good or wrong value from it, cannot be judged: the verb is red, never a
  // vacuous green (a call refused for that argument would pass for one refused for the argument under test).
  const T = {};
  keys.forEach(function (k) { T[k] = typeFor(decl[k]); });
  if (keys.some(function (k) { return !T[k] || goodFor(T[k]) === undefined || wrongFor(T[k]) === undefined; })) return [{ fam: fam, verb: verb, unjudged: true }];
  const base = {};
  keys.forEach(function (k) { if (!/\?$/.test(String(decl[k]))) base[k] = goodFor(T[k]); });
  keys.forEach(function (k) {
    const wrong = Object.assign({}, base); wrong[k] = wrongFor(T[k]);
    out.push({ fam: fam, verb: verb, args: wrong });
    if (!/\?$/.test(decl[k])) { const miss = Object.assign({}, base); delete miss[k]; out.push({ fam: fam, verb: verb, args: miss }); }
  });
  out.push({ fam: fam, verb: verb, args: Object.assign({}, base, { zzNoSuchArgument: 1 }) });
  return out;
}

// NEW-SHAPE BRANCHES ON THE NODE TOO (goal/G49.35, wsl's gap: the part below judged only api.js branches, and every branch but
// testicle is new-shape now): a branch of script.js and client/script.js (spirit.isBranchPath), its interface its script.js, its
// verbs those script.js declares (withScript, above). An app among them is switched on, but an intrinsic one with no server.
// THE RELAY BRANCH IS A RELAY'S ONLY (goal/G49.25: "the fs watcher, when !spirit.IS_RELAY, will never mark spirit.relay as a
// branch"): a node hides it on purpose, so it is judged below by its absence, never as a branch the node serves.
const RELAY_DIR = 'spirit/relay';
const relayHere = withScript.filter(function (b) { return b.dir === RELAY_DIR; });
const servedNew = withScript.filter(function (b) { return !!b.sverbs && b.dir !== RELAY_DIR; });
const switchedNew = servedNew.filter(function (b) {
  if (b.dir.indexOf('spirit/app/') !== 0) return false;
  let j = null; try { j = JSON.parse(fs.readFileSync(path.join(RUN, b.dir, 'manifest.json'), 'utf8')); } catch (e) { j = null; }
  return !!j && !(j.intrinsic === true && !has(b.dir + '/server/script.js'));
});
const onNode = servedNew;
const verbsOf = function (b) { return b.sverbs || {}; };
// Required on the node as every script is (spirit.requireScript), a new-shape branch's script.js stands at its folder's path on the
// spirit object (spirit/fs/script.js at spirit.fs; spirit/app/agent/script.js at spirit.app.agent), its verbs bound there.
const PLACED_NEW = `
const s = require(process.argv[1] + '/spirit/script.js');
const out = {};
(async function () {
  for (const d of JSON.parse(process.argv[2])) {
    try {
      const fam = await s.requireScript(d + '/script.js');
      let at = s; d.split('/').slice(1).forEach(function (k) { at = at && at[k]; });
      const decl = (fam && fam.verbs) || {};
      const names = (fam && fam.functions) || {};
      out[d] = { placed: !!at && typeof at === 'object' && at === fam, verbs: Object.keys(decl).length,
        unbound: Object.keys(decl).filter(function (v) { return !(at && typeof at[names[v] || v] === 'function'); }) };
    } catch (e) { out[d] = { threw: true }; }
  }
  console.log(JSON.stringify(out));
  process.exit(0);
}());
`;
const N = { node: null, tree: null };
function raw(call, args) {
  const c = new AbortController();
  const timer = setTimeout(function () { c.abort(); }, ASK_MS);
  return fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: call, args: args === undefined ? {} : args }), signal: c.signal })
    .then(function (r) { return r.text().then(function (t) { let body = null; try { body = JSON.parse(t); } catch (e) { body = null; } return { status: r.status, body: body, text: t }; }); },
      function () { return { status: 0, body: null, text: '' }; })
    .then(function (r) { clearTimeout(timer); return r; });
}
function up() { return !!N.node && N.node.up; }
// WHAT THE NODE ANSWERS spirit.branch AND spirit.verb (goal/G49.45; goal/G49.41, Q9; Andy: "the ask when empty should only return branches
// with permitted verbs, and when call with a valid branch, a list of verbs"): spirit.branch its branch names, { branches }; spirit.verb
// {branch, which: ''} that branch's verb names, { verbs }. Waited for once, until
// the list names every branch judged here; then each branch's verbs, asked of it, kept by its name (null when none).
async function treeOf() {
  if (N.tree) return N.tree;
  const tree = {};
  await H.until(function () {
    return raw('spirit.branch', {}).then(function (r) { const names = r.body && Array.isArray(r.body.branches) ? r.body.branches : []; return onNode.every(function (b) { return names.indexOf(b.branch) !== -1; }); });
  }, 60000);
  for (const b of onNode) {
    const r = await raw('spirit.verb', { branch: b.branch, which: '' });
    const verbs = r.body && Array.isArray(r.body.verbs) ? r.body.verbs : null;
    tree[b.branch] = r.status === 200 && verbs && verbs.length ? verbs : null;
  }
  N.tree = tree;
  return tree;
}
// The verb names the node answers for b's branch, or null.
function branchIn(b) { const t = N.tree || {}; return t[b.branch] || null; }
if (onNode.length || relayHere.length) {
  // THE NODE TESTICLE HANDS THE RUN (goal/G47.1; Andy: "are the tests not ordered in the general test so that all tests
  // requiring a scratch node can use the same one?"): handed a list, every part runs once a script, so a node of its own
  // would boot once a branch; the node testicle hands its run (shared: true, as -browser.js takes it) serves them all. Run
  // by hand, with none handed, it gets one of its own.
  test.run('a scratch node comes up for this suite', 0.2, async function () {
    if (!N.node) N.node = tools.node.node || (tools.node.node = await H.scratchNode({ shared: true }));
    return N.node.up || false;
  }, test.limit.slow, { why: 'it starts a scratch node' });
  // AN API IS LISTED ONCE IT HAS A DEFAULT PAIRING (goal/G49.47, box v18: "an api with no provider is an inactive branch"): a branch under
  // spirit/api/ is on the node's api list, and answers, only with a provider and a pairing of it, so the scratch node is given one
  // provider and one default pairing for each such branch, as an owner gives them.
  const apisHere = onNode.filter(function (b) { return /^spirit\/api\//.test(b.dir); });
  if (apisHere.length) {
    test.run('an api is served once it has a default pairing: the scratch node holds a provider and one pairing for each', 0.2, async function () {
      if (!up()) return false;
      const made = await raw('spirit.provider.add', { icon: '🧪', label: 'zz scratch provider', url: N.node.base + '/v1' });
      if (made.status !== 200 || !made.body || !made.body.id) return false;
      let ok = true;
      for (const b of apisHere) {
        const pair = await raw('spirit.provider.offer.add', { api: b.dir, provider: made.body.id, icon: '🧪', label: 'zz scratch pairing', default: true });
        if (pair.status !== 200) ok = false;
      }
      return ok;
    }, test.limit.slow, { why: 'it adds a provider and pairings to a scratch node' });
  }
  // An app's branch is served once its server runs (the owner's app.active); the node's own are served by the node.
  if (switchedNew.length) {
    test.run('its app is switched on', 0.2, async function () {
      if (!up()) return false;
      let ok = true;
      for (const b of switchedNew) {
        // The app branch's verbs by its id since goal/G49.20: spirit.app.active.
        const on = await raw('spirit.app.active', { key: b.branch, active: true });
        if (on.status !== 200) ok = false;
      }
      return ok;
    }, test.limit.slow, { why: 'it switches every app on, one after the other, each starting its server' });
  }
  // required on the node
  // Required on the node, in a process of the scratch node's run root, so its spirit.js knows that node (its
  // environment.json): the test stands without a node of the checkout's own.
  if (servedNew.length) test.run('its script.js, required on the node, stands at its folder\'s path on the spirit object with its verbs bound', 0.4, async function () {
    if (!up()) return false;
    await treeOf();
    const sRun = path.join(N.node.root, 'spirit', 'run');
    const ran = spawnSync(process.execPath, ['-e', PLACED_NEW, sRun, JSON.stringify(servedNew.map(function (b) { return b.dir; }))], { cwd: sRun, encoding: 'utf8', timeout: 120000 });
    let placed = {};
    try { placed = JSON.parse(String(ran.stdout || '').trim().split('\n').pop()); } catch (e) { placed = { threw: true }; }
    return overAll(servedNew, function (b) {
      const g = placed[b.dir] || { threw: true };
      return (!g.threw && g.placed && g.verbs === Object.keys(b.sverbs).length && !g.unbound.length) ? true : false;
    });
  }, test.limit.long, { why: 'it spawns node to require each script.js' });
  // THE RELAY BRANCH, ON A NODE, IS HIDDEN (goal/G49.25): the node's api list names no spirit.relay.
  if (relayHere.length) test.run("on a node the api list names no spirit.relay: the relay branch is a relay's only", 0.4, async function () {
    if (!up()) return false;
    const r = await raw('spirit.branch', {});
    const names = r.body && Array.isArray(r.body.branches) ? r.body.branches : null;
    return (!!names && names.indexOf('spirit.relay') === -1 && names.length > 0) || false;
  }, test.limit.quick);
  // <branch>: on a node, named in its api list with verbs of its own. Its script.js is the caller's own copy: the node answers its
  // verb names, never the file (goal/G49.41, Q9: "the caller can then get the interfaces for those verbs from the local node").
  if (onNode.length) test.run('the node\'s api list names its branch, and the branch answers its verbs', 0.4, async function () {
    if (!up()) return false;
    await treeOf();
    return overAll(onNode, function (b) { return !!branchIn(b); });
  }, test.limit.quick);
  // It serves exactly the verbs its own api.js declares (goal/G43.20; Andy: "IN THIS ONE, OR WE'LL NEVER GET FUCKING
  // DONE.", "WSL, NOTE AND ASSERT THIS IN YOUR TESTS, IN THE PROPER PLACE, DILIGENTLY WITHOUT FUCKING CHEATING."), no
  // FS set among them. Beyond an api.js only by decision: appServer's DEBUG on every server (desk/G2.5: "DEBUG
  // auto-verb supplied by appServer is approved."), and appServer's remote on every server (goal/G47.5, box v12: "it created an
  // auto-verb called \"remote\"") and its listener (Andy: "the listener must be an auto-verb of
  // spirit/server/app/script.js!"). Desk's item.rules verbs went with the rules (goal/G47.4, box v36).
  const exactly = function (b) {
    const branch = branchIn(b);
    if (!branch) return false;
    const declared = Object.keys(verbsOf(b));
    const offered = branch;
    const decided = ['DEBUG', 'remote', 'listener', 'subscribe', 'unsubscribe'];
    const extra = offered.filter(function (v) { return declared.indexOf(v) === -1 && decided.indexOf(v) === -1; });
    const missing = declared.filter(function (v) { return offered.indexOf(v) === -1; });
    return (!extra.length && !missing.length) ? true : false;
  };
  if (servedNew.length) test.run('it serves exactly the verbs of its script.js', 0.4, function () {
    if (!up()) return false;
    return overAll(servedNew, exactly);
  }, test.limit.quick);
  if (onNode.length) test.run('its branch carries no FS set', 0.4, function () {
    if (!up()) return false;
    return overAll(onNode, function (b) {
      const branch = branchIn(b);
      if (!branch) return false;
      const fs_ = branch.filter(function (v) { return /^FS\./.test(v); });
      return !fs_.length;
    });
  }, test.limit.quick);
  // EVERY BROKEN CALL IS REFUSED AT THE DOOR (goal/G41.30; Andy, of "only the spirit object checks those rules, on the
  // caller's side. A raw call to /spirit, the attacker's way, reaches the handler unchecked": "this needs fixing in
  // this item."; an app's in its own process, decided 9): from its declaration, a raw call over http, no spirit
  // object, breaks each verb's arguments three ways, an argument of the wrong type, a required one left out, one no
  // verb names; each must answer a 4xx with a code, before the handler runs.
  const broken = function (b) { const asks = []; const vs = verbsOf(b); Object.keys(vs).forEach(function (v) { asksFor(b.branch, v, vs[v]).forEach(function (a) { asks.push(a); }); }); return asks; };
  const thrownAt = onNode.filter(function (b) { return broken(b).length > 0; });
  if (thrownAt.length) {
    test.run('every broken call to its branch on /spirit is refused at the door with a 4xx and a code', 0.4, async function () {
      if (!up()) return false;
      let ok = true;
      for (const b of thrownAt) {
        if (!branchIn(b)) { ok = false; continue; }
        const asks = broken(b);
        // A SERVER JUST SWITCHED ON ANSWERS FIRST (cw's find on testicle: busy right after its switch, it left calls unanswered past
        // the three tries, and those counted wrong though its door refused each one rightly): the branch is waited for until it
        // answers one of the calls, any answer, up to a minute; only then are the calls judged.
        const first = asks.filter(function (x) { return !x.unjudged; })[0];
        if (first) await H.until(function () { return raw(first.fam + '.' + first.verb, first.args).then(function (r) { return r.status !== 0 && !(r.body && r.body.code === 'app-not-running'); }); }, 60000);
        let wrong = 0;
        let seen = 0;
        for (let i = 0; i < asks.length; i += BATCH) {
          const batch = asks.slice(i, i + BATCH);
          // NO ANSWER IS NO VERDICT (Andy: "too many flips are always suspicious."): a call the node left unanswered within
          // ASK_MS, on a node busy with a long run, said nothing about the door, and flipped the check red and back. It is
          // asked again, up to three times; any answer, right or wrong, is judged as it comes, and one never answered stays
          // wrong.
          const asked = function (a) {
            if (a.unjudged) return Promise.resolve({ status: 0 });
            const once = function (left) { return raw(a.fam + '.' + a.verb, a.args).then(function (r) { return r.status === 0 && left > 0 ? once(left - 1) : r; }); };
            return once(2);
          };
          const got = await Promise.all(batch.map(asked));
          got.forEach(function (r) {
            seen += 1;
            const c = r.body && r.body.code;
            if (!(r.status >= 400 && r.status < 500 && typeof c === 'string' && c && c !== 'handler-failed')) wrong += 1;
          });
        }
        if (!(seen === asks.length && !wrong)) ok = false;
      }
      return ok;
    }, test.limit.slow, { why: 'it sends every broken call to the node over http' });
  }

  // BOTH SIDES OF THE WIRE REFUSE ALIKE (goal/G49.42; Andy: "I consider it a felony if not both sides of the wire use the exact
  // same <branch>/script.js to validate request argument.", "get wsl's proposal done, assert the equal response to
  // garbage/invalid verb arguments on both sides of the wire.....", "i need asserted type checking for everything that goes on
  // the wire. always."). The sender is a spirit object of the node's own world, a process of the scratch node's run root (a
  // key it knows is the node's: spirit/type/string/ID/script.js reads them from its tree's spirit/state/), its check
  // spirit.checkArgs asked with each verb's rules from THIS tree's <branch>/script.js; the other side is the node, the same call
  // sent raw over http. Each garbage call must be refused on both, with the same code and the same words.
  // The garbage, per verb: the broken calls above (each argument of a wrong type, each required one left out, one the verb
  // does not name); each argument given, in turn, every kind JSON.parse makes that the sender refuses (a kind it takes is never
  // sent, as it would reach the handler); and arguments that are no object.
  const SENDER_SIDE = `
const SPIRIT = require(process.argv[1] + '/spirit/script.js');
const TRIES = ${JSON.stringify(TRIES)};
const GARBAGE_KINDS = ['garbage', 12345, true, null, { x: 'garbage' }, [1, 2, 3]];
const NOT_AN_OBJECT = [[1, 2, 3], 'garbage', 12345, null];
${typeOf.toString()}
${takes.toString()}
${wrongFor.toString()}
${goodFor.toString()}
${typeFor.toString()}
${asksFor.toString()}
const out = [];
const said = function (call, decl, args) { const r = SPIRIT.checkArgs(call, decl, args); out.push({ call: call, args: args, refused: !!r, code: r ? r.code : null, words: r ? r.message : null }); return !!r; };
for (const b of JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8'))) {
  Object.keys(b.verbs).forEach(function (v) {
    const decl = b.verbs[v];
    const call = b.branch + '.' + v;
    asksFor(b.branch, v, decl).forEach(function (a) { if (a.unjudged) out.push({ call: call, unjudged: true }); else said(call, decl, a.args); });
    const keys = decl && typeof decl === 'object' && !Array.isArray(decl) ? Object.keys(decl) : [];
    const base = {};
    keys.forEach(function (k) { const T = typeFor(decl[k]); if (T && !/\\?$/.test(String(decl[k]))) base[k] = goodFor(T); });
    keys.forEach(function (k) {
      GARBAGE_KINDS.forEach(function (g) {
        const args = Object.assign({}, base); args[k] = g;
        if (SPIRIT.checkArgs(call, decl, args)) said(call, decl, args);
      });
    });
    NOT_AN_OBJECT.forEach(function (g) { said(call, decl, g); });
  });
}
// Written to a file, never stdout: a long line to a pipe is cut short when the process exits before it is flushed.
require('fs').writeFileSync(process.argv[3], JSON.stringify(out));
process.exit(0);
`;
  const SENDER_ROUTE = 'spirit/testicle/test/branchRules/senderSide';
  const SENDER_TEMP = function () { return SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder(SENDER_ROUTE); };
  test.after(function () { try { fs.rmSync(SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder.path(SENDER_ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
  const comparedAt = onNode.filter(function (b) { return Object.keys(verbsOf(b)).length > 0; });
  if (comparedAt.length) {
    test.run('every garbage call to its branch is refused by the sender and by the node with the same code and the same words', 0.6, async function () {
      if (!up()) return false;
      await treeOf();
      if (comparedAt.some(function (b) { return !branchIn(b); })) return false;
      if (!N.node.root) return false;
      const sRun = path.join(N.node.root, 'spirit', 'run');
      // The list handed to it in a temp folder from the one helper (goal/G47.1: "nothing else builds a temp path").
      const temp = SENDER_TEMP();
      const listAt = path.join(temp, 'verbs.json');
      fs.writeFileSync(listAt, JSON.stringify(comparedAt.map(function (b) { return { branch: b.branch, verbs: verbsOf(b) }; })));
      const outAt = path.join(temp, 'asks.json');
      try { fs.rmSync(outAt, { force: true }); } catch (e) { /* none yet */ }
      spawnSync(process.execPath, ['-e', SENDER_SIDE, sRun, listAt, outAt], { cwd: sRun, encoding: 'utf8', timeout: 300000 });
      let asks = null;
      try { asks = JSON.parse(fs.readFileSync(outAt, 'utf8')); } catch (e) { asks = null; }
      if (!Array.isArray(asks) || !asks.length) return false;
      let ok = true;
      for (let i = 0; i < asks.length; i += BATCH) {
        const got = await Promise.all(asks.slice(i, i + BATCH).map(function (a) {
          if (a.unjudged || !a.refused) return Promise.resolve(false);
          // The node, asked up to three times when it leaves a call unanswered (as the door's check above).
          const once = function (left) { return raw(a.call, a.args).then(function (r) { return r.status === 0 && left > 0 ? once(left - 1) : r; }); };
          return once(2).then(function (r) {
            const body = r.body || {};
            return r.status >= 400 && r.status < 500 && body.code === a.code && body.error === a.words;
          });
        }));
        if (got.indexOf(false) !== -1) ok = false;
      }
      return ok;
    }, test.limit.slow, { why: 'it sends every garbage call to the node over http' });
  }

  // EACH data.js FETCHED BY ITS PATH (goal/G47.1, box v182: "It is loaded by that path with spirit.requireScript, data.js exactly
  // as api.js"; a -general test opens no browser).
  // A new-shape branch's client, client/script.js, fetched by its path as data.js is (goal/G49.23).
  const clients = servedNew.filter(function (b) { return has(b.dir + '/client/script.js'); });
  if (clients.length) {
    test.run('the shell downloads its client/script.js', 0.4, async function () {
      if (!up()) return false;
      let ok = true;
      for (const b of clients) {
        const got = await fetch(N.node.base + '/' + b.dir + '/client/script.js').then(function (r) { return r.text().then(function (t) { return { status: r.status, text: t }; }); }, function () { return { status: 0, text: '' }; });
        if (!(got.status === 200 && got.text.indexOf('.makeStore(') !== -1)) ok = false;
      }
      return ok;
    }, test.limit.quick);
  }
}

test.after(async function () {
  // The run's one node is let go once, by the first script's after.
  if (!N.node || N.node.letGo) return;
  N.node.letGo = true;
  // A handed node is the run's: let go, never stopped and its tree never freed.
  if (N.node && N.node.shared) { try { await N.node.release(); } catch (e) { /* the run's */ } }
  else if (N.node) {
    try { if (N.node.child) N.node.child.kill(); } catch (e) { /* gone */ }
    await H.sleep(300);
    try { if (N.node.root) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(N.node); } catch (e) { /* scratch */ }
  }
});
}

// No name its checks look for is skipped in its files (goal/G49.27, Andy: "All, cw's way"): it forbids none by name.
const FORBIDS_NAMES = [];
module.exports = { appliesTo: appliesTo, resource: 'node', own: false, forbids: FORBIDS_NAMES, checks: checks };
