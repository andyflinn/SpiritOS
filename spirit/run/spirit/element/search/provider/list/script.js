'use strict';
// spirit/run/spirit/element/search/provider/list/script.js
// THE PROVIDER LIST (goal/G49.47, box v19; the fields as proposed in its chat, Q3): in a pane, a one-row form that adds a
// provider, and the providers below, each a row (../row/script.js) whose press opens its detail (../detail/script.js) over the
// list; as a dropdown, the providers by icon and label, one to pick (goal/G49.48).
//
//   create(container, { face, open, placeholder, all, pick }) -> { refresh(), destroy() }
//
// A VIEW OF THE NODE'S PROVIDERS: spirit.provider.search seats its rows, and the node's stream keeps them current through the
// branch's client.
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/provider/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var BRANCH = 'spirit/provider/script.js';
  // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13).
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/glyph/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/type/string/URL/script.js'); }
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/provider/row/script.js', 'spirit/element/search/provider/detail/script.js',
    'spirit/element/panel/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/fieldInput/script.js', 'spirit/element/search/icon/script.js', 'spirit/provider/offer/script.js', BRANCH]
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
  function searched(args) {
    return ANSWER[BRANCH].search({ text: String((args && args.text) || '').trim() }).then(function (got) {
      return { status: 200, body: { ok: true, items: (got && got.items) || [], more: !!(got && got.more) } };
    });
  }
  // THE HIDDEN API FILTER (goal/G49.48, box v10; Andy: "a search/select for an api provider would have 2 filters (dropdowns)
  // that could be hidden or not"): with ofApi, only the providers that serve that api, as the pairing rows of it name them,
  // read from the node with each search.
  function serving(ofApi) {
    var ids = {};
    return {
      search: function (args) {
        return Promise.all([searched(args), ANSWER['spirit/provider/offer/script.js'].search({ text: '', api: ofApi })]).then(function (got) {
          ids = {};
          ((got[1] && got[1].items) || []).forEach(function (i) { try { ids[JSON.parse(i.label).provider] = true; } catch (e) { /* no row */ } });
          got[0].body.items = got[0].body.items.filter(function (i) { return ids[String(i.key)]; });
          return got[0];
        });
      },
      filters: [{ name: 'api', when: function () { return false; }, test: function (r) { return r && ids[String(r.id || r.key)] ? 1 : 0; } }],
    };
  }
  // THE DROPDOWN: the same providers, picked, nothing edited.
  function drop(container, o) {
    var mine = o.ofApi ? serving(String(o.ofApi)) : { search: searched, filters: [] };
    var list = ANSWER['spirit/element/search/script.js'].create(container, {
      search: mine.search, filters: mine.filters, data: ANSWER[BRANCH].client.handle('rows'), branch: BRANCH, verb: 'search',
      args: function (text) { return { text: text }; },
      face: 'dropdown', placeholder: o.placeholder || 'choose a provider…', all: o.all,
      columns: [{ field: 'icon', label: '' }, { field: 'label', label: 'Provider', sort: 'text' }],
      name: function (row) { return row ? (row.icon ? row.icon + ' ' : '') + String(row.label || '') : ''; },
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
      empty: '(no providers)',
    });
    list.refresh();
    return { refresh: function () { list.refresh(); }, destroy: function () { list.destroy(); container.innerHTML = ''; } };
  }
  function mount(container, o) {
    if (o.face === 'dropdown') return drop(container, o);
    container.innerHTML = '<div data-providers="list" class="fill" style="overflow:hidden"></div>';
    var box = container.firstElementChild;
    var stack = typeof o.open === 'function' ? null : ANSWER['spirit/element/panel/script.js'].create(container, box);
    var openOver = typeof o.open === 'function' ? o.open : function (k, spec) { return stack.open(k, spec); };
    var form = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '➕', button: 'Add', press: function () { return add(); } });
    function field(placeholder, size) {
      var input = document.createElement('input');
      input.type = 'text';
      input.placeholder = placeholder;
      input.size = size;
      form.span.appendChild(input);
      return input;
    }
    var icon = iconPick(form.span);
    var label = field('label', 16);
    ANSWER['spirit/element/fieldInput/script.js'].attach(label, 'spirit/type/string/label/script.js');
    var url = field('url, such as http://127.0.0.1:8888/v1', 30);
    ANSWER['spirit/element/fieldInput/script.js'].attach(url, 'spirit/type/string/URL/script.js');
    var said = document.createElement('div');
    said.className = 'job-manifest-note';
    said.style.overflow = 'hidden';
    box.appendChild(said);
    var listBox = document.createElement('div');
    listBox.className = 'fill';
    listBox.style.overflow = 'hidden';
    box.appendChild(listBox);

    function add() {
      said.textContent = '';
      return ANSWER[BRANCH].add({ icon: icon.value(), label: label.value, url: url.value }).then(function () {
        icon.clear(); label.value = ''; url.value = '';
        list.refresh();
      }, function (e) { said.textContent = reason(e); });
    }
    function openOne(row) {
      var id = String((row && row.id) || '');
      if (!id) return;
      var layer = null;
      Promise.resolve(openOver('provider/' + id, { icon: String(row.icon || '🔌'), label: String(row.label || ''), fill: function (host) {
        return ANSWER['spirit/element/search/provider/detail/script.js'].create(host, {
          id: id, open: openOver,
          title: function (t) { if (layer) layer.set(t); },
          close: function () { if (layer) layer.hide(); },
        });
      } })).then(function (l) { layer = l; });
    }
    var list = ANSWER['spirit/element/search/script.js'].create(listBox, {
      search: searched,
      data: ANSWER[BRANCH].client.handle('rows'),
      branch: BRANCH,
      verb: 'search',
      args: function (text) { return { text: text }; },
      // A MARK ITS MOUNTER GIVES (goal/G49.54; Andy: "the search.provider:pane should also show the mark"): mark(row) is the words of a column of its own,
      // first in the row, and a pane given none has no such column.
      columns: (typeof o.mark === 'function' ? [{ field: 'mark', label: '', show: o.mark }] : []).concat([
        { field: 'icon', label: '' },
        { field: 'label', label: 'Provider', sort: 'text' },
        { field: 'url', label: 'Url', sort: 'text' },
        { field: 'unusable', label: '' },
      ]),
      element: function (row) { return ANSWER['spirit/element/search/provider/row/script.js'].create(row, typeof o.mark === 'function' ? o.mark : undefined); },
      details: openOne,
      empty: '(no providers)',
    });
    list.refresh();
    return { refresh: function () { list.refresh(); }, destroy: function () { icon.destroy(); list.destroy(); if (stack) stack.destroy(); container.innerHTML = ''; } };
  }

  function create(container, options) {
    var gone = false;
    var made = null;
    parts.then(function () { if (!gone) made = mount(container, options || {}); }, function () { container.textContent = 'Providers could not be loaded.'; });
    return { refresh: function () { if (made) made.refresh(); }, destroy: function () { gone = true; if (made) made.destroy(); made = null; container.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
