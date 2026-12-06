'use strict';
// spirit/run/spirit/app/agent/element/table/model/row/script.js
// ONE MODEL ROW IN THE PAGE (goal/G41.4): its fields to maintain and edit, each saved as it changes (no Save), and Delete, drawn from the server's
// answer and its stream only (rule/19). Built on the tables' row element (../row.js).
//   spirit.app.agent.element.table.model.row.create(container, id, added, detail) -> { destroy }   added: just made by Add; detail: the
//   page's detail pane, whose look(table) gives the title row its icon and name
// ITS OWN APP'S script.js AND client/script.js, LOADED AS IT RUNS (goal/G47.1, the box: an element under spirit/app/ "is red unless it
// loaded its own app's api.js and data.js").
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // Its table's rows are the agent branch's cache (goal/G41.28): the branch's own client/script.js
  // (spirit/app/agent/client/script.js) translates them into the table's branch; it is loaded here, with
  // this element.
  keepAnswer('spirit/app/agent/script.js');
  // goal/G41.21: every field shown only. The label is the model name as the provider gives it (Andy: "the label hold the
  // model name as provided by the provider, and is output only in the models UI"); the capabilities ("model details,
  // capabilites, is output only").
  var OFFER = keepAnswer('spirit/provider/offer/script.js');
  // THE PAIRING A MODEL CAME FROM (goal/G49.48, box v7: "offer (the pairing it came from, in place of providerId)"), shown by
  // the icon and label Providers shows it by; the node is asked, since the pairing is its row, not agent's.
  function pairingName(id) {
    return Promise.resolve(OFFER).then(function (offer) { return offer.get({ id: id }); })
      .then(function (r) { return (r.icon ? r.icon + ' ' : '') + r.label; }, function () { return 'gone from Providers'; });
  }
  var FIELDS = [{ field: 'label', label: 'Model', kind: 'output' }, { field: 'offer', label: 'Provider', kind: 'output', shown: pairingName }, { field: 'capabilities', label: 'Capabilities', kind: 'output' },
    // goal/G49.51 (box v15, point 9): how likely a job's run is to use the model; "never" at 0, "always" at 1.
    { field: 'useProbability', label: 'Use probability', kind: 'probability', never: 'never', always: 'always' }];
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = {
    create: function (container, id, added, detail) {
      var made = null;
      var gone = false;
      Promise.resolve(keepAnswer('spirit/app/agent/element/table/row/script.js')).then(function () {
        if (gone) return;
        made = ANSWER['spirit/app/agent/element/table/row/script.js'].create(container, {
          table: 'model', id: id, added: added === true, look: detail && detail.look ? detail.look('model') : null, fields: FIELDS,
        });
      });
      return { destroy: function () { gone = true; if (made) made.destroy(); } };
    },
  };
}());
