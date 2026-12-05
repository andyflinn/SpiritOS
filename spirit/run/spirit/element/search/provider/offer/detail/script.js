'use strict';
// spirit/run/spirit/element/search/provider/offer/detail/script.js
// ONE PAIRING, EDITED (goal/G49.47, box v19; Q3): icon, label, model and the two prices, each saved when it is left; the api,
// what was spent and since when, shown only.
//
//   create(host, { id, title, close }) -> { destroy() }
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/provider/offer/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var BRANCH = 'spirit/provider/offer/script.js';
  // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13).
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/glyph/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/type/string/description/script.js'); window.spirit.requireScript('spirit/type/number/float/script.js'); }
  var parts = Promise.all(['spirit/element/fieldInput/script.js', 'spirit/element/search/icon/script.js', BRANCH].map(function (p) { return keepAnswer(p); }).concat([Promise.resolve(window.spirit.readyPromise)]));
  function line(box, words, node) {
    var l = document.createElement('div');
    l.className = 'fact';
    var s = document.createElement('span');
    s.className = 'fact-label';
    s.textContent = words;
    l.appendChild(s);
    l.appendChild(node);
    box.appendChild(l);
    return node;
  }
  function note(box) {
    var n = document.createElement('div');
    n.className = 'job-manifest-note';
    n.style.overflow = 'hidden';
    box.appendChild(n);
    return n;
  }

  // THE ICON IS CHOSEN WITH THE ICON PICKER, spirit/element/search/icon/script.js (goal/G49.47; Andy: "you give me an icon
  // input without an icon picker????????????"). The picker takes no value after it is made, so another value makes it anew.
  function iconPick(host, changed) {
    var at = document.createElement('span');
    host.appendChild(at);
    var picker = null;
    var held = '';
    function make(v) {
      if (picker) picker.destroy();
      held = String(v || '');
      picker = ANSWER['spirit/element/search/icon/script.js'].create(at, { value: held, placeholder: 'icon' });
      picker.addEventListener('change', function () { held = String(picker.value || ''); if (changed) changed(held); });
    }
    make('');
    return { value: function () { return held; }, show: function (v) { if (String(v || '') !== held) make(v); }, clear: function () { make(''); }, destroy: function () { if (picker) picker.destroy(); picker = null; } };
  }
  // A REFUSAL IN THE NODE'S OWN REASON (goal/G49.47): the catalogue's words for bad-request, "text required", say nothing.
  function reason(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && (e.message || e.refusal)) || 'not done'); }
  function mount(host, o) {
    var id = String(o.id || '');
    host.innerHTML = '<div data-offer="detail" class="fill" style="overflow:auto"></div>';
    var box = host.firstElementChild;
    var S = ANSWER[BRANCH];
    var held = {};
    var inputs = {};
    function why(e) { return reason(e); }
    function save(change) {
      said.textContent = '';
      return S.set(Object.assign({ id: id }, change)).then(read, function (e) { said.textContent = why(e); });
    }
    function field(name, words) {
      var input = document.createElement('input');
      input.type = 'text';
      input.size = 30;
      input.maxLength = 128;
      inputs[name] = line(box, words, input);
      return input;
    }
    function own(input, name) { input.addEventListener('change', function () { var change = {}; change[name] = input.value; save(change); }); }
    function setting(input, name, number) {
      input.addEventListener('change', function () {
        var s = Object.assign({}, held.settings);
        s[name] = number ? Number(input.value || 0) : input.value;
        save({ settings: s });
      });
    }
    var icon = iconPick(line(box, 'Icon', document.createElement('div')), function (v) { save({ icon: v }); });
    var labelIn = field('label', 'Label');
    ANSWER['spirit/element/fieldInput/script.js'].attach(labelIn, 'spirit/type/string/label/script.js');
    own(labelIn, 'label');
    var modelIn = field('model', 'Model');
    ANSWER['spirit/element/fieldInput/script.js'].attach(modelIn, 'spirit/type/string/description/script.js');
    setting(modelIn, 'model', false);
    var inIn = field('priceIn', 'Price in, per million');
    ANSWER['spirit/element/fieldInput/script.js'].attach(inIn, 'spirit/type/number/float/script.js');
    setting(inIn, 'priceIn', true);
    var outIn = field('priceOut', 'Price out, per million');
    ANSWER['spirit/element/fieldInput/script.js'].attach(outIn, 'spirit/type/number/float/script.js');
    setting(outIn, 'priceOut', true);
    var api = line(box, 'Api', document.createElement('span'));
    var spent = line(box, 'Spent', document.createElement('span'));
    var since = line(box, 'Since', document.createElement('span'));
    var said = note(box);
    function show(r) {
      held = r;
      icon.show(r.icon);
      var s = r.settings || {};
      var v = { icon: r.icon, label: r.label, model: s.model, priceIn: s.priceIn, priceOut: s.priceOut };
      Object.keys(inputs).forEach(function (k) { if (document.activeElement !== inputs[k]) inputs[k].value = v[k] == null ? '' : String(v[k]); });
      api.textContent = String(r.api || '');
      spent.textContent = (Number(r.spent) || 0).toFixed(4);
      since.textContent = String(r.spentSince || '');
      if (typeof o.title === 'function') o.title({ icon: String(r.icon || ''), label: String(r.label || '') });
    }
    function read() { return S.get({ id: id }).then(show, function (e) { said.textContent = why(e); }); }
    var off = S.client.watch(function (k, v) {
      if (String(k) !== id) return;
      if (v) show(v); else if (typeof o.close === 'function') o.close();
    });
    read();
    return { destroy: function () { if (off) off(); icon.destroy(); host.innerHTML = ''; } };
  }

  function create(host, options) {
    var gone = false;
    var made = null;
    parts.then(function () { if (!gone) made = mount(host, options || {}); });
    return { destroy: function () { gone = true; if (made) made.destroy(); made = null; host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
