'use strict';


const appServer = spirit.requireScript('spirit/server/app/script.js');
const engine = spirit.requireScript('spirit/app/testicle/engine/script.js');
const lab = spirit.requireScript('spirit/app/testicle/lab/script.js');

const isPlain = function (v) { return v !== null && typeof v === 'object' && !Array.isArray(v); };
const anObject = function (a) { return isPlain(a); };
function verb(handler) { return { accepts: anObject, handler: handler }; }

appServer.serve(module.exports = {
  'script.get': verb(function (a) { return engine.scriptGet({ name: a.script }); }),
  'script.set': verb(function (a) { return engine.classify(a); }),
  'script.search': verb(function (a) { return engine.scriptSearch(Object.assign({ text: '' }, a)); }),
  'suite.search': verb(function (a) {
    return engine.suiteSearch(Object.assign({ text: '' }, a));
  }),
  'suite.set': verb(function (a) { return engine.suiteSuccess(a); }),
  'suite.whole.lab': verb(function (a) { return engine.wholeLab(a); }),
  'testicle.search': verb(function (a) {
    if (a.result === 'red' && !a.text && a.script === undefined && a.suite === undefined && a.test === undefined) return engine.reds();
    return engine.testSearch(Object.assign({ text: '' }, a));
  }),
  'testicle.result': verb(function (a) { return engine.testSet(a); }),
  'testicle.rename': verb(function (a) { return engine.testTitle(a); }),
  'testicle.time.limit': verb(function (a) { return engine.timeLimit(a); }),
  'run.limit.get': verb(function () { return engine.runLimitGet(); }),
  'run.limit.set': verb(function (a) { return engine.runLimitSet(a); }),
  red: verb(function () { return engine.redVerb(); }),
  'testicle.hold': { accepts: anObject, handler: function (a, caller) { return engine.hold(a, caller); } },
  run: {
    accepts: anObject,
    handler: function (a) { return engine.run(a); },
  },
  'exposed.set': verb(function (a) { return engine.exposedSet(a); }),
  'exposed.get': verb(function (a) { return engine.exposedGet(a); }),
  'lab.hand': { accepts: anObject, handler: function (a, caller) { return lab.hand(a, caller); } },
  'lab.restart': verb(function (a) { return lab.restart(a); }),
  'lab.give': verb(function (a) { return lab.give(a); }),
  'script.json.clear': {
    accepts: anObject,
    handler: function () { return engine.clearScriptJson(); },
  },
  'run.all': {
    accepts: anObject,
    handler: function () { return engine.runAll(); },
  },
  'run.red': {
    accepts: anObject,
    handler: function () { return engine.runRed(); },
  },
  'run.all.cancel': {
    accepts: anObject,
    handler: function () { return engine.runAllCancel(); },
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
