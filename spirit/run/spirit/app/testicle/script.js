'use strict';
// spirit/run/spirit/app/testicle/script.js
// THE testicle APP'S INTERFACE (goal/G32.3; its place since goal/G49.36): every verb its server serves, each argument with its rule
// (spirit.js's standard, '?' optional). The node answers this text to api {branch} without the server hearing of it. A verb added
// to the server (./server/script.js) is added here, in the same commit, with its .json beside this file.
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page and in node.
//
// ONE VERB PER TABLE, AS AGENT'S (goal/G49.36, box v11; Andy: "i'm wondering if this app can't be organized like agent where each
// table gets its folder"): script, suite and testicle, each op get, set or search by testicleOp ("the server writes the rows from the
// tree, so no caller adds or deletes one"):
//   script    get a production script's row (made with its suite rows when it has none); set what the classifier sets: its two
//             flags, browserOnly and nodeOnly, never both, and what it requires
//   suite     search the suite rows, of one script or all, the words narrowing them, result red for the red ones; set one suite's
//             success or failure for one script, the only thing that sets a suite row's outcome
//   testicle  search the current test rows, the failed first, then most severe first, result red or green, a test with its script
//             and suite asking its history; set one test's result, or a title change (oldTitle and title), or a hold (holder)
// RED IS NO VERB (box v11: "red is no verb: it is a search for red rows, most severe first, on whichever table is asked").
// THE TABLE OF THE TESTS KEEPS ITS NAME (Andy: "the table name will remain \"testicle\" to avoid name collisions").
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/testicle/client/script.js'); else window.spirit.requireScript('spirit/app/testicle/client/script.js');
module.exports = {
  verbs: {
    script: {
      op: 'spirit/type/string/testicleOp/script.js',
      script: 'spirit/type/string/file/script.js',
      browserOnly: 'spirit/type/boolean/script.js?',
      nodeOnly: 'spirit/type/boolean/script.js?',
      requires: 'spirit/type/string/json/script.js?',
    },
    suite: {
      op: 'spirit/type/string/testicleOp/script.js',
      script: 'spirit/type/string/fileSelect/script.js?',
      suite: 'spirit/type/string/fileSelect/script.js?',
      success: 'spirit/type/boolean/script.js?',
      reason: 'spirit/type/string/word/script.js?',
      requires: 'spirit/type/string/json/script.js?',
      result: 'spirit/type/string/testResult/script.js?',
      text: 'spirit/type/string/descriptionSelect/script.js?',
    },
    testicle: {
      op: 'spirit/type/string/testicleOp/script.js',
      script: 'spirit/type/string/fileSelect/script.js?',
      suite: 'spirit/type/string/fileSelect/script.js?',
      test: 'spirit/type/string/description/script.js?',
      verified: 'spirit/type/boolean/script.js?',
      // severity from 0.0 to 1.0; testHash, the hash of the test's own block (goal/G49.6, box v18; Andy: "yes for testicle.set arg").
      severity: 'spirit/type/number/probability/script.js?',
      testHash: 'spirit/type/string/word/script.js?',
      // goal/G47.4: a title change, script, suite and oldTitle matching an existing row exactly (Andy: "GO!").
      oldTitle: 'spirit/type/string/description/script.js?',
      title: 'spirit/type/string/description/script.js?',
      // goal/G49.7, box v6 (Andy: "verb approved"): a red held by the one fixing it; holder, the asker's own ID.
      holder: 'spirit/type/string/IDNew/script.js?',
      result: 'spirit/type/string/testResult/script.js?',
      text: 'spirit/type/string/descriptionSelect/script.js?',
    },
    // goal/G47.1, the run cycle: one suite run for one script, testicle (a test's title) to run up to it; answered at once.
    run: { script: 'spirit/type/string/file/script.js', suite: 'spirit/type/string/file/script.js', testicle: 'spirit/type/string/description/script.js?' },
    // goal/G47.1, the box: "busy": true if it is doing any work, false if it is idle. It takes nothing.
    busy: {},
    // goal/G47.1, box v79, 4: the preferences, got and set, multiplexed; {} answers them all. For now interactive alone.
    preferences: { interactive: 'spirit/type/boolean/script.js?' },
    // appServer's streamPublisher (spirit/server/app/script.js), as agent's: the caller's key subscribes to testicle's rows, sent to
    // its branch of that name from its position (run, since); unsubscribe stops it. Who may is the node's grant.
    subscribe: { branch: 'spirit/type/string/word/script.js', run: 'spirit/type/string/word/script.js?', since: 'spirit/type/number/integer/script.js?' },
    unsubscribe: {},
  },
};
