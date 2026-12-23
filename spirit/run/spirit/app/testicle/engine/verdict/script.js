'use strict';
(function () {
  const TITLES = {
    LITTER: 'it leaves nothing new in the run folder',
    STRAY: 'it leaves no temp folder behind',
    LEFTOVER: 'it leaves no process behind',
    ENDS: 'it ends on its own, neither hung nor crashed',
    SURVIVE_NODE: 'the run node survives it: the same process from before, still answering',
    SURVIVE_BROWSER: 'the run browser survives it: the same process from before, still answering',
    SURVIVE_APPS: 'the app servers of the run node survive it: each the same process from before',
    STARTS_NOTHING: 'it starts no node, browser or relay'
  };
  const OWN = Object.keys(TITLES).map(function (k) { return TITLES[k]; });

  function isOwn(title) { return OWN.indexOf(title) !== -1; }
  function turnsRed(title, verified) { return !verified && isOwn(title); }
  function cleansUnheard(run) { return !run.batch && !run.whole && !run.killed && run.reason !== 'crashed' && run.reason !== 'hung' && !!run.ownSuite; }
  function unheard(rows, since) {
    if (!since) return [];
    const out = [];
    rows.forEach(function (r) { if (!isOwn(r.test) && Number(r.tested) < since && out.indexOf(r.test) === -1) out.push(r.test); });
    return out;
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { TITLES: TITLES, OWN: OWN, isOwn: isOwn, turnsRed: turnsRed, cleansUnheard: cleansUnheard, unheard: unheard };
}());
