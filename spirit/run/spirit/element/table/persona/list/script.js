'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  module.exports = {
    create: function (container, detail) {
      var made = null;
      var gone = false;
      Promise.all([keepAnswer('spirit/element/table/list/script.js'), keepAnswer('spirit/element/table/persona/row/script.js')]).then(function () {
        if (gone) return;
        made = ANSWER['spirit/element/table/list/script.js'].create(container, {
          table: 'persona', detail: detail,
          row: function (box, id, added) { return ANSWER['spirit/element/table/persona/row/script.js'].create(box, id, added, detail); },
        });
      });
      return {
        refresh: function () { if (made) made.refresh(); },
        destroy: function () { gone = true; if (made) made.destroy(); },
      };
    },
  };
}());
