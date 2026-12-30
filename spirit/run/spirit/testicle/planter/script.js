'use strict';
const fs = require('fs');
const path = require('path');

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
  const keepFile = function (abs) {
    if (kept.some(function (k) { return k.abs === abs; })) return;
    kept.push({ abs: abs, had: fs.existsSync(abs) && !fs.statSync(abs).isDirectory() ? fs.readFileSync(abs) : null });
  };
  const plant = function (rel, text) {
    const abs = at(rel);
    keepFile(abs);
    const missing = [];
    for (let d = path.dirname(abs); d !== root && !fs.existsSync(d); d = path.dirname(d)) missing.push(d);
    missing.reverse().forEach(function (d) { fs.mkdirSync(d); made.push(d); });
    fs.writeFileSync(abs, text);
    return abs;
  };
  const keep = function (rel) { keepFile(at(rel)); };
  const remove = function (rel) {
    const abs = at(rel);
    let folder = false;
    try { folder = fs.statSync(abs).isDirectory(); } catch (e) { folder = false; }
    if (!folder) { keepFile(abs); fs.rmSync(abs, { force: true }); return; }
    fs.readdirSync(abs, { recursive: true, withFileTypes: true }).forEach(function (e) { if (e.isFile()) keepFile(path.join(e.parentPath, e.name)); });
    fs.rmSync(abs, { recursive: true, force: true });
  };
  const restore = function () {
    if (restored) return;
    restored = true;
    kept.slice().reverse().forEach(function (k) {
      try { if (k.had === null) fs.rmSync(k.abs, { force: true }); else { fs.mkdirSync(path.dirname(k.abs), { recursive: true }); fs.writeFileSync(k.abs, k.had); } } catch (e) {  }
    });
    made.slice().reverse().forEach(function (d) { try { if (!fs.readdirSync(d).length) fs.rmdirSync(d); } catch (e) {  } });
  };
  if (test && typeof test.after === 'function') test.after(restore);
  process.on('exit', restore);
  return { plant: plant, keep: keep, remove: remove, restore: restore };
}

module.exports = { planter: planter };
