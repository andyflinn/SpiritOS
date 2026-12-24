'use strict';
(function () {
  function status(test, outcome) {
    return test ? 'needs running' : outcome === 'red' ? 'still red' : outcome === 'green' ? 'green' : 'needs running';
  }

  function test(r) {
    return {
      key: r.script + '|' + r.suite + '|' + r.test + '|' + Number(r.id), id: Number(r.id), script: r.script, suite: r.suite, test: r.test, current: !!r.current,
      verified: !!r.verified, tested: Number(r.tested), judged: r.judged, suiteHash: String(r.suiteHash || ''), severity: Number(r.severity), ms: Number(r.ms) || 0, slow: !!r.slow,
    };
  }

  function script(row) {
    return { name: row.name, hash: row.hash, deleted: !!row.deleted, changed: Number(row.changed), reClassify: !!row.reClassify, browserOnly: !!row.browserOnly, nodeOnly: !!row.nodeOnly };
  }

  function suite(r) {
    return { key: r.script + '|' + r.suite, script: r.script, suite: r.suite, test: !!r.test, status: status(r.test, r.outcome), deleted: !!r.deleted, outcome: r.outcome, reason: r.reason || '', changed: Number(r.changed) };
  }

  function lean(row) {
    return { current: row.current, verified: row.verified, tested: row.tested, severity: row.severity, slow: !!row.slow };
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { status, test, script, suite, lean };
}());
