'use strict';
// spirit/run/spirit/app/agent/element/table/model/list/script.js
// THE MODEL TABLE IN THE PAGE (goal/G41.4): a model of a pairing, its rows in a search list, a row picked opening in its
// editor (../row/script.js) in the page's detail pane. Built on the tables' shared element (../list/script.js).
// ONE BUTTON FILLS IT (goal/G49.48, box v7: "One button on the model list fills it"): the model verb's fill, which asks every
// chat pairing of Providers for its models; the list below follows the table by the stream. What it added and removed, or
// why it was refused, is said beside the button. No Add: its rows come from the providers (Andy, on G41.18: "get RID of
// [Add a Model] button").
//   spirit.app.agent.element.table.model.list.create(container, detail) -> { refresh, destroy }   detail: the page's detail pane (../list/script.js)
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
// THE LIST IT MOUNTS, REQUIRED AS IT RUNS TOO (goal/G47.1; wsl, of this table: "the list it mounts (the shared agent table, data: the
// model branch) is what shows the result, so it does listen, through its child"): the shared table, its search on the model branch,
// is part of its tree, so what a fill writes shows there.
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/element/table/list/script.js')).catch(function () {});
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  function counted(n) { return n === 1 ? '1 model' : n + ' models'; }
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = {
    create: function (container, detail) {
      var table = null;
      var gone = false;
      var filling = false;
      function say(text) { if (!gone && table) table.say(text); }
      function fill() {
        if (filling) return;
        filling = true;
        say('Asking the providers…');
        var T = ANSWER['spirit/app/agent/element/table/list/script.js'];
        T.call('model', { op: 'fill' }).then(function (r) {
          filling = false;
          say(r.refused ? 'Not filled: ' + r.refused : 'Added ' + counted(r.added) + ', removed ' + r.removed + '.');
        });
      }
      Promise.all([keepAnswer('spirit/app/agent/element/table/list/script.js'), keepAnswer('spirit/app/agent/element/table/model/row/script.js')]).then(function () {
        if (gone) return;
        table = ANSWER['spirit/app/agent/element/table/list/script.js'].create(container, {
          table: 'model', detail: detail,
          row: function (box, id, added) { return ANSWER['spirit/app/agent/element/table/model/row/script.js'].create(box, id, added, detail); },
          add: false,
          buttons: [{ label: 'Fill from Providers', press: fill }],
        });
      });
      return {
        refresh: function () { if (table) table.refresh(); },
        destroy: function () { gone = true; if (table) table.destroy(); container.innerHTML = ''; },
      };
    },
  };
}());
