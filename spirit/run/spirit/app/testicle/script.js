'use strict';
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/testicle/client/script.js'); else window.spirit.requireScript('spirit/app/testicle/client/script.js');
if (typeof require === 'function') require('../../script.js').requireScript('spirit/server/app/verbs/script.js'); else window.spirit.requireScript('spirit/server/app/verbs/script.js');
module.exports = {
  verbs: ['script.get', 'script.set', 'script.search', 'suite.search', 'suite.set', 'testicle.search', 'testicle.result', 'testicle.rename', 'testicle.hold', 'testicle.timeLimit', 'runLimit.get', 'runLimit.set', 'red', 'run', 'runAll', 'scriptJson.clear', 'exposed.set', 'exposed.get', 'lab.hand', 'lab.restart', 'lab.give', 'busy', 'preferences'],
};
