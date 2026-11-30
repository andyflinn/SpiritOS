'use strict';
require('../../../script.js');

// spirit/run/spirit/app/testicle/server/script.js
// TESTICLE'S SERVER (goal/G47.1; its place since goal/G49.36, box v11: "the node starts server/script.js itself, and server/server.js
// becomes server/script.js"): the verbs ../script.js declares, each served by the engine, ../engine/script.js, which keeps the
// database, the queue and the runner ("the engine work in that server ... moves out to engine/script.js"; Andy: "yes to
// engine/script.js"). Every call is checked against ../script.js before its handler (spirit/server/app/script.js, withChecked).
// Its contract and its test: ./test/script.md and ./test/script.js.
//
// ONE VERB PER TABLE, AS AGENT'S (box v11; Andy: "i'm wondering if this app can't be organized like agent where each table gets its
// folder"): script, suite and testicle, each op get, set or search; an op its table has not is refused not-applicable, and no
// caller adds or deletes a row ("the server writes the rows from the tree"). RED IS A SEARCH, result red, on the suite table and
// the testicle table alike ("red is no verb"). The app keeps its own verbs: run, busy, preferences, subscribe and unsubscribe.

const appServer = spirit.requireScript('spirit/server/app/script.js');
const engine = spirit.requireScript('spirit/app/testicle/engine/script.js');

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };
// The arguments are checked by ../script.js's rules; a call need only be an object to reach its handler.
const anObject = function (a) { return isPlain(a); };
// An op its table has not (testicleOp takes get, set and search for all three).
function notApplicable(verb, op) { return Object.assign(engine.refused('not-applicable-op'), { extra: { why: verb + ' takes no op ' + op } }); }
// The arguments without op, as the engine's functions take them.
function rest(a) { const out = Object.assign({}, a); delete out.op; return out; }

appServer.serve({
  script: {
    request: { op: '', script: '' }, reply: {}, accepts: anObject,
    handler: function (a) {
      if (a.op === 'get') return engine.scriptGet({ name: a.script });
      if (a.op === 'set') return engine.classify(rest(a));
      throw notApplicable('script', a.op);
    },
  },
  suite: {
    request: { op: '' }, reply: {}, accepts: anObject,
    handler: function (a) {
      if (a.op === 'search') {
        const found = engine.suiteSearch(Object.assign({ text: '' }, rest(a), { result: undefined }));
        if (a.result === undefined) return found;
        // RED, OR GREEN, AS A SEARCH (box v11): the rows of that outcome, the order kept.
        const want = a.result === 'red' ? 'red' : 'green';
        return { items: found.items.filter(function (i) { try { return JSON.parse(i.label).outcome === want; } catch (e) { return false; } }), more: found.more };
      }
      if (a.op === 'set') return engine.suiteSuccess(rest(a));
      throw notApplicable('suite', a.op);
    },
  },
  testicle: {
    request: { op: '' }, reply: {}, accepts: anObject,
    handler: function (a, caller) {
      if (a.op === 'search') {
        // RED IS A SEARCH (box v11: "a search for red rows, most severe first"): no words, no key, result red is what red answered.
        if (a.result === 'red' && !a.text && a.script === undefined && a.suite === undefined && a.test === undefined) return engine.reds();
        return engine.testSearch(Object.assign({ text: '' }, rest(a)));
      }
      if (a.op === 'set') {
        // ONE SET, THREE THINGS IT SETS (box v11: "set for what set, title and hold set today"), told apart by what is given.
        if (a.verified !== undefined) return engine.testSet(rest(a));
        if (a.oldTitle !== undefined) return engine.testTitle(rest(a));
        return engine.hold(rest(a), caller);
      }
      throw notApplicable('testicle', a.op);
    },
  },
  run: {
    request: { script: '', suite: '' }, reply: {}, accepts: anObject,
    handler: function (a) { return engine.run(a); },
  },
  preferences: {
    request: {}, reply: { interactive: true }, accepts: anObject,
    handler: function (a) { return engine.setPreferences(a); },
  },
  busy: {
    request: {}, reply: false,
    handler: function () { return engine.busy(); },
  },
}, {
  publisher: { bootstrap: function () { return []; } },
  codes: Object.assign({}, engine.CODES, {
    'not-applicable-op': { status: 400, text: 'this table takes no such op' },
  }),
});
