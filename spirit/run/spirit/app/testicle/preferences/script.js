'use strict';
const fs = require('fs');

const DEFAULTS = { interactive: true, scriptJson: false };
const KEPT = ['interactive', 'scriptJson'];

function refuse() {
  return Object.assign(new Error('no-such-argument'), { refusal: 'no-such-argument' });
}

function open(file) {
  let held = Object.assign({}, DEFAULTS);
  try {
    const p = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (p && typeof p === 'object') {
      KEPT.forEach(function (k) { if (typeof p[k] === 'boolean') held[k] = p[k]; });
    }
  } catch (e) { held = Object.assign({}, DEFAULTS); }
  return {
    get: function () { return Object.assign({}, held); },
    set: function (given) {
      if (given !== undefined) {
        if (given === null || typeof given !== 'object' || Array.isArray(given)) throw refuse();
        Object.keys(given).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(DEFAULTS, k) || typeof given[k] !== 'boolean') throw refuse(); });
      }
      const was = Object.assign({}, held);
      const next = Object.assign({}, held, given || {});
      const changed = next.interactive !== held.interactive || next.scriptJson !== held.scriptJson;
      if (changed) {
        const text = JSON.stringify({ interactive: next.interactive, scriptJson: next.scriptJson }, null, 2) + '\n';
        fs.writeFileSync(file, text);
        held = next;
      }
      return { preferences: Object.assign({}, held), was: was, changed: changed };
    },
  };
}

module.exports = { open };
