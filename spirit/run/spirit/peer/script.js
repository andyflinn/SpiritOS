'use strict';
// spirit/run/spirit/peer/script.js
// THE peer BRANCH ON THE SPIRIT OBJECT (goal/G32.1): packets to peers, and acquiring one. Written to spirit.js's standard: every verb the
// node mounts for this branch, by name; the spirit object makes each one a checked
// async call, spirit.peer.<verb>(args). A verb added to the branch is added here and as its <verb>.json, in the same commit.
// Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42; Andy: "ONE SINGLE PLACE FOR
// EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"); the loader reads them, so this file names the verbs and nothing more.
// A NEW-SHAPE BRANCH (goal/G49.26, box v8): this script.js and its client/script.js, so the node mounts it as spirit.peer by its
// path and its verbs travel as spirit.peer.<verb>.
// ITS CLIENT, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion data.js, and is the only
// script to require that data.js"): whoever requires this branch has its client with it, on a page and in node.
if (typeof require === 'function') require('../script.js').requireScript('spirit/peer/client/script.js'); else window.spirit.requireScript('spirit/peer/client/script.js');
module.exports = {
  verbs: ['post', 'acquire'],
};
