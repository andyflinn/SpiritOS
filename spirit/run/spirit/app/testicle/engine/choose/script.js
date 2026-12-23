'use strict';
(function () {
  const ORDER = spirit.requireScript('spirit/app/testicle/engine/order/script.js');

  function choose(s) {
    if (s.paused) return null;
    if ((!s.interactive || s.front.length > 0 || s.runAll) && s.classifyReady) {
      const owed = s.owed();
      if (owed.length) {
        const hashes = Object.create(null);
        owed.forEach(function (r) { hashes[r.name] = r.hash; });
        return { classify: true, script: '', suite: s.classifier, title: '', scripts: owed.map(function (r) { return r.name; }), hashes: hashes };
      }
    }
    while (s.front.length) {
      const f = s.front.shift();
      if (f.resume) { const again = s.batchOf(f.suite); if (again) return again; continue; }
      if (s.usable(f.script, f.suite)) return f;
    }
    if (s.interactive && !s.runAll) return null;
    const rows = s.flagged();
    if (!rows.length) return s.wholeOwed();
    const first = ORDER.ordered(rows)[0];
    if (ORDER.isGeneral(first.suite)) return s.batchOf(first.suite);
    return { script: first.script, suite: first.suite, title: '' };
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { choose: choose };
}());
