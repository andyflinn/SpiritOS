'use strict';
// spirit/run/spirit/app/agent/element/probabilitySlider/script.js
// THE PROBABILITY SLIDER (goal/G49.51, box v15, point 9; Andy: "useProbability is a horizontal probability slider element
// (spirit/element/probability/slider)", "the probability slider can be configured to assign an optional \"string\" to 0 and 1,
// replacing the displayed number"): a horizontal slider for a probability, a number from 0 to 1 (spirit.type.number.probability),
// its number beside it.
//   spirit.element.probability.slider.create(container, { value, never, always, change }) -> { value(), set(v), dragging(), destroy() }
//   value    the probability it opens on, 0 when none
//   never    an optional text shown in place of the number at 0 (the model row gives "never")
//   always   an optional text shown in place of the number at 1 (the model row gives "always")
//   change   called with the value once the user lets go of the slider; the slider changes nothing else by itself
// IT REACHES EXACTLY 0 AND EXACTLY 1 (wsl-claude, on box v12: a drag landing on 0.02 would quietly let a model work): its
// step is 0.01, so its two ends are the numbers 0 and 1, and the number beside it is the value as it is.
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
    container.innerHTML = '<span style="display:inline-flex;align-items:center;gap:0.6em">' +
      '<input type="range" id="' + pre + 'range" min="0" max="1" step="' + STEP + '" value="' + value + '" style="flex:1 1 12em">' +
      '<span id="' + pre + 'words" style="min-width:4em"></span></span>';
    var range = container.querySelector('#' + pre + 'range');
    // ITS FIELD'S TYPE, REQUIRED HERE BY ITS FULL PATH (goal/G49.13): the range is a number, handed to fieldInput with its type's file.
    if (window.spirit && typeof window.spirit.requireScript === 'function') {
      window.spirit.requireScript('spirit/type/number/probability/script.js');
      Promise.resolve(window.spirit.requireScript('spirit/element/fieldInput/script.js')).then(function (F) { if (F && typeof F.attach === 'function') F.attach(range, 'spirit/type/number/probability/script.js'); }, function () { /* the range stands unheld */ });
    }
    var words = container.querySelector('#' + pre + 'words');
    // What is said beside the slider for one value: its own text at an end that has one, else the number.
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
    // What it hands out, as the loader places it (goal/G49.16: an object holding its functions).
    return {
      value: function () { return value; },
      set: function (v) { value = clamp(v); range.value = String(value); paint(); },
      dragging: function () { return down; },
      destroy: function () { container.innerHTML = ''; },
    };
  }
  module.exports = { create: create };
}());
