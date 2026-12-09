'use strict';
(function (root) {
  function name(p) {
    const parts = String(p == null ? '' : p).split('\\').join('/').split('/').filter(Boolean);
    if (parts[parts.length - 1] !== 'script.js') return parts[parts.length - 1] || '';
    parts.pop();
    if (parts[parts.length - 1] === 'test') parts.pop();
    return parts[parts.length - 1] || '';
  }
  function full(p) { return String(p == null ? '' : p).split('\\').join('/'); }
  const W = {
    name: name,
    result: function (ok) { return ok ? '✅' : '❌'; },
    counted: function (n, file) { return [n + ':', ' ' + full(file)]; },
    classified: function (n, total, script) { return [String(n), ' of ' + total + ': ' + full(script)]; },
    leadTest: function (n, test, suite) { return [n + ':', ' ' + String(test || '') + ' (' + full(suite) + ')']; },
    leadScript: function (n, script) { return [n + ':', ' ' + full(script)]; },
  };
  module.exports = W;
}(typeof window !== 'undefined' ? window : globalThis));
