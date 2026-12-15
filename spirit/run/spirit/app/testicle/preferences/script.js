'use strict';
require('../../../script.js');
const fs = require('fs');

const DEFAULTS = { interactive: true, scriptJson: false, labsHeld: false };
const KEPT = ['interactive', 'scriptJson'];

function refuse() {
  return Object.assign(new Error('no-such-argument'), { refusal: 'no-such-argument' });
}

function open(file) {
  let held = Object.assign({}, DEFAULTS);
  let debug = false;
  try {
    const p = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (p && typeof p === 'object') {
      KEPT.forEach(function (k) { if (typeof p[k] === 'boolean') held[k] = p[k]; });
      debug = p.debug === true;
    }
  } catch (e) { held = Object.assign({}, DEFAULTS); }
  held.labsHeld = false;
  return {
    debug: debug,
    get: function () { return Object.assign({}, held); },
    set: function (given) {
      if (given !== undefined) {
        if (given === null || typeof given !== 'object' || Array.isArray(given)) throw refuse();
        Object.keys(given).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(DEFAULTS, k) || typeof given[k] !== 'boolean') throw refuse(); });
      }
      const was = Object.assign({}, held);
      const next = Object.assign({}, held, given || {});
      const changed = next.interactive !== held.interactive || next.scriptJson !== held.scriptJson || next.labsHeld !== held.labsHeld;
      if (changed) {
        const text = JSON.stringify(Object.assign(debug ? { debug: true } : {}, { interactive: next.interactive, scriptJson: next.scriptJson }), null, 2) + '\n';
        fs.writeFileSync(file, text);
        held = next;
      }
      return { preferences: Object.assign({}, held), was: was, changed: changed };
    },
  };
}

module.exports = { open };
