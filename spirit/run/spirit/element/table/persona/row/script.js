'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/app/agent/script.js');
  var FIELDS = [{ field: 'label', label: 'Label', kind: 'name' }, { field: 'persona', label: 'Persona, given with every prompt', kind: 'code' },
    { field: 'model', label: 'Model', kind: 'pick', pick: 'model', only: function (r) { return !r.task; } },
    { field: 'temperature', label: 'Temperature', kind: 'slider', min: 0, max: 2, step: 0.05, none: -1, noneText: 'model default', colors: ['#3b82f6', '#ef4444'] }];
  module.exports = {
    create: function (container, id, added, detail) {
      var made = null;
      var gone = false;
      Promise.resolve(keepAnswer('spirit/element/table/row/script.js')).then(function () {
        if (gone) return;
        made = ANSWER['spirit/element/table/row/script.js'].create(container, {
          table: 'persona', id: id, added: added === true, look: detail && detail.look ? detail.look('persona') : null, fields: FIELDS,
          required: ['icon', 'label'],
        });
      });
      return { destroy: function () { gone = true; if (made) made.destroy(); } };
    },
  };
}());
