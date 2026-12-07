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
    if (a.result === undefined) return Object.assign(found, { pending: 0 });
    // RED, GREEN OR PENDING, AS A SEARCH (box v11; v10, point 10): the rows of that outcome, the order kept. A red suite flagged to run
    // again, since less than the pending limit ago, is pending, not red; the ones a red list leaves out are counted in pending.
    const cut = engine.pendingCut();
    const rowOf = function (i) { try { return JSON.parse(i.label); } catch (e) { return {}; } };
    const waits = function (r) { return r.outcome === 'red' && r.status === 'needs running' && Number(r.changed) > cut; };
    const want = a.result === 'pending' ? 'pending' : a.result === 'red' ? 'red' : 'green';
    const pick = function (r) { return want === 'pending' ? waits(r) : want === 'red' ? r.outcome === 'red' && !waits(r) : r.outcome === 'green'; };
    return { items: found.items.filter(function (i) { return pick(rowOf(i)); }), more: found.more, pending: a.result === 'red' ? found.items.filter(function (i) { return waits(rowOf(i)); }).length : 0 };
  }),
  'suite.set': verb(function (a) { return engine.suiteSuccess(a); }),
  'testicle.search': verb(function (a) {
    // RED IS A SEARCH (box v11: "a search for red rows, most severe first"): no words, no key, result red is what red answered.
    if (a.result === 'red' && !a.text && a.script === undefined && a.suite === undefined && a.test === undefined) return engine.reds();
    return engine.testSearch(Object.assign({ text: '' }, a));
  }),
  'testicle.result': verb(function (a) { return engine.testSet(a); }),
  'testicle.rename': verb(function (a) { return engine.testTitle(a); }),
  'runLimit.get': verb(function () { return engine.runLimitGet(); }),
  'runLimit.set': verb(function (a) { return engine.runLimitSet(a); }),
  'testicle.timeLimit': verb(function (a) { return engine.timeLimit(a); }),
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
