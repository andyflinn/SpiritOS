'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const SPIRIT = spirit;
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/coreFiles/' + name + tempAsked); }
test.after(function () { try { require('fs').rmSync(tempFolder.path('spirit/test/coreFiles'), { recursive: true, force: true }); } catch (e) {  } });
const core = SPIRIT.requireScript('spirit/fs/coreFiles/script.js');

test.run("spirit/run/spirit/shell/face.html is core, as part of the face's boot", 0.2, function () { return (core.isCore('spirit/run/spirit/shell/face.html') === true) ? true : false; }, test.limit.quick);
test.run("spirit/run/spirit/shell/boot/script.js is core, as part of the face's boot", 0.2, function () { return (core.isCore('spirit/run/spirit/shell/boot/script.js') === true) ? true : false; }, test.limit.quick);
test.run("spirit/run/spirit/shell/seal/script.js is core, as part of the face's boot", 0.2, function () { return (core.isCore('spirit/run/spirit/shell/seal/script.js') === true) ? true : false; }, test.limit.quick);
test.run("spirit/run/spirit/shell/face.css is core, as part of the face's boot", 0.2, function () { return (core.isCore('spirit/run/spirit/shell/face.css') === true) ? true : false; }, test.limit.quick);
test.run("spirit/run/spirit/shell/favicon.svg is core, as part of the face's boot", 0.2, function () { return (core.isCore('spirit/run/spirit/shell/favicon.svg') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/join/element/script.js is core, because join is an intrinsic app in spirit/app/join/ and is core whole', 0.2, function () { return (core.isCore('spirit/run/spirit/app/join/element/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/desk/element/desk/desk.json is not core, because a manifest is never core', 0.2, function () { return (core.isCore('spirit/run/spirit/app/desk/element/desk/desk.json') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/relay/processor/script.js is core, as a file of the core folders', 0.2, function () { return (core.isCore('spirit/run/spirit/relay/processor/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/server/relay/test/script.js is core, as a test tool in spirit/test/, one of the core folders', 0.2, function () { return (core.isCore('spirit/run/spirit/server/relay/test/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/element/search/contact/script.js is core, as a file of the core folders', 0.2, function () { return (core.isCore('spirit/run/spirit/element/search/contact/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/testicle/testReport/script.js is core, as a test tool in spirit/test/, one of the core folders', 0.2, function () { return (core.isCore('spirit/run/spirit/testicle/testReport/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/element/codeMirror/lib/codemirror.js is core, because it is loaded on every boot', 0.2, function () { return (core.isCore('spirit/run/spirit/element/codeMirror/lib/codemirror.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/element/codeMirror/lib/codemirror.css is core, because it is loaded on every boot', 0.2, function () { return (core.isCore('spirit/run/spirit/element/codeMirror/lib/codemirror.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/element/progressBar/script.js is core, because it is loaded on every boot', 0.2, function () { return (core.isCore('spirit/run/spirit/element/progressBar/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/script.js is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/elements.css is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/elements.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/tokens.css is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/tokens.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/shell.css is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/shell.css') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/ghost.svg is core, as part of the frame in spirit/', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/ghost.svg') === true) ? true : false; }, test.limit.quick);
test.run("spirit/run/spirit/app/grants/element/script.js is core, as an intrinsic app's code", 0.2, function () { return (core.isCore('spirit/run/spirit/app/grants/element/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/desk/element/desk/script.js is not core, because its app is not intrinsic', 0.2, function () { return (core.isCore('spirit/run/spirit/app/desk/element/desk/script.js') === false) ? true : false; }, test.limit.quick);
test.run('coreFiles.js holds no coded intrinsic list any more', 0.2, function () { return (!('INTRINSIC' in core) && !('intrinsic' in core)) ? true : false; }, test.limit.quick);

test.run('spirit/run/spirit/shell/boot/test/script.js is core, as a companion of the boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/boot/test/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/boot/test/script.md is core, as a companion of the boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/boot/test/script.md') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/seal/test/script.js is core, as a companion of the boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/seal/test/script.js') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/shell/seal/test/script.md is core, as a companion of the boot', 0.2, function () { return (core.isCore('spirit/run/spirit/shell/seal/test/script.md') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/grants/element/test/script.md is core, as a companion of an intrinsic app', 0.2, function () { return (core.isCore('spirit/run/spirit/app/grants/element/test/script.md') === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/desk/element/desk/test/script.js is not core, because it is a test named after no core file', 0.2, function () { return (core.isCore('spirit/run/spirit/app/desk/element/desk/test/script.js') === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/desk/element/desk/test/script.md is not core, because it is a test named after no core file', 0.2, function () { return (core.isCore('spirit/run/spirit/app/desk/element/desk/test/script.md') === false) ? true : false; }, test.limit.quick);


const W = {};
const fsx = require('fs');
const at = function (name, f) { return 'spirit/run/spirit/app/' + name + '/' + f; };
const is = function (p) { return core.isCore(p, W.root); };
test.run("a tree of this test's own is planted, with apps saying intrinsic true and false, and a folder of the old format", 0.2, function () {
  W.root = ownTemp('spirit-core-');
  const plant = function (name, intrinsic) {
    const dir = path.join(W.root, 'spirit', 'run', 'spirit', 'app', name);
    fsx.mkdirSync(path.join(dir, 'element', 'test'), { recursive: true });
    fsx.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: name, intrinsic: intrinsic }));
    ['element/script.js', 'style.css', 'page.html', 'data.json', 'element/test/script.js'].forEach(function (f) { fsx.writeFileSync(path.join(dir, f), ''); });
  };
  plant('always', true);
  plant('free', false);
  const old = path.join(W.root, 'spirit', 'run', 'spirit', 'app', 'zzold');
  fsx.mkdirSync(old, { recursive: true });
  fsx.writeFileSync(path.join(old, 'zzold.json'), JSON.stringify({ identity: { icon: 'O', label: 'Zz Old', intrinsic: false }, shell: { mount: true }, node: { mount: true } }));
  ['zzold.js', 'api.js', 'data.js', 'element.js'].forEach(function (f) { fsx.writeFileSync(path.join(old, f), ''); });
  fsx.mkdirSync(path.join(W.root, 'spirit', 'run', 'spirit', 'app', 'bare', 'test'), { recursive: true });
  ['bare.js', 'test/bare.js'].forEach(function (f) { fsx.writeFileSync(path.join(W.root, 'spirit', 'run', 'spirit', 'app', 'bare', f), ''); });
  return true;
}, test.limit.quick);
test.after(function () { try { if (W.root) fsx.rmSync(W.root, { recursive: true, force: true }); } catch (e) {  } });
test.run('spirit/run/spirit/app/always/element/script.js is core while its app says intrinsic true', 0.2, function () { return (is(at('always', 'element/script.js')) === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/always/style.css is core while its app says intrinsic true', 0.2, function () { return (is(at('always', 'style.css')) === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/always/page.html is core while its app says intrinsic true', 0.2, function () { return (is(at('always', 'page.html')) === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/element/script.js is not core while its app says intrinsic false', 0.2, function () { return (is(at('free', 'element/script.js')) === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/style.css is not core while its app says intrinsic false', 0.2, function () { return (is(at('free', 'style.css')) === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/page.html is not core while its app says intrinsic false', 0.2, function () { return (is(at('free', 'page.html')) === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/data.json is not core while its app says intrinsic false', 0.2, function () { return (is(at('free', 'data.json')) === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/free/element/test/script.js is not core while its app says intrinsic false', 0.2, function () { return (is(at('free', 'element/test/script.js')) === false) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/bare/bare.js is core, in a folder that is no app', 0.2, function () { return (is(at('bare', 'bare.js')) === true) ? true : false; }, test.limit.quick);
test.run('spirit/run/spirit/app/bare/test/bare.js is core, in a folder that is no app', 0.2, function () { return (is(at('bare', 'test/bare.js')) === true) ? true : false; }, test.limit.quick);
test.run('the manifest is read as it is on disc, so once it is turned to intrinsic true the code is core', 0.2, function () {
  fsx.writeFileSync(path.join(W.root, 'spirit', 'run', 'spirit', 'app', 'free', 'manifest.json'), JSON.stringify({ icon: 'Z', label: 'free', intrinsic: true }));
  return is(at('free', 'element/script.js')) === true ? true : false;
}, test.limit.quick);
test.run('appFacts answers null for a folder of the old format: its <name>.json is read as no app', 0.2, function () {
  return core.appFacts(W.root, 'spirit/app/zzold') === null || false;
}, test.limit.quick);
test.run('appIntrinsic answers nothing for a folder of the old format', 0.2, function () {
  return core.appIntrinsic(W.root, 'spirit/app/zzold') === undefined || false;
}, test.limit.quick);
test.run('a folder of the old format is no app, so its <name>.js is core though its <name>.json says intrinsic false', 0.2, function () {
  return is(at('zzold', 'zzold.js')) === true || false;
}, test.limit.quick);

test.run('in this tree spirit/app/contact/ is core, its json saying intrinsic true', 0.2, function () { return (core.isCore('spirit/run/spirit/app/contact/manifest.json') === true && core.isCore('spirit/run/spirit/app/contact/element/script.js') === true) ? true : false; }, test.limit.quick);

test.run('spirit/app/info/manifest.json says intrinsic true', 0.2, function () { return (core.appIntrinsic(path.resolve(RUN, '..', '..'), 'spirit/app/info') === true) ? true : false; }, test.limit.quick);
test.run('spirit/app/grants/manifest.json says intrinsic true', 0.2, function () { return (core.appIntrinsic(path.resolve(RUN, '..', '..'), 'spirit/app/grants') === true) ? true : false; }, test.limit.quick);

const REPO = path.join(RUN, '..', '..');
const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;
const D = {};
const depIsCore = function (rel) { return core.isCore('spirit/run/' + rel, REPO); };
const exists = function (rel) { return fsx.existsSync(path.join(RUN, rel)) && fsx.statSync(path.join(RUN, rel)).isFile(); };
function stripped(text, html) {
  if (html) return text.replace(/<!--[\s\S]*?-->/g, '');
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"`])\/\/.*$/gm, '$1');
}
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

test.run('it reads more than fifty core files', 0.2, function () {
  D.tracked = jobRun.output({ command: 'git', args: ['ls-files', 'spirit/run'], cwd: REPO }).split('\n').filter(Boolean);
  D.coreFiles = D.tracked.map(function (f) { return f.replace(/^spirit\/run\//, ''); })
    .filter(function (f) { return !/(^|\/)test\//.test(f) && !isVendored(f) && /\.(js|html)$/.test(f) && exists(f) && depIsCore(f); });
  return D.coreFiles.length > 50 ? true : false;
}, test.limit.quick);
test.run('it asks more than fifty files loaded by core files', 0.2, function () {
  if (!D.coreFiles) return false;
  D.loose = [];
  let asked = 0;
  D.coreFiles.forEach(function (f) {
    loads(f).forEach(function (dep) {
      if (/(^|\/)test\//.test(dep)) return;
      if (!exists(dep)) return;
      asked += 1;
      if (!depIsCore(dep)) D.loose.push(true);
    });
  });
  return asked > 50 ? true : false;
}, test.limit.quick);
test.run('every file a core file names in a require is core', 0.8, function () {
  if (!D.loose) return false;
  return !D.loose.length ? true : false;
}, test.limit.quick);

const G = {};
test.run('coreFiles.js answers appIntrinsic', 0.2, function () {
  try { G.core = SPIRIT.requireScript('spirit/fs/coreFiles/script.js'); } catch (e) { G.core = null; }
  return (!!G.core && typeof G.core.appIntrinsic === 'function') ? true : false;
}, test.limit.quick);
test.run('no coded INTRINSIC list names shell/info or shell/grants, because there is none', 0.2, function () {
  if (!G.core) return false;
  return !('INTRINSIC' in G.core) ? true : false;
}, test.limit.quick);
test.run('coreFiles.appIntrinsic reads info intrinsic from its own manifest.json', 0.2, function () {
  if (!G.core || typeof G.core.appIntrinsic !== 'function') return false;
  return G.core.appIntrinsic(REPO, 'spirit/app/info') === true ? true : false;
}, test.limit.quick);
test.run('coreFiles.appIntrinsic reads grants intrinsic from its own manifest.json', 0.2, function () {
  if (!G.core || typeof G.core.appIntrinsic !== 'function') return false;
  return G.core.appIntrinsic(REPO, 'spirit/app/grants') === true ? true : false;
}, test.limit.quick);
function newAppRoot(intrinsic) {
  const root = ownTemp('newapp-');
  const dir = require('path').join(root, 'spirit', 'run', 'spirit', 'app', 'zznew');
  require('fs').mkdirSync(dir, { recursive: true });
  require('fs').writeFileSync(require('path').join(dir, 'manifest.json'), JSON.stringify({ icon: 'Z', label: 'Zz New', intrinsic: intrinsic }));
  return root;
}
test.run("coreFiles.appIntrinsic reads a new app's intrinsic true from its manifest.json", 0.2, function () {
  if (!G.core || typeof G.core.appIntrinsic !== 'function') return false;
  return G.core.appIntrinsic(newAppRoot(true), 'spirit/app/zznew') === true ? true : false;
}, test.limit.quick);
test.run("coreFiles.appIntrinsic reads a new app's intrinsic false from its manifest.json", 0.2, function () {
  if (!G.core || typeof G.core.appIntrinsic !== 'function') return false;
  return G.core.appIntrinsic(newAppRoot(false), 'spirit/app/zznew') === false ? true : false;
}, test.limit.quick);
function servedAppRoot() {
  const root = newAppRoot(true);
  const dir = path.join(root, 'spirit', 'run', 'spirit', 'app', 'zznew', 'server');
  require('fs').mkdirSync(dir, { recursive: true });
  require('fs').writeFileSync(path.join(dir, 'script.js'), '');
  return root;
}
test.run('an intrinsic app with no server is always active', 0.2, function () {
  return (core.appFacts(newAppRoot(true), 'spirit/app/zznew') || {}).alwaysActive === true;
}, test.limit.quick);
test.run('an intrinsic app with a server is not always active', 0.2, function () {
  return (core.appFacts(servedAppRoot(), 'spirit/app/zznew') || {}).alwaysActive === false;
}, test.limit.quick);
test.run('an app that is not intrinsic is not always active', 0.2, function () {
  return (core.appFacts(newAppRoot(false), 'spirit/app/zznew') || {}).alwaysActive === false;
}, test.limit.quick);
const KEPT = { root: '', manifest: '' };
function keptRoot(intrinsic) {
  if (!KEPT.root) {
    KEPT.root = ownTemp('kept');
    KEPT.manifest = path.join(KEPT.root, 'spirit', 'run', 'spirit', 'app', 'zzkept', 'manifest.json');
    require('fs').mkdirSync(path.dirname(KEPT.manifest), { recursive: true });
  }
  require('fs').writeFileSync(KEPT.manifest, JSON.stringify({ label: 'zz', icon: 'zz', intrinsic: intrinsic }));
  return KEPT.root;
}
test.run('in a tree its file server keeps, an app\'s manifest is read once: asked about 200 files of that app, coreFiles reads it one time', 0.8, function () {
  const fs = require('fs');
  const root = keptRoot(true);
  core.keep(root);
  const own = fs.readFileSync;
  let reads = 0;
  fs.readFileSync = function (p) { if (path.resolve(String(p)) === path.resolve(KEPT.manifest)) reads += 1; return own.apply(this, arguments); };
  let all = true;
  try { for (let i = 0; i < 200; i++) { if (core.isCore('spirit/run/spirit/app/zzkept/f' + i + '.js', root) !== true) all = false; } }
  finally { fs.readFileSync = own; }
  return (all && reads === 1) || false;
}, test.limit.quick);
test.run('once the file server says the tree changed (forget), a changed manifest is read again and its new intrinsic answers', 0.8, function () {
  const root = keptRoot(true);
  core.keep(root);
  const before = core.appIntrinsic(root, 'spirit/app/zzkept');
  keptRoot(false);
  const kept = core.appIntrinsic(root, 'spirit/app/zzkept');
  core.forget(root);
  return (before === true && kept === true && core.appIntrinsic(root, 'spirit/app/zzkept') === false) || false;
}, test.limit.quick);
test.run('a tree no file server keeps is read every time: a changed manifest answers at once, and coreFiles watches nothing', 0.8, function () {
  const fs = require('fs');
  const root = ownTemp('unkept');
  const at = path.join(root, 'spirit', 'run', 'spirit', 'app', 'zzloose', 'manifest.json');
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, JSON.stringify({ label: 'zz', icon: 'zz', intrinsic: true }));
  const first = core.appIntrinsic(root, 'spirit/app/zzloose');
  fs.writeFileSync(at, JSON.stringify({ label: 'zz', icon: 'zz', intrinsic: false }));
  const src = fs.readFileSync(path.join(RUN, 'spirit', 'fs', 'coreFiles', 'script.js'), 'utf8');
  return (first === true && core.appIntrinsic(root, 'spirit/app/zzloose') === false && !/\.watch\(/.test(src)) || false;
}, test.limit.quick);
test.run('the facts handed out are a copy: changing one changes no later answer', 0.4, function () {
  const root = keptRoot(true);
  core.keep(root);
  const a = core.appFacts(root, 'spirit/app/zzkept');
  if (!a) return false;
  a.intrinsic = 'changed';
  const b = core.appFacts(root, 'spirit/app/zzkept');
  return (!!b && b.intrinsic !== 'changed') || false;
}, test.limit.quick);
