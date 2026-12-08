'use strict';
require('../../script.js');

// spirit/run/spirit/app/manager/script.js
// THE app BRANCH'S CORE MODULE (goal/G43.2). Andy, box: "we build a skeleton core-api-branch, not a separate server,
// precisely the OLD way, the new branch is called "app"", and "it provides a probabilitySearch, over the list of it's
// "plugin" modules". Its contract and its test: ./test/app.md and ./test/app.js.
//
//   createApp({ rootDir, jobs }) -> { search(body), active(body), label(body), icon(body) }
//     search({ q })   the plugins the words fit, best first, as { key: the folder's path in dots (spirit.app.desk), label: the
//                     row as JSON }; no words is every plugin. "it's minimum, no filters, just a search string."
//     active({ key, active })  sets a plugin's active in node.json in its state folder (spirit.statePath of its folder),
//                     publishes the rows, and the node starts or
//                     stops its server, if it has one (goal/G43.12).
//                     A key that is no plugin is refused, so no path can be written through it (goal/G43.9).
//     label({ key, label }), icon({ key, icon })  the same, for its label and its icon. Its manifest.json gives the default,
//                     node.json overrides it, and none writes the manifest (Q4: "yes.", Q6: "that would apply to all changes").
//                     Whether it has a face is its element/script.js's alone (goal/G43.18, Q10: app.shell went; goal/G49.29).
//
// A PLUGIN IS A FOLDER WITH ITS OWN manifest.json (goal/G49.29; it was <name>/<name>.json, Andy, G43.1's box: "the new "default"
// pattern in that module is: /<name>/<name>.json", read no more since goal/G49.38), read from the disk at each search, so no list
// names one. test/, the app branch's own tests, is no plugin.
//
// WHO PAINTS, LISTENS (Andy, G41.32): the permanent job 'apps' holds every plugin's row, { apps: { key: row } }, published
// whole as a plugin's file changes, so a connect's snapshot is the whole push a cache forgets for (spirit/client/script.js's forget).
// The fs watcher hears the disk; nothing here watches it again. A face with no star keeps today's stream (goal/G41.33), so
// it hears no such job: it asks again when a connect forgets (./element/search/app/rowFormAppActive.js).

const fs = require('fs');
const path = require('path');
const limits = spirit.requireScript('spirit/limits/script.js');
const probabilityStringObjectMatch = spirit.requireScript('spirit/search/object/script.js').probabilityStringObjectMatch;
const createProbabilityBucket = spirit.requireScript('spirit/listLimiter/script.js').createProbabilityBucket;

const ROOM = limits.PLAINTEXT_MAX - Buffer.byteLength(JSON.stringify({ ok: true, items: [], more: false }), 'utf8');
// A plugin's own manifest, or its folder: what changes the table. A folder is a plugin by the fs cache's app flag
// (spirit.isAppPath), anywhere in the tree (goal/G49.19); its manifest is its manifest.json (goal/G49.29, box v15: "the manifest
// file stands at <appFolder>/manifest.json"), the old <name>.json no more (goal/G49.38).
function isManifest(p) { const parts = String(p).split('/'); return parts.length > 1 && parts[parts.length - 1] === 'manifest.json'; }

// goal/G43.6, Andy, box: "spirit.app also holds the branch's verb, search, so no app may take the name of a verb."
// The branch's interface through spirit.requireScript (goal/G43.32; since goal/G49.20 spirit/app/script.js, a branch of the new
// shape): in node placed at once at its folder's own name, spirit.app, the verbs read from there; the binding it
// also starts asks this node, which this file needs nothing of.
// The verbs as spirit.requireScript hands the branch back (goal/G49.23; goal/G49.9: never read at its place), kept once bound:
// they are asked only when a folder is judged, never as this file loads.
let VERBS = {};
// BOUND AGAIN UNTIL IT IS (goal/G49.55: a node that starts this server before spirit/state/environment.json names its port refuses the
// branch's interface once, "this VM has no node", and the one try the file made at load was all it made, so no folder named like a verb was
// ever held back and the rule's test stood red in the scratch node): asked again each second, up to a minute, until the interface answers.
function bindVerbs(tries) {
  Promise.resolve(spirit.requireScript('spirit/app/script.js')).then(function (b) {
    const held = (b && b.verbs) || {};
    VERBS = {};
    (Array.isArray(held) ? held : Object.keys(held)).forEach(function (n) { VERBS[String(n)] = true; });
  }, function () {
    if (tries < 60) { const t = setTimeout(function () { bindVerbs(tries + 1); }, 1000); if (t && typeof t.unref === 'function') t.unref(); }
  });
}
bindVerbs(0);

