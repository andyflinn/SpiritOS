'use strict';
const fs = require('fs');
const path = require('path');

const real = {
  writeFileSync: fs.writeFileSync, appendFileSync: fs.appendFileSync, copyFileSync: fs.copyFileSync, mkdirSync: fs.mkdirSync,
  rmSync: fs.rmSync, unlinkSync: fs.unlinkSync, rmdirSync: fs.rmdirSync, readFileSync: fs.readFileSync, existsSync: fs.existsSync,
  readdirSync: fs.readdirSync, statSync: fs.statSync, symlinkSync: fs.symlinkSync, linkSync: fs.linkSync,
};

function planter(run, test) {
  const root = path.resolve(String(run || ''));
  const kept = [];
  const made = [];
  let restored = false;
  const at = function (rel) {
    const abs = path.resolve(root, String(rel || ''));
    if (abs !== root && abs.indexOf(root + path.sep) !== 0) throw new Error('planter: ' + rel + ' lies outside ' + root);
    return abs;
  };
  const keep = function (abs) {
    if (kept.some(function (k) { return k.abs === abs; })) return;
    kept.push({ abs: abs, had: real.existsSync(abs) && !real.statSync(abs).isDirectory() ? real.readFileSync(abs) : null });
  };
  const dirs = function (dir) {
    const missing = [];
    for (let d = dir; d !== root && d.indexOf(root) === 0 && !real.existsSync(d); d = path.dirname(d)) missing.push(d);
    missing.reverse().forEach(function (d) { real.mkdirSync.call(fs, d); made.push(d); });
  };
  const plant = function (rel, text) {
    const abs = at(rel);
    keep(abs);
    dirs(path.dirname(abs));
    real.writeFileSync.call(fs, abs, text);
    return abs;
  };
  const add = function (rel, text) {
    const abs = at(rel);
    const old = real.existsSync(abs) ? real.readFileSync(abs) : Buffer.alloc(0);
    return plant(rel, Buffer.concat([old, Buffer.isBuffer(text) ? text : Buffer.from(String(text))]));
  };
  const folder = function (rel) { dirs(at(rel)); };
  const keepAsIs = function (rel) { keep(at(rel)); };
  const link = function (target, rel, type) {
    const abs = at(rel);
    keep(abs);
    dirs(path.dirname(abs));
    real.symlinkSync.call(fs, target, abs, type);
    return abs;
  };
  const hardLink = function (fromRel, rel) {
    const abs = at(rel);
    keep(abs);
    dirs(path.dirname(abs));
    real.linkSync.call(fs, at(fromRel), abs);
    return abs;
  };
  const filesUnder = function (dir) {
    let out = [];
    (real.readdirSync(dir, { withFileTypes: true }) || []).forEach(function (e) { const p = path.join(dir, e.name); if (e.isDirectory()) out = out.concat(filesUnder(p)); else if (e.isFile()) out.push(p); });
    return out;
  };
  const remove = function (rel) {
    const abs = at(rel);
    let folder = false;
    try { folder = real.statSync(abs).isDirectory(); } catch (e) { folder = false; }
    if (!folder) { keep(abs); try { real.rmSync.call(fs, abs, { force: true }); } catch (e) {  } return; }
    filesUnder(abs).forEach(keep);
    try { real.rmSync.call(fs, abs, { recursive: true, force: true }); } catch (e) {  }
  };
  const restore = function () {
    if (restored) return;
    restored = true;
    kept.slice().reverse().forEach(function (k) {
      try { if (k.had === null) real.rmSync.call(fs, k.abs, { force: true }); else { real.mkdirSync.call(fs, path.dirname(k.abs), { recursive: true }); real.writeFileSync.call(fs, k.abs, k.had); } } catch (e) {  }
    });
    made.slice().reverse().forEach(function (d) { try { if (!real.readdirSync(d).length) real.rmdirSync.call(fs, d); } catch (e) {  } });
  };
  if (test && typeof test.after === 'function') test.after(restore);
  process.on('exit', restore);
  return { plant: plant, add: add, keep: keepAsIs, folder: folder, link: link, hardLink: hardLink, remove: remove, restore: restore, root: root, inside: function (f) { const abs = path.resolve(String(f)); return abs === root || abs.indexOf(root + path.sep) === 0 ? path.relative(root, abs) : null; } };
}

