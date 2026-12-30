'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const L = SPIRIT.requireScript('spirit/testicle/loadedBy/script.js');

test.run('loadedBy answers what a script loads: the server starter brings spirit.js, the spirit object\'s verb file card.json and the type rule it names, and nothing of a test folder', 0.4, function () {
  const got = L.loadedBy(['spirit/server/script.js']);
  const card = JSON.parse(fs.readFileSync(path.join(spirit.runRoot, 'spirit', 'card.json'), 'utf8')).request;
  return (got.indexOf('spirit/server/script.js') !== -1 && got.indexOf('spirit/script.js') !== -1 && got.indexOf('spirit/card.json') !== -1 && got.indexOf(card) !== -1 && !got.some(function (r) { return /(^|\/)test\//.test(r); })) || false;
});
