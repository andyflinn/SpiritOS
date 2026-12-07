'use strict';
require('../../../script.js');

// spirit/run/spirit/app/testicle/server/script.js
// TESTICLE'S SERVER (goal/G47.1; its place since goal/G49.36, box v11: "the node starts server/script.js itself, and server/server.js
// becomes server/script.js"): the verbs ../script.js declares, each served by the engine, ../engine/script.js, which keeps the
// database, the queue and the runner ("the engine work in that server ... moves out to engine/script.js"; Andy: "yes to
// engine/script.js"). Every call is checked against ../script.js before its handler (spirit/server/app/script.js, withChecked).
// Its contract and its test: ./test/script.md and ./test/script.js.
//
// ONE VERB PER ACTION (goal/G49.50; Andy: "ASSERT THAT THIS OP SHIT IS ILLEGAL"), named <table>.<action> over testicle's three
// tables, script, suite and testicle; no caller adds or deletes a row ("the server writes the rows from the tree"). RED IS A
// SEARCH, result red, on the suite table and the testicle table alike ("red is no verb"). The app keeps its own verbs: run,
// busy, preferences, subscribe and unsubscribe.

const appServer = spirit.requireScript('spirit/server/app/script.js');
const engine = spirit.requireScript('spirit/app/testicle/engine/script.js');

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };
// The arguments are checked by each verb's file; a call need only be an object to reach its handler.
const anObject = function (a) { return isPlain(a); };
function verb(handler) { return { accepts: anObject, handler: handler }; }

appServer.serve({
  'script.get': verb(function (a) { return engine.scriptGet({ name: a.script }); }),
  'script.set': verb(function (a) { return engine.classify(a); }),
  'suite.search': verb(function (a) {
    const found = engine.suiteSearch(Object.assign({ text: '' }, a, { result: undefined }));
    if (a.result === undefined) return found;
    // RED, OR GREEN, AS A SEARCH (box v11): the rows of that outcome, the order kept.
    const want = a.result === 'red' ? 'red' : 'green';
    return { items: found.items.filter(function (i) { try { return JSON.parse(i.label).outcome === want; } catch (e) { return false; } }), more: found.more };
  }),
  'suite.set': verb(function (a) { return engine.suiteSuccess(a); }),
  'testicle.search': verb(function (a) {
    // RED IS A SEARCH (box v11: "a search for red rows, most severe first"): no words, no key, result red is what red answered.
    if (a.result === 'red' && !a.text && a.script === undefined && a.suite === undefined && a.test === undefined) return engine.reds();
    return engine.testSearch(Object.assign({ text: '' }, a));
  }),
  'testicle.result': verb(function (a) { return engine.testSet(a); }),
  'testicle.rename': verb(function (a) { return engine.testTitle(a); }),
  'testicle.timeLimit': verb(function (a) { return engine.timeLimit(a); }),
  'runLimit.get': verb(function () { return engine.runLimitGet(); }),
  'runLimit.set': verb(function (a) { return engine.runLimitSet(a); }),
  // THE RED VERB (goal/G49.55, box v15; Andy, 09:01): the first failures to fix that are definitely red.
  red: verb(function () { return engine.redVerb(); }),
  'testicle.hold': { accepts: anObject, handler: function (a, caller) { return engine.hold(a, caller); } },
  run: {
    accepts: anObject,
    handler: function (a) { return engine.run(a); },
  },
  preferences: {
    accepts: anObject,
    handler: function (a) { return engine.setPreferences(a); },
  },
  busy: {
    handler: function () { return engine.busy(); },
  },
}, {
  publisher: { bootstrap: function () { return []; } },
  codes: engine.CODES,
});
