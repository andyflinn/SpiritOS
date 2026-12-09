'use strict';
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/testicle/client/script.js'); else window.spirit.requireScript('spirit/app/testicle/client/script.js');
module.exports = {
  verbs: ['script.get', 'script.set', 'script.search', 'suite.search', 'suite.set', 'testicle.search', 'testicle.result', 'testicle.rename', 'testicle.hold', 'testicle.timeLimit', 'runLimit.get', 'runLimit.set', 'red', 'run', 'busy', 'preferences', 'subscribe', 'unsubscribe'],
};
