'use strict';
// spirit/run/spirit/app/backup/script.js: the backup app's interface (goal/G49.31: a cgi app, its one verb run)
// THE backup SERVER'S INTERFACE (goal/G32.3): every verb it serves, by name.
// Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"); the loader reads them, so this file names the verbs and nothing more.
// A verb added to the server is added here and as its <verb>.json, in the same commit.
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion data.js, and is the
// only script to require that data.js"): whoever requires this branch has its client with it, on a page and in node.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/backup/client/script.js'); else window.spirit.requireScript('spirit/app/backup/client/script.js');
module.exports = {
  verbs: ['run'],
};
