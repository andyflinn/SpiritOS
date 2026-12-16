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
  const keep = function (abs) {
    if (kept.some(function (k) { return k.abs === abs; })) return;
    kept.push({ abs: abs, had: fs.existsSync(abs) ? fs.readFileSync(abs) : null });
  };
  const dirFor = function (abs) {
    const missing = [];
    for (let d = path.dirname(abs); d !== root && d.indexOf(root) === 0 && !fs.existsSync(d); d = path.dirname(d)) missing.push(d);
    missing.reverse().forEach(function (d) { fs.mkdirSync(d); made.push(d); });
  };
  const plant = function (rel, text) {
    const abs = at(rel);
    keep(abs);
    dirFor(abs);
    fs.writeFileSync(abs, text);
    return abs;
  };
  const remove = function (rel) {
    const abs = at(rel);
    keep(abs);
    try { fs.rmSync(abs, { force: true }); } catch (e) {  }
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
  return { plant: plant, remove: remove, restore: restore, root: root };
}

module.exports = { planter: planter };