function tree() { return spirit.requireScript('spirit/fs/dataset/script.js'); }
// What spirit.isAppPath judges an app by, besides its manifest: its script.js, and its element/, server/, cgi/ and client/ folders and
// their script.js (spirit.appParts).
function isAppPart(p) { return /(^|\/)((element|server|cgi|client)(\/script\.js)?|script\.js)$/.test(String(p)); }
// AN APP IS KNOWN BY ITS FOLDER'S PATH (goal/G49.19, box: "ALL aspects of jobs/processes identify them by the full path of
// their branch, whereever they may be mounted"; "all translation from name to path or back is NOT PERMITTED"): its key is
// that path in dots, spirit.app.desk, the name it has on the wire; its folder, its manifest and its state follow from the path.
function idOf(dir) { return spirit.dottedPath(dir); }
function baseOf(dir) { const d = String(dir); return d.slice(d.lastIndexOf('/') + 1); }

function createApp(opts) {
  const o = opts || {};
  // goal/G43's box: "the file ... node.json belongs to the node". No file is not active: "must be set to true by the user".
  // In its state folder by spirit.statePath (goal/G49.17): spirit/state/app/desk/node.json for spirit/app/desk.
  function stateFile(dir) { return path.join(o.rootDir, ...spirit.statePath(dir).split('/'), 'node.json'); }
  function stateOf(dir) {
    try { const s = JSON.parse(fs.readFileSync(stateFile(dir), 'utf8')); return s && typeof s === 'object' ? s : {}; } catch (e) { return {}; }
  }

  // A plugin's row, or null when the folder has no manifest.json. ITS FACTS (goal/G49.29, box v15), from the one reader, coreFiles'
  // appFacts: its manifest.json and its folders (the old <name>.json is read no more, goal/G49.38).
  function rowOf(dir) {
    const facts = spirit.requireScript('spirit/fs/coreFiles/script.js').appFacts(path.resolve(o.rootDir, '..', '..'), dir);
    if (!facts) return null;
    const i = { label: facts.label, icon: facts.icon, intrinsic: facts.intrinsic };
    const s = stateOf(dir);
    // AN INTRINSIC SHELL-ONLY APP IS ALWAYS ACTIVE (goal/G43.14), whatever node.json says; AN INTRINSIC APP WITH A SERVER IS
    // SWITCHED AS ANY APP, off until its user turns it on (goal/G49.36, Andy: "that the rule from now on", "testicle will be installed, not removable, but off/inactive by default"): its node.json says.
    return { key: idOf(dir), label: String(s.label || i.label || baseOf(dir)), icon: String(s.icon || i.icon || ''), active: (i.intrinsic === true && facts.server !== true) || s.active === true, intrinsic: i.intrinsic === true,
      // WHETHER IT RUNS ON THE NODE (goal/G43.18, Q6, Andy: "yes."): its server/script.js (goal/G49.29), for the
      // app search's server filter.
      nodeMount: facts.server === true,
      // WHETHER IT TAKES CLIENT MODE (goal/G49.8, box v3; Andy: "node:remote is a new manifest entry"): false only where its
      // manifest.json's remote is false, so the shell draws no remote in its title bar and its server refuses remote.
      nodeRemote: facts.remote !== false,
      // A CGI APP OF THE NEW FORMAT (goal/G49.31, box v9: "the app manager's rows: cgi in place of run; runOnly goes"): its folder's
      // cgi/script.js; switched on like any other app. No row says run any more: the old node.run kind has no app left (goal/G49.32).
      cgi: facts.cgi === true,
      // A FACE ON THE SHELL (goal/G43.20; Andy: "MAKE SURE aN APP WITHOUT shell:mount NEVER SHOWS A FUCKING TILE!"): its element/script.js,
      // the one thing that gives it a tile (goal/G49.29).
      // An app whose manifest says runArguments true gives no tile: the app detail draws its element in the Run row (goal/G49.58; Andy, 2026-12-08 20:12, 20:30).
      shellMount: facts.face === true && facts.runArguments !== true,
      // A BRANCH OF ITS OWN (goal/G43.27; Andy: "an app must have an api.js"): since goal/G49.15 its script.js and client/script.js, the
      // folder's branch mark in the dataset (goal/G49.2, Q1: "sure, retrofit that"); the old api mark is gone (goal/G49.38). Named
      // branch since goal/G49.45 (box v11, point 4: "Where it names a branch instead, it becomes 'branch'").
      branch: ((tree().file(dir) || {}).branch) === true };
  }
  // THE APP FOLDERS FROM THE ONE FS DATASET, NEVER FROM THE DISC (goal/G49.2; goal/G49.19): every folder the dataset flags app,
  // wherever it stands. One directly in spirit/app/ may not take a verb's name (goal/G43.6).
  function dirs() {
    const files = tree().files();
    return Object.keys(files).filter(function (p) {
      if (files[p].kind !== 'folder' || files[p].app !== true) return false;
      return !(p.indexOf('spirit/app/') === 0 && p.split('/').length === 3 && VERBS[baseOf(p)]);
    }).sort();
  }
  // The folder of an app by its key: the one app folder whose path in dots is the key; '' for none.
  function dirOf(key) { const k = String(key || ''); return dirs().filter(function (d) { return idOf(d) === k; })[0] || ''; }

  function search(body) {
    const q = String((body && body.q) || '').trim();
    const bucket = createProbabilityBucket(Infinity);
    dirs().forEach(function (dir) {
      const row = rowOf(dir);
      if (!row) return;
      const p = q ? probabilityStringObjectMatch(q, row) : 0;
      if (q && !(p > 0)) return;
      bucket.seatFor(p, { key: row.key, label: JSON.stringify(row) });
    });
    const r = bucket.serialize(null, ROOM);
    return { ok: true, status: 200, items: r.items, more: !!r.more };
  }

  function table() {
    const all = {};
    dirs().forEach(function (dir) { const row = rowOf(dir); if (row) all[row.key] = row; });
    return all;
  }
  let publish = function () {};
  function write(body, change) {
    const key = String((body && body.key) || '');
    const dir = dirOf(key);
    if (!dir || !rowOf(dir)) return { ok: false, status: 404, code: 'not-found', error: 'no app ' + key };
    const state = Object.assign(stateOf(dir), change);
    // A VALID LABEL AND ICON ARE ALWAYS IN STATE, AND EVERYONE READS THAT (goal/G49.37; Andy: "ISN't IT FUCKING MORE SIMPLE IF A VALID
    // LABEL IS ALWAYS STORED IN STATE AND EVERYBODY FUCKING READS THAT??????????"; "no empty label is persisted, anywhere."): an empty
    // one asked means the app's own, and the app's own is what node.json then holds.
    const own = spirit.requireScript('spirit/fs/coreFiles/script.js').appFacts(path.resolve(o.rootDir, '..', '..'), dir) || {};
    if (state.label === '') state.label = String(own.label || baseOf(dir));
    if (state.icon === '') state.icon = String(own.icon || '');
    if (state.icon === '') delete state.icon;
    fs.mkdirSync(path.dirname(stateFile(dir)), { recursive: true });
    fs.writeFileSync(stateFile(dir), JSON.stringify(state, null, 2) + '\n');
    publish();
    // active starts and stops its server (goal/G43.12).
    if (o.jobs && typeof o.jobs.followApp === 'function') o.jobs.followApp(o.rootDir, dir);
    return { ok: true, status: 200 };
  }
  // Andy: "on first activate, spirit/state/<name>/node.json should be initialized with the values from spirit/app/<name>/<name>.json",
  // so a first activate writes active, label and icon, from its manifest.json since goal/G49.29 (the shell field went with goal/G43.18,
  // Q10). What the node already
  // chose stays.
  function active(body) {
    const on = !!(body && body.active === true);
    const key = String((body && body.key) || '');
    // Its development team made it intrinsic, so no press switches it, and nothing is written for it (goal/G43.14). Refused by
    // name (goal/G43.15; Andy: "And what's even worse, the server allows it!!!!").
    const dir = dirOf(key);
    // ONLY A SHELL-ONLY ONE (goal/G49.36): an intrinsic app with a server is switched as any app is.
    const facts = dir ? spirit.requireScript('spirit/fs/coreFiles/script.js').appFacts(path.resolve(o.rootDir, '..', '..'), dir) : null;
    if (facts && facts.intrinsic === true && facts.server !== true) {
      return { ok: false, status: 409, code: 'app-intrinsic', error: 'app ' + key + ' is intrinsic: it is always active' };
    }
    const row = on && dir ? rowOf(dir) : null;
    return write(body, row ? { active: true, label: row.label, icon: row.icon } : { active: on });
  }
  function label(body) { return write(body, { label: String((body && body.label) || '') }); }
  function icon(body) { return write(body, { icon: String((body && body.icon) || '') }); }
  if (o.jobs) {
    // THE APP LIST IS NEWS OF spirit.app (goal/G43.20, Q2): each event { apps }, nothing else in it.
    publish = function () { o.jobs.ownNews('spirit.app', 'apps', { apps: table() }); };
    publish();
    o.jobs.events.on('job-updated', function (j) {
      const command = j && j.id === 'spirit.fs' && j.data ? j.data.command : null;
      if (!command || !command.path) return;
      const p = String(command.path).replace(/\\/g, '/');
      // A PART THAT GOES IS NEWS TOO (goal/G49.38, wsl's red): a face's or server's script.js deleted, or its folder, leaves no row
      // to say it was an app's, and what kind of app its folder is (spirit.isAppPath) may have turned with it.
      if (!isManifest(p) && !isAppPart(p) && !(tree().file(p) || {}).app) return;
      try { publish(); } catch (e) { /* the next change publishes again */ }
    });
  }

  return { search: search, active: active, label: label, icon: icon };
}

module.exports = { createApp: createApp };
