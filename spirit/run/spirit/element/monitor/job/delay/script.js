'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/job/script.js', 'spirit/element/monitor/value/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all([window.spirit.requireScript('spirit/job/script.js'), window.spirit.requireScript('spirit/element/monitor/value/script.js'), Promise.resolve(window.spirit.readyPromise)]);
  function jobs() { var b = window.spirit.requireScript('spirit/job/script.js'); return (b && b.client) || null; }
  function fixed(x, n) { return typeof x === 'number' && isFinite(x) ? x.toFixed(n) : '–'; }
  function valueOf(d) { return fixed(d.eventLoop && d.eventLoop.p99Ms, 1) + ' ms'; }

  function create(container, options) {
    var o = options || {};
    var gone = false;
    var off = null;
    var tile = null;
    function paint() {
      if (gone || !tile) return;
      var job = jobs().job('spirit');
      var d = job && job.data && job.data.stats;
      tile.set(d ? valueOf(d) : '–');
    }
    parts.then(function () {
      if (gone) return;
      tile = window.spirit.requireScript('spirit/element/monitor/value/script.js').create(container, { icon: '🔁', label: 'Event loop delay', mode: o.mode });
      paint();
      off = jobs().watch('spirit', paint);
    });
    return {
      destroy: function () {
        gone = true;
        if (off) off();
        if (tile) tile.destroy();
      },
    };
  }

  module.exports = { create: create };
}());
