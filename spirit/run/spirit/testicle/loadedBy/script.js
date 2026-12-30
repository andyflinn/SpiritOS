'use strict';
const fs = require('fs');
const path = require('path');

function loadedBy(roots) {
  const RUN = spirit.runRoot;
  const seen = new Set();
  const walk = function (rel) {
    if (seen.has(rel) || !fs.existsSync(path.join(RUN, rel))) return;
    seen.add(rel);
    const code = String(fs.readFileSync(path.join(RUN, rel), 'utf8'));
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
      if (!/\.(js|json)$/.test(p)) p += fs.existsSync(path.join(RUN, p + '.js')) ? '.js' : '/script.js';
      walk(p);
    }
  };
  fs.readdirSync(path.join(RUN, 'spirit'), { withFileTypes: true }).filter(function (d) { return d.isFile() && /\.json$/.test(d.name); }).forEach(function (d) { walk(path.relative(RUN, path.join(d.parentPath, d.name)).split(path.sep).join('/')); });
  (Array.isArray(roots) ? roots : [roots]).forEach(function (r) { walk(String(r)); });
  const isVendored = spirit.requireScript('spirit/path/script.js').isVendored;
  return Array.from(seen).filter(function (rel) { return !isVendored(path.join(RUN, rel)); }).sort();
}


module.exports = { loadedBy: loadedBy };
