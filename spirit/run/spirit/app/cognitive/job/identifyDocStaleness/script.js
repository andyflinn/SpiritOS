'use strict';
// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/script.js: the interface of the first cognitive job app (goal/G49.58, step 5)
// Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42); a verb added is added here and as its <verb>.json, in the same commit.
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1): whoever requires this branch has its client with it, on a page and in node.
if (typeof require === 'function') require('../../../../script.js').requireScript('spirit/app/cognitive/job/identifyDocStaleness/client/script.js'); else window.spirit.requireScript('spirit/app/cognitive/job/identifyDocStaleness/client/script.js');
module.exports = {
  verbs: ['run', 'complain'],
};
