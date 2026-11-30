'use strict';

// spirit/run/spirit/fs/coreFiles/test/script.js
// The tests of spirit/fs/coreFiles/script.js, which files are core, and of no other module (spec: ./script.md). It asks isCore
// and intrinsic of repo paths; it reads no file and needs no node. The one test file of coreFiles.js: the dependency
// part (what a core file loads is core) and the infoGrants part (Info and Grants intrinsic by their own json), once
// coreFiles-dependency.js and coreFiles-infoGrants.js, are sections of it, run after its own checks.

const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
// ITS TEMP FOLDERS FROM THE ONE HELPER (goal/G47.1, the box: "nothing else builds a temp path"): one of its own for each
// it asks, under its suite's path, the whole of it removed when the suite ends.
const tempFolder = require('../../../tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/coreFiles/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/test/coreFiles'), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const core = SPIRIT.requireScript('spirit/fs/coreFiles/script.js');

// What was core before goal/G41.29.
test.run('spirit/run/spirit/shell/face.html is core, as part of the face\'s boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/face.html') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/boot/script.js is core, as part of the face\'s boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/boot/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/seal/script.js is core, as part of the face\'s boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/seal/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/face.css is core, as part of the face\'s boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/face.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/favicon.svg is core, as part of the face\'s boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/favicon.svg') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/join/element.js is core, because join is an intrinsic app in spirit/app/join/ and is core whole', 0.2, function () { return (core.isCore('spirit/run/spirit/app/join/element.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/join/join.json is core, because join is an intrinsic app in spirit/app/join/ and is core whole', 0.2, function () { return (core.isCore('spirit/run/spirit/app/join/join.json') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/desk/element/desk/desk.json is not core, because a manifest is never core', 0.2, function () { return (core.isCore('spirit/run/spirit/app/desk/element/desk/desk.json') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/relay/processor/script.js is core, as a file of the core folders', 0.2, function () { return (core.isCore('spirit/run/spirit/relay/processor/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/server/relay/test/script.js is core, as a test tool in spirit/test/, one of the core folders', 0.2, function () { return (core.isCore('spirit/run/spirit/server/relay/test/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/element/search/contact/script.js is core, as a file of the core folders', 0.2, function () { return (core.isCore('spirit/run/spirit/element/search/contact/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/testicle/testReport/script.js is core, as a test tool in spirit/test/, one of the core folders', 0.2, function () { return (core.isCore('spirit/run/spirit/testicle/testReport/script.js') === true) ? true : false; }, test.limit.quick);
// goal/G41.30, the review's H5: what the page loads on every boot.
test.run('spirit/run/spirit/element/codeMirror/lib/codemirror.js is core, because it is loaded on every boot', 0.2, function () { return (core.isCore('spirit/run/spirit/element/codeMirror/lib/codemirror.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/element/codeMirror/lib/codemirror.css is core, because it is loaded on every boot', 0.2, function () { return (core.isCore('spirit/run/spirit/element/codeMirror/lib/codemirror.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/element/progressBar/script.js is core, because it is loaded on every boot', 0.2, function () { return (core.isCore('spirit/run/spirit/element/progressBar/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/script.js is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/elements.css is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/elements.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/tokens.css is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/tokens.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/shell.css is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/shell.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/ghost.svg is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/ghost.svg') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/grants/element/script.js is core, as an intrinsic app\'s code', 0.2, function () { return (core.isCore('spirit/run/spirit/app/grants/element/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/desk/element/desk/script.js is not core, because its app is not intrinsic', 0.2, function () { return (core.isCore('spirit/run/spirit/app/desk/element/desk/script.js') === false) ? true : false; }, test.limit.quick);
// goal/G43.30: THE CODED LIST WENT WITH shell/ (Andy: "can we delete run://shell/"): coreFiles answers no list and no intrinsic().
test.run('coreFiles.js holds no coded intrinsic list any more', 0.2, function () { return (!('INTRINSIC' in core) && !('intrinsic' in core)) ? true : false; }, test.limit.quick);

// goal/G41.29: a core file's companion test files are core.
test.run('spirit/run/spirit/shell/boot/test/script.js is core, as a companion of the boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/boot/test/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/boot/test/script.md is core, as a companion of the boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/boot/test/script.md') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/seal/test/script.js is core, as a companion of the boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/seal/test/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/seal/test/script.md is core, as a companion of the boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/seal/test/script.md') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/grants/element/test/script.md is core, as a companion of an intrinsic app', 0.2, function () { return (core.isCore('spirit/run/spirit/app/grants/element/test/script.md') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/desk/element/desk/test/script.js is not core, because it is a test named after no core file', 0.2, function () { return (core.isCore('spirit/run/spirit/app/desk/element/desk/test/script.js') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/desk/element/desk/test/script.md is not core, because it is a test named after no core file', 0.2, function () { return (core.isCore('spirit/run/spirit/app/desk/element/desk/test/script.md') === false) ? true : false; }, test.limit.quick);


// goal/G43.14: <name>.json says whether an app of spirit/app/ is intrinsic.
const W = {};
const fsx = require('fs');
const at = function (name, f) { return 'spirit/run/spirit/app/' + name + '/' + f; };
const is = function (p) { return core.isCore(p, W.root); };
test.run('a tree of this test\'s own is planted, with apps saying intrinsic true, intrinsic false and nothing', 0.2, function () {
  W.root = ownTemp('spirit-core-');
  const plant = function (name, identity) {
    const dir = path.join(W.root, 'spirit', 'run', 'spirit', 'app', name);
    fsx.mkdirSync(path.join(dir, 'test'), { recursive: true });
    fsx.writeFileSync(path.join(dir, name + '.json'), JSON.stringify({ identity: identity, shell: { mount: true }, node: { mount: false } }));
    [name + '.js', 'style.css', 'page.html', 'data.json', 'test/' + name + '.js'].forEach(function (f) { fsx.writeFileSync(path.join(dir, f), ''); });
  };
  plant('always', { label: 'Always', intrinsic: true });
  plant('free', { label: 'Free', intrinsic: false });
  // Q2, Andy: "anything in spirit/app/ is core unless spirit/app/<name>/<name>.json says it's not intrinsic."
  plant('plain', { label: 'Plain' });
  fsx.mkdirSync(path.join(W.root, 'spirit', 'run', 'spirit', 'app', 'bare', 'test'), { recursive: true });
  ['bare.js', 'test/bare.js'].forEach(function (f) { fsx.writeFileSync(path.join(W.root, 'spirit', 'run', 'spirit', 'app', 'bare', f), ''); });
  return true;
}, test.limit.quick);
test.after(function () { try { if (W.root) fsx.rmSync(W.root, { recursive: true, force: true }); } catch (e) { /* scratch */ } });
test.run('spirit/run/spirit/app/always/always.json is core, whatever it says', 0.2, function () { return (is('spirit/run/spirit/app/always/always.json') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/free.json is core, whatever it says', 0.2, function () { return (is('spirit/run/spirit/app/free/free.json') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/always/always.js is core while its app says intrinsic true', 0.2, function () { return (is('spirit/run/spirit/app/always/always.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/always/style.css is core while its app says intrinsic true', 0.2, function () { return (is('spirit/run/spirit/app/always/style.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/always/page.html is core while its app says intrinsic true', 0.2, function () { return (is('spirit/run/spirit/app/always/page.html') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/free.js is not core while its app says intrinsic false', 0.2, function () { return (is('spirit/run/spirit/app/free/free.js') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/style.css is not core while its app says intrinsic false', 0.2, function () { return (is('spirit/run/spirit/app/free/style.css') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/page.html is not core while its app says intrinsic false', 0.2, function () { return (is('spirit/run/spirit/app/free/page.html') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/data.json is not core while its app says intrinsic false', 0.2, function () { return (is('spirit/run/spirit/app/free/data.json') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/test/free.js is not core while its app says intrinsic false', 0.2, function () { return (is('spirit/run/spirit/app/free/test/free.js') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/plain/plain.js is core while its app\'s json says nothing of intrinsic', 0.2, function () { return (is('spirit/run/spirit/app/plain/plain.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/plain/style.css is core while its app\'s json says nothing of intrinsic', 0.2, function () { return (is('spirit/run/spirit/app/plain/style.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/plain/page.html is core while its app\'s json says nothing of intrinsic', 0.2, function () { return (is('spirit/run/spirit/app/plain/page.html') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/bare/bare.js is core, in a folder with no <name>.json as appSelector/ and test/ are', 0.2, function () { return (is('spirit/run/spirit/app/bare/bare.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/bare/test/bare.js is core, in a folder with no <name>.json as appSelector/ and test/ are', 0.2, function () { return (is('spirit/run/spirit/app/bare/test/bare.js') === true) ? true : false; }, test.limit.quick);
// The json, rewritten on disc, is what counts: no copy kept from before.
test.run('the json is read as it is on disc, so once it is turned to intrinsic true the code is core', 0.2, function () {
  fsx.writeFileSync(path.join(W.root, 'spirit', 'run', 'spirit', 'app', 'free', 'free.json'), JSON.stringify({ identity: { intrinsic: true } }));
  return is(at('free', 'free.js')) === true ? true : false;
}, test.limit.quick);

// goal/G43.14: Contacts moved to spirit/app/contact/ and says intrinsic in its own json.
test.run('in this tree spirit/app/contact/ is core, its json saying intrinsic true', 0.2, function () { return (core.isCore('spirit/run/spirit/app/contact/manifest.json') === true && core.isCore('spirit/run/spirit/app/contact/element/script.js') === true) ? true : false; }, test.limit.quick);

// goal/G43.24: Info and Grants moved to spirit/app/ and say it in their own json. appIntrinsic takes the app's folder
// (goal/G49.19).
test.run('spirit/app/info/manifest.json says intrinsic true', 0.2, function () { return (core.appIntrinsic(path.resolve(RUN, '..', '..'), 'spirit/app/info') === true) ? true : false; }, test.limit.quick);
test.run('spirit/app/grants/manifest.json says intrinsic true', 0.2, function () { return (core.appIntrinsic(path.resolve(RUN, '..', '..'), 'spirit/app/grants') === true) ? true : false; }, test.limit.quick);

// THE DEPENDENCY PART, once coreFiles-dependency.js.
// Once spirit/run/spirit/test/coreFiles-dependency.js.
// WHAT A CORE FILE LOADS IS CORE (goal/G41.30; Andy: "it looks like we better make sure that those files that core files
// depend on, are core-files, too."). A core file is grant-locked (spirit/fs/coreFiles/script.js); a file it loads that is not
// could be rewritten by any page, and the core file would run what was written. So every file a core file loads must be
// core too, or this test is red naming both. Read from the code itself, comments left out: a page's script and style
// tags, a script's require of a file beside it, and spirit.requireScript of a literal path. A test folder, a vendored folder
// (fileSystem.js's list) and a require by package name (node's own) are not files of the run, and are not asked.
const REPO = path.join(RUN, '..', '..');
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const D = {};
const depIsCore = function (rel) { return core.isCore('spirit/run/' + rel, REPO); };
const exists = function (rel) { return fsx.existsSync(path.join(RUN, rel)) && fsx.statSync(path.join(RUN, rel)).isFile(); };
function stripped(text, html) {
  if (html) return text.replace(/<!--[\s\S]*?-->/g, '');
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"`])\/\/.*$/gm, '$1');
}
// What one file loads, as run-relative paths.
function loads(rel) {
  const src = fsx.readFileSync(path.join(RUN, rel), 'utf8');
  const out = [];
  if (/\.html$/.test(rel)) {
    const t = stripped(src, true);
    let m; const re = /<(?:script|link)\b[^>]*\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
    while ((m = re.exec(t))) { const u = m[1]; if (/^(https?:)?\/\//.test(u) || /^data:/.test(u)) continue; out.push(u.charAt(0) === '/' ? u.slice(1).split(/[?#]/)[0] : path.posix.normalize(path.posix.join(path.posix.dirname(rel), u.split(/[?#]/)[0]))); }
    return out;
  }
  if (!/\.js$/.test(rel)) return out;
  const t = stripped(src, false);
  let m;
  const req = /\brequire\(\s*(['"])(\.{1,2}\/[^'"]+)\1\s*\)/g;
  while ((m = req.exec(t))) {
    let p = path.posix.normalize(path.posix.join(path.posix.dirname(rel), m[2]));
    if (!/\.(js|json)$/.test(p)) p = exists(p + '.js') ? p + '.js' : exists(p + '/index.js') ? p + '/index.js' : p + '.js';
    out.push(p);
  }
  const sreq = /spirit\.requireScript\(\s*(['"])([^'"]+\.(?:js|css|json))\1/g;
  while ((m = sreq.exec(t))) out.push(m[2].replace(/^\/+/, ''));
  return out;
}

// coreFiles-dependency: what a core file loads is core (goal/G41.30).
test.run('it reads more than fifty core files', 0.2, function () {
  D.tracked = require('child_process').execFileSync('git', ['ls-files', 'spirit/run'], { cwd: REPO, encoding: 'utf8' }).split('\n').filter(Boolean);
  D.coreFiles = D.tracked.map(function (f) { return f.replace(/^spirit\/run\//, ''); })
    .filter(function (f) { return !/(^|\/)test\//.test(f) && !VENDORED_FOLDERS.holds(f) && /\.(js|html)$/.test(f) && exists(f) && depIsCore(f); });
  return D.coreFiles.length > 50 ? true : false;
}, test.limit.quick);
test.run('it asks more than fifty files loaded by core files', 0.2, function () {
  if (!D.coreFiles) return false;
  D.loose = [];
  let asked = 0;
  D.coreFiles.forEach(function (f) {
    loads(f).forEach(function (dep) {
      if (/(^|\/)test\//.test(dep)) return;
      if (!exists(dep)) return; // a missing file is another test's to judge, not this rule's
      asked += 1;
      if (!depIsCore(dep)) D.loose.push(true);
    });
  });
  return asked > 50 ? true : false;
}, test.limit.quick);
// Each file that is not core, yet loaded by core files, is named in this test's detail.
test.run('every file a core file loads is core', 0.8, function () {
  if (!D.loose) return false;
  return !D.loose.length ? true : false;
}, test.limit.quick);

// THE INFOGRANTS PART, once coreFiles-infoGrants.js.
// Once spirit/run/spirit/test/coreFiles-infoGrants.js.
// INFO AND GRANTS ARE INTRINSIC BY THEIR OWN <name>.json, NOT BY coreFiles.js'S LIST (goal/G43.24, requirement 2; spec:
// ./script.md). Andy: "i just moved them, didn't fix the manifest.", "no i want those apps to basically be
// wrappers for spirit/element/ things....". coreFiles.js loaded as it is.
// The box, 2: "both are intrinsic by their own <name>.json, as spirit/app apps say it".
const G = {};
test.run('coreFiles.js answers appIntrinsic', 0.2, function () {
  try { G.core = SPIRIT.requireScript('spirit/fs/coreFiles/script.js'); } catch (e) { G.core = null; }
  return (!!G.core && typeof G.core.appIntrinsic === 'function') ? true : false;
}, test.limit.quick);
// No coded list names them: since goal/G43.30 there is none at all.
test.run('no coded INTRINSIC list names shell/info or shell/grants, because there is none', 0.2, function () {
  if (!G.core) return false;
  return !('INTRINSIC' in G.core) ? true : false;
}, test.limit.quick);
test.run('coreFiles.appIntrinsic reads info intrinsic from its own info.json', 0.2, function () {
  if (!G.core || typeof G.core.appIntrinsic !== 'function') return false;
  return G.core.appIntrinsic(REPO, 'spirit/app/info') === true ? true : false;
}, test.limit.quick);
test.run('coreFiles.appIntrinsic reads grants intrinsic from its own grants.json', 0.2, function () {
  if (!G.core || typeof G.core.appIntrinsic !== 'function') return false;
  return G.core.appIntrinsic(REPO, 'spirit/app/grants') === true ? true : false;
}, test.limit.quick);
// A NEW APP SAYS IT IN ITS manifest.json (goal/G49.29, box v15: "intrinsic: spirit.type.boolean", one of the three mandatory
// fields; the work: "the file system's intrinsic mark" reads a new app's manifest.json too). Two new apps in a root of its own.
function newAppRoot(intrinsic) {
  const root = ownTemp('newapp-');
  const dir = require('path').join(root, 'spirit', 'run', 'spirit', 'app', 'zznew');
  require('fs').mkdirSync(dir, { recursive: true });
  require('fs').writeFileSync(require('path').join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz New', intrinsic: intrinsic }));
  return root;
}
test.run('coreFiles.appIntrinsic reads a new app\'s intrinsic true from its manifest.json', 0.2, function () {
  if (!G.core || typeof G.core.appIntrinsic !== 'function') return false;
  return G.core.appIntrinsic(newAppRoot(true), 'spirit/app/zznew') === true ? true : false;
}, test.limit.quick);
test.run('coreFiles.appIntrinsic reads a new app\'s intrinsic false from its manifest.json', 0.2, function () {
  if (!G.core || typeof G.core.appIntrinsic !== 'function') return false;
  return G.core.appIntrinsic(newAppRoot(false), 'spirit/app/zznew') === false ? true : false;
}, test.limit.quick);
