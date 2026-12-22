'use strict';


const path = require('path');
const fsys = require('fs');

const DEFAULT_ROOT = path.resolve(spirit.runRoot, '..', '..');
function appIntrinsic(root, dir) {
  const facts = appFacts(root, dir);
  return facts ? facts.intrinsic : undefined;
}
const factsKept = new Map();
const watching = new Map();
const SHAPES = /(^|[\\/])(manifest\.json|(element|server|cgi)[\\/]script\.js)$/;
function shapeChanged(type, name) {
  if (!name) return true;
  const n = String(name);
  if (/(^|[\\/])state([\\/]|$)/.test(n)) return false;
  return SHAPES.test(n) || (type === 'rename' && !/\.[^\\/]+$/.test(n));
}
function watched(root) {
  if (watching.has(root)) return watching.get(root);
  let on = false;
  try {
    const w = fsys.watch(path.join(root, 'spirit', 'run', 'spirit'), { recursive: true, persistent: false }, function (type, name) {
      if (shapeChanged(type, name)) Array.from(factsKept.keys()).forEach(function (k) { if (k.indexOf(root + '|') === 0) factsKept.delete(k); });
    });
    w.on('error', function () { watching.set(root, false); Array.from(factsKept.keys()).forEach(function (k) { if (k.indexOf(root + '|') === 0) factsKept.delete(k); }); try { w.close(); } catch (e) { } });
    on = true;
  } catch (e) { on = false; }
  watching.set(root, on);
  return on;
}
function forget(root, dir) { factsKept.delete(root + '|' + String(dir || '')); }
function appFacts(root, dir) {
  const key = root + '|' + String(dir || '');
  if (!factsKept.has(key)) {
    const on = watched(root);
    const read = readFacts(root, dir);
    if (!on) return read;
    factsKept.set(key, read);
  }
  const facts = factsKept.get(key);
  return facts ? Object.assign({}, facts) : null;
}
function readFacts(root, dir) {
  const d = String(dir || '');
  const at = path.join(root, 'spirit', 'run', ...d.split('/'));
  let m = null;
  try { m = JSON.parse(fsys.readFileSync(path.join(at, 'manifest.json'), 'utf8')); } catch (e) { return null; }
  if (!m || typeof m !== 'object') return null;
  const there = function (rel) { return fsys.existsSync(path.join(at, ...rel.split('/'))); };
  const server = there('server/script.js');
  return { label: m.label, icon: m.icon, intrinsic: m.intrinsic, alwaysActive: m.intrinsic === true && !server, face: there('element/script.js'), server: server, cgi: there('cgi/script.js'), remote: m.remote !== false, runArguments: m.runArguments === true };
}
const FRAME = ['spirit/run/spirit/script.js', 'spirit/run/spirit/shell/elements.css', 'spirit/run/spirit/shell/tokens.css',
  'spirit/run/spirit/shell/shell.css', 'spirit/run/spirit/shell/ghost.svg'];

const BOOT = ['spirit/run/spirit/shell/face.html', 'spirit/run/spirit/shell/boot/script.js', 'spirit/run/spirit/shell/seal/script.js', 'spirit/run/spirit/shell/face.css', 'spirit/run/spirit/shell/favicon.svg'];
const FRAME_LOWER = FRAME.map(function (p) { return p.toLowerCase(); });
const BOOT_LOWER = BOOT.map(function (p) { return p.toLowerCase(); });

function isCore(repoPath, repoRoot) {
  const p = String(repoPath || '').replace(/\\/g, '/').replace(/^\.\//, '').toLowerCase();
  if (BOOT_LOWER.indexOf(p) !== -1) return true;
  const companion = /^(.*)\/test\/([^/]+)\.(js|md)$/.exec(p);
  if (companion && ['.js', '.css', '.html'].some(function (ext) { return isCore(companion[1] + '/' + companion[2] + ext, repoRoot); })) return true;
  const own = /^spirit\/run\/(spirit\/app\/([^/]+))\/(.+)$/.exec(String(repoPath || '').replace(/\\/g, '/').replace(/^\.\//, ''));
  if (own) return own[3] === 'manifest.json' || appIntrinsic(repoRoot || DEFAULT_ROOT, own[1]) !== false;
  if (p.indexOf('spirit/run/spirit/') === 0) return true;
  return FRAME_LOWER.indexOf(p) !== -1;
}

module.exports = { isCore: isCore, appIntrinsic: appIntrinsic, appFacts: appFacts, forget: forget };
