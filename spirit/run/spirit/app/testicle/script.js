'use strict';
// spirit/run/spirit/app/testicle/script.js
// THE testicle APP'S INTERFACE (goal/G32.3; its place since goal/G49.36): every verb its server serves, by name.
// Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"); the loader reads them, so this file names the verbs and nothing more.
// A verb added to the server (./server/script.js) is added here, in the same commit, with its .json beside this file.
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page and in node.
//
// ONE VERB PER ACTION (goal/G49.50; Andy: "ASSERT THAT THIS OP SHIT IS ILLEGAL"), named <table>.<action> over the three tables
// ("the server writes the rows from the tree, so no caller adds or deletes one"):
//   script.get       a production script's row (made with its suite rows when it has none)
//   script.set       what the classifier sets: its two flags, browserOnly and nodeOnly, never both, and what it requires
//   script.search    the script rows, the words narrowing them, the first payload when empty (goal/G49.58)
//   suite.search     the suite rows, of one script or all, the words narrowing them, result red for the red ones
//   suite.set        one suite's success or failure for one script, the only thing that sets a suite row's outcome
//   testicle.search  the current test rows, the failed first, then most severe first, result red or green; a test with its
//                    script and suite asks its history
//   testicle.result  one test's result
//   testicle.rename  one test's title changed
//   testicle.hold    a red held by the one fixing it
//   testicle.timeLimit  one test's limit by hand, in ms (goal/G49.55)
// RED IS NO VERB (box v11: "red is no verb: it is a search for red rows, most severe first, on whichever table is asked").
// THE TABLE OF THE TESTS KEEPS ITS NAME (Andy: "the table name will remain \"testicle\" to avoid name collisions").
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/testicle/client/script.js'); else window.spirit.requireScript('spirit/app/testicle/client/script.js');
module.exports = {
  verbs: ['script.get', 'script.set', 'script.search', 'suite.search', 'suite.set', 'testicle.search', 'testicle.result', 'testicle.rename', 'testicle.hold', 'testicle.timeLimit', 'runLimit.get', 'runLimit.set', 'red', 'run', 'busy', 'preferences', 'subscribe', 'unsubscribe'],
};
