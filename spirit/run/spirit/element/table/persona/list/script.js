'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  module.exports = {
    create: function (container, detail) {
      var made = null;
      var gone = false;
      Promise.all([window.spirit.requireScript('spirit/element/table/list/script.js'), window.spirit.requireScript('spirit/element/table/persona/row/script.js')]).then(function () {
        if (gone) return;
        made = window.spirit.requireScript('spirit/element/table/list/script.js').create(container, {
          table: 'persona', detail: detail,
          row: function (box, id, added) { return window.spirit.requireScript('spirit/element/table/persona/row/script.js').create(box, id, added, detail); },
        });
      });
      return {
        refresh: function () { if (made) made.refresh(); },
        destroy: function () { gone = true; if (made) made.destroy(); },
      };
    },
  };
}());
