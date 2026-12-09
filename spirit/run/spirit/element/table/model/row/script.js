'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  keepAnswer('spirit/app/agent/script.js');
  var OFFER = keepAnswer('spirit/provider/offer/script.js');
  function pairingName(id) {
    return Promise.resolve(OFFER).then(function (offer) { return offer.get({ id: id }); })
      .then(function (r) { return (r.icon ? r.icon + ' ' : '') + r.label; }, function () { return 'gone from Providers'; });
  }
  var FIELDS = [{ field: 'label', label: 'Model', kind: 'output' }, { field: 'offer', label: 'Provider', kind: 'output', shown: pairingName }, { field: 'capabilities', label: 'Capabilities', kind: 'output' },
    { field: 'useProbability', label: 'Use probability', kind: 'probability', never: 'never', always: 'always' }];
  module.exports = {
    create: function (container, id, added, detail) {
      var made = null;
      var gone = false;
      Promise.resolve(keepAnswer('spirit/element/table/row/script.js')).then(function () {
        if (gone) return;
        made = ANSWER['spirit/element/table/row/script.js'].create(container, {
          table: 'model', id: id, added: added === true, look: detail && detail.look ? detail.look('model') : null, fields: FIELDS,
        });
      });
      return { destroy: function () { gone = true; if (made) made.destroy(); } };
    },
  };
}());
