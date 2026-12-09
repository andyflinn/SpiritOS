'use strict';
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  var TILES = ['memory', 'cpu', 'uptime', 'delay', 'connections', 'running'];
  var parts = Promise.all(['spirit/element/monitor/job/memory/script.js', 'spirit/element/monitor/job/cpu/script.js', 'spirit/element/monitor/job/uptime/script.js', 'spirit/element/monitor/job/delay/script.js', 'spirit/element/monitor/job/connections/script.js', 'spirit/element/monitor/job/running/script.js'].map(function (p) { return S.requireScript(p); }));

  function create(container) {
    var gone = false;
    var made = [];
    var root = document.createElement('div');
    root.className = 'stats-grid';
    root.style.cssText = 'flex:1 1 auto;min-height:0;overflow:auto;align-content:start';
    container.appendChild(root);
    parts.then(function () {
      if (gone) return;
      var J = module.exports;
      made = TILES.map(function (n) { return J[n].create(root); });
    });
    return {
      destroy: function () {
        gone = true;
        made.forEach(function (m) { m.destroy(); });
        made = [];
        if (root.parentNode) root.parentNode.removeChild(root);
      },
    };
  }

  module.exports = { create: create };
}());
