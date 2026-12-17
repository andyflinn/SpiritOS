'use strict';
(function () {
  var made = 0;
  function create(container, options) {
    var o = options || {};
    made += 1;
    var pre = 'slider' + made;
    var min = Number(o.lowest), max = Number(o.highest);
    if (!(max > min)) { min = 0; max = 1; }
    var step = Number(o.step) > 0 ? Number(o.step) : 0.01;
    var fallback = typeof o['default'] === 'number' ? o['default'] : null;
    var value = typeof o.value === 'number' ? o.value : fallback;
    var down = false;
    var bands = Array.isArray(o.names) && Math.floor(min) === min && Math.floor(max) === max ? max - min + 1 : 0;
    var FINE = 1000;
    var track = Array.isArray(o.gradient) && o.gradient.length === 2 ? 'background:linear-gradient(to right,' + o.gradient[0] + ',' + o.gradient[1] + ');' : '';
    container.innerHTML = '<span class="agent-slider">' +
      '<input type="range" id="' + pre + 'range" min="' + (bands ? 0 : min) + '" max="' + (bands ? FINE : max) + '" step="' + (bands ? 1 : step) + '" style="flex:1 1 12em;' + track + '">' +
      '<span id="' + pre + 'words" style="min-width:6em"></span>' +
      '<button type="button" id="' + pre + 'reset">Reset</button></span>';
    var range = container.querySelector('#' + pre + 'range');
    if (window.spirit && typeof window.spirit.requireScript === 'function') {
      window.spirit.requireScript('spirit/type/number/float/script.js');
      Promise.resolve(window.spirit.requireScript('spirit/element/fieldInput/script.js')).then(function (F) { if (F && typeof F.attach === 'function') F.attach(range, 'spirit/type/number/float/script.js'); }, function () {  });
    }
    var words = container.querySelector('#' + pre + 'words');
    var reset = container.querySelector('#' + pre + 'reset');
    function shown(v) { return Array.isArray(o.names) && o.names[v] !== undefined ? String(o.names[v]) : String(v); }
    function bandOf(at) { return bands < 2 ? min : min + Math.round(Number(at) / FINE * (bands - 1)); }
    function placeOf(v) { return bands < 2 ? 0 : Math.round((v - min) / (bands - 1) * FINE); }
    function read() { return bands ? bandOf(range.value) : Number(range.value); }
    function paint() {
      var at = value === null ? (fallback === null ? min : fallback) : value;
      range.value = String(bands ? placeOf(at) : at);
      words.textContent = value === null ? String(o.noneText || '') : shown(value);
    }
    range.addEventListener('pointerdown', function () { down = true; });
    range.addEventListener('input', function () { value = read(); words.textContent = shown(value); });
    range.addEventListener('change', function () {
      down = false;
      value = read();
      paint();
      if (typeof o.change === 'function') o.change(value);
    });
    reset.addEventListener('click', function () {
      value = fallback;
      paint();
      if (typeof o.change === 'function') o.change(value);
    });
    paint();
    return {
      value: function () { return value; },
      set: function (v) { value = typeof v === 'number' ? v : null; paint(); },
      reset: function () { value = fallback; paint(); },
      dragging: function () { return down; },
      destroy: function () { container.innerHTML = ''; },
    };
  }
  module.exports = { create: create };
}());
