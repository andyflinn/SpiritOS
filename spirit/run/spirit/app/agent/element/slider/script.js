'use strict';
// spirit/run/spirit/app/agent/element/slider/script.js
// THE SLIDER (goal/G49.51, box v17, point 12; Andy: "a generic slider input that configures min and max and shows the
// corresponding numeric value, with optional color gradient along the range", "min, max AND default"): a horizontal slider over a
// range of numbers, the number beside it. The probability slider (../probability/slider) is a separate element and is not this one.
//   spirit.element.slider.create(container, { lowest, highest, step, value, default, noneText, gradient, change })
//     -> { value(), set(v), reset(), dragging(), destroy() }
//   lowest, highest   the ends of the range; the slider's ends are exactly these numbers
//   step           the least change, 0.01 when none is given
//   value          the number it opens on, when it is not on its default
//   default        the value it opens on and a reset returns to: a number, or null for none
//   noneText       the words shown in place of the number while the value is none
//   names          optional list of words, one for each whole value from 0: the words shown in place of the number (goal/G49.54: an effort's names)
//   gradient       optional [from, to], two CSS colours the track runs between
//   change         called with the value once the user lets go of the slider or presses reset; the slider changes nothing else by itself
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
    var track = Array.isArray(o.gradient) && o.gradient.length === 2 ? 'background:linear-gradient(to right,' + o.gradient[0] + ',' + o.gradient[1] + ');' : '';
    container.innerHTML = '<span style="display:inline-flex;align-items:center;gap:0.6em">' +
      '<input type="range" id="' + pre + 'range" min="' + min + '" max="' + max + '" step="' + step + '" style="flex:1 1 12em;' + track + '">' +
      '<span id="' + pre + 'words" style="min-width:6em"></span>' +
      '<button type="button" id="' + pre + 'reset">Reset</button></span>';
    var range = container.querySelector('#' + pre + 'range');
    // ITS FIELD'S TYPE, REQUIRED HERE BY ITS FULL PATH (goal/G49.13): the range is a number, handed to fieldInput with its type's file.
    if (window.spirit && typeof window.spirit.requireScript === 'function') {
      window.spirit.requireScript('spirit/type/number/float/script.js');
      Promise.resolve(window.spirit.requireScript('spirit/element/fieldInput/script.js')).then(function (F) { if (F && typeof F.attach === 'function') F.attach(range, 'spirit/type/number/float/script.js'); }, function () { /* the range stands unheld */ });
    }
    var words = container.querySelector('#' + pre + 'words');
    var reset = container.querySelector('#' + pre + 'reset');
    function shown(v) { return Array.isArray(o.names) && o.names[v] !== undefined ? String(o.names[v]) : String(v); }
    function paint() {
      range.value = String(value === null ? (fallback === null ? min : fallback) : value);
      words.textContent = value === null ? String(o.noneText || '') : shown(value);
    }
    range.addEventListener('pointerdown', function () { down = true; });
    range.addEventListener('input', function () { value = Number(range.value); words.textContent = shown(value); });
    range.addEventListener('change', function () {
      down = false;
      value = Number(range.value);
      paint();
      if (typeof o.change === 'function') o.change(value);
    });
    reset.addEventListener('click', function () {
      value = fallback;
      paint();
      if (typeof o.change === 'function') o.change(value);
    });
    paint();
    // What it hands out, as the loader places it (goal/G49.16: an object holding its functions).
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
