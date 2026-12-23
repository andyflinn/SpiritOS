'use strict';
(function () {
  function landing(was, now) {
    const ownHash = String(now.testHash || '');
    const same = !!was && !!was.verified === !!now.verified;
    const sameCode = !!was && was.judged === now.scriptHash && was.suiteHash === now.suiteHash && !(ownHash && was.testHash && was.testHash !== ownHash);
    const had = sameCode && !!was.verified ? Number(was.ms) || 0 : 0;
    const took = Math.floor(Number(now.runMs)) || 0;
    const ms = took > 0 ? (now.verified && had > 0 ? Math.min(had, took) : took) : (was ? Number(was.ms) || 0 : 0);
    return { same: same, ms: ms };
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { landing: landing };
}());
