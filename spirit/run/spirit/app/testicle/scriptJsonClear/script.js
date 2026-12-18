'use strict';
require('../../../script.js');
const fs = require('fs');
const path = require('path');
const PATH = spirit.requireScript('spirit/path/script.js');

function open(root, skip, fail) {
  function clearOne(file) {
    let kept = null;
    try {
      const j = JSON.parse(fs.readFileSync(file, 'utf8'));
      kept = j && typeof j === 'object' && !Array.isArray(j) && j.spec !== undefined ? { spec: j.spec } : null;
    } catch (e) { kept = null; }
    if (kept) fs.writeFileSync(file, JSON.stringify(kept)); else fs.unlinkSync(file);
  }
  return {
    clear: function () {
      const cleared = [];
      (function walk(dir) {
        let names = [];
        try { names = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
        names.forEach(function (d) {
          const full = path.join(dir, d.name);
          if (d.isDirectory()) {
            if (!skip(d.name, full)) walk(full);
          } else if (PATH.isTestState(path.relative(root, full))) {
            try { clearOne(full); cleared.push(full); } catch (e) { fail(full, e); }
          }
        });
      })(root);
      return cleared;
    },
  };
}

module.exports = { open };
