'use strict';
// spirit/run/spirit/element/search/provider/offer/list/script.js
// A PROVIDER'S PAIRINGS (goal/G49.47, box v19; the fields as proposed in its chat, Q3): a one-row form that adds one, for the one
// api of this item, and the pairings below, each a row (../row/script.js) whose press opens its detail (../detail/script.js).
//
//   create(host, { provider, open }) -> { destroy() }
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
  var API = 'spirit/api/openaiChat';
  // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13).
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/glyph/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/type/string/description/script.js'); window.spirit.requireScript('spirit/type/number/float/script.js'); }
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/provider/offer/row/script.js', 'spirit/element/search/provider/offer/detail/script.js',
    'spirit/element/panel/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/fieldInput/script.js', 'spirit/element/search/icon/script.js', BRANCH]
    .map(function (p) { return keepAnswer(p); }).concat([Promise.resolve(window.spirit.readyPromise)]));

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
    var provider = String(o.provider || '');
    host.innerHTML = '<div data-offers="list" class="fill" style="overflow:hidden"></div>';
    var box = host.firstElementChild;
    var stack = typeof o.open === 'function' ? null : ANSWER['spirit/element/panel/script.js'].create(host, box);
    var openOver = typeof o.open === 'function' ? o.open : function (k, spec) { return stack.open(k, spec); };
    var form = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '➕', button: 'Add', press: function () { return add(); } });
    var named = document.createElement('span');
    named.textContent = API;
    form.span.appendChild(named);
    function field(placeholder, size) {
      var input = document.createElement('input');
      input.type = 'text';
      input.placeholder = placeholder;
      input.size = size;
      input.maxLength = 128;
      form.span.appendChild(input);
      return input;
    }
    var icon = iconPick(form.span);
    var label = field('label', 14);
    ANSWER['spirit/element/fieldInput/script.js'].attach(label, 'spirit/type/string/label/script.js');
    var model = field('model', 20);
    ANSWER['spirit/element/fieldInput/script.js'].attach(model, 'spirit/type/string/description/script.js');
    var priceIn = field('price in', 8);
    ANSWER['spirit/element/fieldInput/script.js'].attach(priceIn, 'spirit/type/number/float/script.js');
    var priceOut = field('price out', 8);
    ANSWER['spirit/element/fieldInput/script.js'].attach(priceOut, 'spirit/type/number/float/script.js');
    var said = document.createElement('div');
    said.className = 'job-manifest-note';
    said.style.overflow = 'hidden';
    box.appendChild(said);
    var listBox = document.createElement('div');
    listBox.className = 'fill';
    listBox.style.overflow = 'hidden';
    box.appendChild(listBox);
    function say(e) { said.textContent = e ? reason(e) : ''; }

    function add() {
      say(null);
      return ANSWER[BRANCH].add({ api: API, provider: provider, icon: icon.value(), label: label.value,
        settings: { model: model.value, priceIn: Number(priceIn.value || 0), priceOut: Number(priceOut.value || 0) } }).then(function () {
        icon.clear();
        [label, model, priceIn, priceOut].forEach(function (i) { i.value = ''; });
        list.refresh();
      }, say);
    }
    function search(args) {
      return ANSWER[BRANCH].search({ text: String((args && args.text) || '').trim(), provider: provider }).then(function (got) {
        return { status: 200, body: { ok: true, items: (got && got.items) || [], more: !!(got && got.more) } };
      });
    }
    function openOne(row) {
      var id = String((row && row.id) || '');
      if (!id) return;
      var layer = null;
      Promise.resolve(openOver('offer/' + id, { icon: String(row.icon || '🔗'), label: String(row.label || ''), fill: function (into) {
        return ANSWER['spirit/element/search/provider/offer/detail/script.js'].create(into, {
          id: id,
          title: function (t) { if (layer) layer.set(t); },
          close: function () { if (layer) layer.hide(); },
        });
      } })).then(function (l) { layer = l; });
    }
    var list = ANSWER['spirit/element/search/script.js'].create(listBox, {
      search: search,
      data: ANSWER[BRANCH].client.handle('rows'),
      branch: BRANCH,
      verb: 'search',
      args: function (text) { return { text: text }; },
      columns: [
        { field: 'icon', label: '' },
        { field: 'label', label: 'Pairing', sort: 'text' },
        { field: 'api', label: 'Api', sort: 'text' },
        { field: 'model', label: 'Model' },
        { field: 'priceIn', label: 'In' },
        { field: 'priceOut', label: 'Out' },
        { field: 'default', label: 'Default' },
        { field: 'spent', label: 'Spent', sort: 'number' },
        { field: 'delete', label: '' },
      ],
      // The view holds every pairing the page knows: this list shows its own provider's.
      filters: [{ name: 'provider', when: function () { return false; }, test: function (r) { return r && r.provider === provider ? 1 : 0; } }],
      element: function (row) { return ANSWER['spirit/element/search/provider/offer/row/script.js'].create(row, { say: say }); },
      details: openOne,
      empty: '(no pairings)',
    });
    list.refresh();
    return { destroy: function () { icon.destroy(); list.destroy(); if (stack) stack.destroy(); host.innerHTML = ''; } };
  }

  function create(host, options) {
    var gone = false;
    var made = null;
    parts.then(function () { if (!gone) made = mount(host, options || {}); }, function () { host.textContent = 'Pairings could not be loaded.'; });
    return { destroy: function () { gone = true; if (made) made.destroy(); made = null; host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
