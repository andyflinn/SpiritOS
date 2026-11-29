'use strict';
// spirit/run/spirit/app/publishData/script.js
// THE publishData APP'S INTERFACE (goal/G49.32, box v7: the one-shot jobs "become cgi apps with a verb run"): its one verb, run, taking
// nothing; cgi/script.js serves it, a process the node starts for the call.
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1): whoever requires this branch has its client with it.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/publishData/client/script.js'); else window.spirit.requireScript('spirit/app/publishData/client/script.js');
module.exports = {
  verbs: {
    // It answers started at once and works on; what it did is told on the app's job (goal/G49.31's verb run).
    run: {},
  },
};
