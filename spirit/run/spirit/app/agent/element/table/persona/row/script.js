'use strict';
// spirit/run/spirit/app/agent/element/table/persona/row/script.js
// ONE PERSONA ROW IN THE PAGE (goal/G41.4): its fields to maintain and edit, each saved as it changes (no Save), and Delete, drawn from the server's
// answer and its stream only (rule/19). Built on the tables' row element (../row.js).
//   spirit.app.agent.element.table.persona.row.create(container, id, added, detail) -> { destroy }   added: just made by Add; detail: the
//   page's detail pane, whose look(table) gives the title row its icon and name
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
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
  var FIELDS = [{ field: 'label', label: 'Label', kind: 'name' }, { field: 'persona', label: 'Persona, given with every prompt', kind: 'code' },
    // Its model by a dropdown search of the model table, as the job's (goal/G49.48, box v7: "A persona is configured with a
    // model where it had a provider").
    // A model the provider names a task for, such as text-to-image, is not offered to a persona (goal/G49.48, box v13); the
    // dropdown filters what it is sent.
    { field: 'model', label: 'Model', kind: 'pick', pick: 'model', only: function (r) { return !r.task; } },
    // goal/G49.51 (box v18, points 11 and 12): the chat's temperature, -1 for the model's own.
    { field: 'temperature', label: 'Temperature', kind: 'slider', min: 0, max: 2, step: 0.05, none: -1, noneText: 'model default', colors: ['#3b82f6', '#ef4444'] }];
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = {
    create: function (container, id, added, detail) {
      var made = null;
      var gone = false;
      Promise.resolve(keepAnswer('spirit/app/agent/element/table/row/script.js')).then(function () {
        if (gone) return;
        made = ANSWER['spirit/app/agent/element/table/row/script.js'].create(container, {
          table: 'persona', id: id, added: added === true, look: detail && detail.look ? detail.look('persona') : null, fields: FIELDS,
          // Its mandatory fields, as its server names them (goal/G41.21: "# mandatory fields (server AND ui)").
          required: ['icon', 'label'],
        });
      });
      return { destroy: function () { gone = true; if (made) made.destroy(); } };
    },
  };
}());
