'use strict';
(function () {
  const HOLD_MS = 60 * 60 * 1000;

  function decide(o) {
    const by = String(o.by || '');
    const standing = !!by && o.red && o.now - Number(o.since || 0) < HOLD_MS;
    const clear = !!by && !standing;
    if (!o.red) return { clear: clear, refused: 'no-current-red' };
    if (o.holder === undefined) {
      if (!standing) return { clear: clear, holder: '' };
      if (by === o.asker) return { clear: true, holder: '' };
      return { clear: clear, holder: by };
    }
    if (String(o.holder) !== o.asker) return { clear: clear, refused: 'not-the-asker' };
    if (standing) return { clear: clear, refused: 'held', heldBy: by, heldSince: Number(o.since) };
    return { clear: clear, take: true, holder: o.asker };
  }

  if (typeof module === 'object' && module && module.exports) module.exports = { decide: decide, HOLD_MS: HOLD_MS };
}());
