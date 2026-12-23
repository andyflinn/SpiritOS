'use strict';
(function () {
  const PATH = spirit.requireScript('spirit/path/script.js');

  function isGeneral(suite) { return PATH.isRunner(suite); }
  function runnerRank(suite) { const k = PATH.runnerKind(suite); return k ? ['none', 'node', 'browser'].indexOf(k) : 0; }
  function red(r) { return r.outcome === 'red' ? 1 : 0; }
  function byName(a, b) { return a < b ? -1 : a > b ? 1 : 0; }

  function compare(a, b) {
    return (isGeneral(b.suite) - isGeneral(a.suite)) || (runnerRank(a.suite) - runnerRank(b.suite)) || (red(b) - red(a)) ||
      ((Number(a.ms) || 0) - (Number(b.ms) || 0)) || byName(a.suite, b.suite) || byName(a.script, b.script);
  }

  function ordered(rows) { return rows.slice().sort(compare); }

  if (typeof module === 'object' && module && module.exports) module.exports = { ordered: ordered, isGeneral: isGeneral, runnerRank: runnerRank };
}());
