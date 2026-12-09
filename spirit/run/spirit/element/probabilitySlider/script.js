'use strict';
(function () {
  var STEP = 0.01;
  function clamp(v) { var n = Number(v); return n >= 0 && n <= 1 ? n : 0; }
  var made = 0;
  function create(container, options) {
    var o = options || {};
    made += 1;
    var pre = 'probabilitySlider' + made;
    var value = clamp(o.value);
    var down = false;
    container.innerHTML = '<span class="agent-slider">' +
      '<input type="range" id="' + pre + 'range" min="0" max="1" step="' + STEP + '" value="' + value + '" style="flex:1 1 12em">' +
      '<span id="' + pre + 'words" style="min-width:4em"></span></span>';
    var range = container.querySelector('#' + pre + 'range');
    if (window.spirit && typeof window.spirit.requireScript === 'function') {
      window.spirit.requireScript('spirit/type/number/probability/script.js');
      Promise.resolve(window.spirit.requireScript('spirit/element/fieldInput/script.js')).then(function (F) { if (F && typeof F.attach === 'function') F.attach(range, 'spirit/type/number/probability/script.js'); }, function () {  });
    }
    var words = container.querySelector('#' + pre + 'words');
    function say(v) {
      if (v === 0 && typeof o.never === 'string' && o.never) return o.never;
      if (v === 1 && typeof o.always === 'string' && o.always) return o.always;
      return String(v);
    }
    function paint() { words.textContent = say(value); }
    function read() { value = clamp(range.value); }
    range.addEventListener('pointerdown', function () { down = true; });
    range.addEventListener('input', function () { read(); paint(); });
    range.addEventListener('change', function () {
      down = false;
      read();
      paint();
      if (typeof o.change === 'function') o.change(value);
    });
    paint();
    return {
      value: function () { return value; },
      set: function (v) { value = clamp(v); range.value = String(value); paint(); },
      dragging: function () { return down; },
      destroy: function () { container.innerHTML = ''; },
    };
  }
  module.exports = { create: create };
}());
