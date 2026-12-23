'use strict';
(function () {
  const PATH = spirit.requireScript('spirit/path/script.js');

  const STEADY_MS = 2000;
  const RATIO_LOW = 0.5;
  const RATIO_HIGH = 30;

  function kindOf(suite) { return PATH.isUnderTest(suite) ? '' : suite; }

  function averages(timed, skip, fallback) {
    const sums = Object.create(null);
    timed.forEach(function (r) { if (r.suite === skip) return; const k = kindOf(r.suite); const s = sums[k] || (sums[k] = { ms: 0, n: 0 }); s.ms += Number(r.ms) || 0; s.n += 1; });
    const all = Object.keys(sums).reduce(function (t, k) { return { ms: t.ms + sums[k].ms, n: t.n + sums[k].n }; }, { ms: 0, n: 0 });
    let tests = -1;
    return function (suite) { const s = sums[kindOf(suite)]; const by = s && s.n > 0 ? s : all; if (by.n > 0) return Math.round(by.ms / by.n); if (tests < 0) tests = fallback(); return tests; };
  }

  function scaled(o) {
    const steady = o.expected >= STEADY_MS;
    const ratio = steady && o.took >= STEADY_MS ? Math.max(RATIO_LOW, Math.min(RATIO_HIGH, o.took / o.expected)) : 1;
    const spent = Math.min(o.base, Math.max(0, o.quietMs) * (steady ? 0 : 1));
    return { ttl: Math.max(0, Math.floor(o.base * ratio) - spent), spent: spent };
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { averages: averages, scaled: scaled };
}());