const ROUTED = ['writeFileSync', 'appendFileSync', 'copyFileSync', 'mkdirSync', 'unlinkSync', 'rmSync', 'symlinkSync', 'linkSync'];
function route(p, leave) {
  const left = (leave || []).map(function (l) { return String(l).split('/').join(path.sep); });
  const rel = function (f) {
    const r = typeof f === 'string' ? p.inside(f) : null;
    if (r === null) return null;
    return left.some(function (l) { return r === l || r.indexOf(l + path.sep) === 0; }) ? null : r;
  };
  fs.writeFileSync = function (f, data) { const r = rel(f); if (r === null) return real.writeFileSync.apply(fs, arguments); p.plant(r, data); };
  fs.appendFileSync = function (f, data) { const r = rel(f); if (r === null) return real.appendFileSync.apply(fs, arguments); p.add(r, data); };
  fs.copyFileSync = function (from, to) { const r = rel(to); if (r === null) return real.copyFileSync.apply(fs, arguments); p.plant(r, real.readFileSync(from)); };
  fs.mkdirSync = function (d) { const r = rel(d); if (r === null) return real.mkdirSync.apply(fs, arguments); p.folder(r); };
  fs.unlinkSync = function (f) { const r = rel(f); if (r === null) return real.unlinkSync.apply(fs, arguments); p.remove(r); };
  fs.rmSync = function (f) { const r = rel(f); if (r === null || !real.existsSync(f)) return real.rmSync.apply(fs, arguments); p.remove(r); };
  fs.symlinkSync = function (target, f, type) { const r = rel(f); if (r === null) return real.symlinkSync.apply(fs, arguments); p.link(target, r, type); };
  fs.linkSync = function (from, f) { const r = rel(f); const q = rel(from); if (r === null || q === null) return real.linkSync.apply(fs, arguments); p.hardLink(q, r); };
}
function unroute() { ROUTED.forEach(function (k) { fs[k] = real[k]; }); }
function during(run, test, o) {
  const p = planter(run);
  route(p, o && o.leave);
  const end = function () { unroute(); p.restore(); };
  if (test && typeof test.after === 'function') test.after(end);
  process.on('exit', end);
  return p;
}
function planted(fn, test) {
  return function (run) {
    const p = planter(run, test);
    const rel = function (f) { return typeof f === 'string' ? p.inside(f) : null; };
    fs.writeFileSync = function (f, data) { const r = rel(f); if (r === null) return real.writeFileSync.apply(fs, arguments); p.plant(r, data); };
    fs.appendFileSync = function (f, data) { const r = rel(f); if (r === null) return real.appendFileSync.apply(fs, arguments); p.add(r, data); };
    fs.copyFileSync = function (from, to) { const r = rel(to); if (r === null) return real.copyFileSync.apply(fs, arguments); p.plant(r, real.readFileSync(from)); };
    fs.mkdirSync = function (d) { const r = rel(d); if (r === null) return real.mkdirSync.apply(fs, arguments); p.folder(r); };
    fs.unlinkSync = function (f) { const r = rel(f); if (r === null) return real.unlinkSync.apply(fs, arguments); p.remove(r); };
    fs.rmSync = function (f) { const r = rel(f); if (r === null || !real.existsSync(f) || real.statSync(f).isDirectory()) return real.rmSync.apply(fs, arguments); p.remove(r); };
    try { return fn(run); } finally { ['writeFileSync', 'appendFileSync', 'copyFileSync', 'mkdirSync', 'unlinkSync', 'rmSync'].forEach(function (k) { fs[k] = real[k]; }); }
  };
}

function loadedBy(roots) {
  const RUN = spirit.runRoot;
  const seen = new Set();
  const walk = function (rel) {
    if (seen.has(rel) || !real.existsSync(path.join(RUN, rel))) return;
    seen.add(rel);
    const code = String(real.readFileSync(path.join(RUN, rel), 'utf8'));
    if (/\.json$/.test(rel)) { (code.match(/spirit\/[\w\/.-]+\.js/g) || []).forEach(walk); return; }
    if (!/\.js$/.test(rel)) return;
    (code.match(/spirit\/type\/[\w\/.-]+\.js/g) || []).forEach(walk);
    const dir = path.posix.dirname(rel);
    const re = /require(?:Script)?\(\s*['"]([^'"]+)['"]\s*\)/g;
    let m;
    while ((m = re.exec(code))) {
      let p = m[1];
      if (/^\.\.?\//.test(p)) p = path.relative(RUN, path.resolve(path.join(RUN, dir), p)).split(path.sep).join('/');
      else if (p.indexOf('spirit/') !== 0) continue;
      if (!/\.(js|json)$/.test(p)) p += real.existsSync(path.join(RUN, p + '.js')) ? '.js' : '/script.js';
      walk(p);
    }
  };
  real.readdirSync(path.join(RUN, 'spirit'), { withFileTypes: true }).filter(function (d) { return d.isFile() && /\.json$/.test(d.name); }).forEach(function (d) { walk(path.relative(RUN, path.join(d.parentPath, d.name)).split(path.sep).join('/')); });
  (Array.isArray(roots) ? roots : [roots]).forEach(function (r) { walk(String(r)); });
  const isVendored = spirit.requireScript('spirit/path/script.js').isVendored;
  return Array.from(seen).filter(function (rel) { return !isVendored(path.join(RUN, rel)); }).sort();
}

module.exports = { planter: planter, planted: planted, during: during, loadedBy: loadedBy };
