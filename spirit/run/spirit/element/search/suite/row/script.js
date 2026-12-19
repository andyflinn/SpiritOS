'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  var S = window.spirit = window.spirit || {};
  window.spirit.requireScript('spirit/element/row/script.js');
  window.spirit.requireScript('spirit/element/busyButton/script.js');
  window.spirit.requireScript('spirit/element/testicleWords/script.js');
  Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});

  function esc(s) { return S.escapeHtml(String(s == null ? '' : s)); }

  var index = null;
  function create(row) {
    var R = window.spirit.requireScript('spirit/element/row/script.js');
    if (R instanceof Error || typeof (R && R.then) === 'function') R = null;
    var r = row || {};
    index = index || R.index(function () {});
    var el = R.create({
      kind: 'suite',
      key: String(r.key || ''),
      index: index,
      row: r,
      fields: [
        { name: 'run', paint: function () { return ''; } },
        { name: 'suite', paint: function (v) { return esc(window.spirit.requireScript('spirit/element/testicleWords/script.js').name(v.suite)); } },
        { name: 'status', paint: function (v) { return v.status ? '<span class="suite-status" style="color:' + (v.status === 'green' ? '#080' : '#c00') + '">' + esc(v.status) + '</span>' : ''; } },
      ],
      actions: [],
    });
    var button = null;
    var mount = el.mount;
    el.mount = function (hosts) {
      mount(hosts);
      button = null;
      var cell = hosts && hosts.run;
      if (cell && !r.script) cell.innerHTML = '';
      if (cell && r.script) {
        cell.innerHTML = '';
        cell.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('button')) e.stopPropagation(); });
        var made = Promise.all([window.spirit.requireScript('spirit/element/busyButton/script.js'), window.spirit.requireScript('spirit/app/testicle/script.js')]).then(function (got) {
          got.forEach(function (m) { if (m instanceof Error) throw m; });
        }).then(function () {
          if (button !== made) return;
          button = window.spirit.requireScript('spirit/element/busyButton/script.js').create(cell, { label: '🏃‍♂️', title: 'run this suite', className: 'suite-run',
            run: function () { return window.spirit.requireScript('spirit/app/testicle/script.js').run({ script: String(r.script || ''), suite: String(r.suite || '') }); } });
        }, function () {
          if (button === made) button = null;
        });
        button = made;
      }
      return el;
    };
    return el;
  }

  module.exports = { create: create };
}());
