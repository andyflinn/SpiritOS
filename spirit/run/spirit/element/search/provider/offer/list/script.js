'use strict';
// spirit/run/spirit/element/search/provider/offer/list/script.js
// THE PAIRING LIST (goal/G49.47, box v19; the fields as proposed in its chat, Q3): in a pane, the pairings, each a row
// (../row/script.js) whose press opens its detail (../detail/script.js), and, for one provider's, a one-row form that adds one;
// as a dropdown, the pairings by icon and label, one to pick (goal/G49.48).
//
// ITS FILTERS ARE THE MOUNTER'S AND UNSEEN (goal/G49.48; Andy: "where a hidden api-filter can be set"): with ofApi or provider
// given, the node is asked for those alone, and of the pairings the page holds only those are offered.
//
// THE TWO FILTERS A MOUNTER DOES NOT SET ARE THE USER'S (goal/G49.48, box v13 point 12; Andy: "a search/select for an api
// provider would have 2 filters (dropdowns) that could be hidden or not - api-path - provider"): without ofApi a dropdown of
// the api paths, without provider a dropdown of the providers, each in the search's selector row, nothing picked being all.
//
//   create(host, { ofApi, provider, face, open, placeholder, all, pick }) -> { refresh(), destroy() }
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
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/glyph/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); }
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/provider/offer/row/script.js', 'spirit/element/search/provider/offer/detail/script.js',
    'spirit/element/panel/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/fieldInput/script.js', 'spirit/element/search/icon/script.js', 'spirit/element/search/provider/script.js', BRANCH]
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
  // The mounter's filters, as the list's source, its view's filter and no button (when: never).
  function narrowed(o) {
    var api = String(o.ofApi || '');
    var provider = String(o.provider || '');
    return {
      search: function (args) {
        var ask = { text: String((args && args.text) || '').trim() };
        if (api) ask.api = api;
        if (provider) ask.provider = provider;
        return ANSWER[BRANCH].search(ask).then(function (got) {
          return { status: 200, body: { ok: true, items: (got && got.items) || [], more: !!(got && got.more) } };
        });
      },
      filters: api || provider ? [{ name: 'mounter', when: function () { return false; }, test: function (r) { return r && (!api || r.api === api) && (!provider || r.provider === provider) ? 1 : 0; } }] : [],
    };
  }
  // THE USER'S FILTERS, one for each the mounter did not set: { selectors, destroy() }, as the shared search takes them.
  function usersFilters(o) {
    var selectors = [];
    var made = [];
    if (!o.ofApi) {
      var holder = document.createElement('span');
      holder.value = '';
      var handle = ANSWER[BRANCH].client.handle('rows');
      // One row for each api path: the first pairing, by its id, that names it.
      function firstOfItsApi(r) {
        var mine = String(r.id || r.key);
        return handle.rows().every(function (x) { return x.api !== r.api || String(x.id || x.key) >= mine; }) ? 1 : 0;
      }
      var apis = ANSWER['spirit/element/search/script.js'].create(holder, {
        // The api paths the pairing rows name, each once: a view of the pairings, one of each api shown.
        search: narrowed({}).search, data: handle, branch: BRANCH, verb: 'search', args: function (text) { return { text: text }; },
        filters: [{ name: 'once', when: function () { return false; }, test: function (r) { return r && r.api ? firstOfItsApi(r) : 0; } }],
        face: 'dropdown', placeholder: 'all apis', all: 'all apis',
        columns: [{ field: 'api', label: 'Api', sort: 'text' }],
        name: function (row) { return row ? String(row.api || '') : ''; },
        pick: function (row) { holder.value = row ? String(row.api || '') : ''; holder.dispatchEvent(new Event('change', { bubbles: false })); },
        empty: '(no apis)',
      });
      apis.refresh();
      made.push(apis);
      selectors.push({ name: 'api', element: holder, test: function (r) { return r && (!holder.value || r.api === holder.value) ? 1 : 0; } });
    }
    if (!o.provider) {
      var root = ANSWER['spirit/element/search/provider/script.js'].create(document.createElement('span'), { placeholder: 'all providers', all: 'all providers', ofApi: o.ofApi });
      made.push(root);
      selectors.push({ name: 'provider', element: root, test: function (r) { return r && (!root.value || r.provider === root.value) ? 1 : 0; } });
    }
    return { selectors: selectors, destroy: function () { made.forEach(function (m) { m.destroy(); }); } };
  }
  // THE DROPDOWN: the same pairings, picked, nothing edited.
  function drop(host, o) {
    var mine = narrowed(o);
    var theirs = usersFilters(o);
    var list = ANSWER['spirit/element/search/script.js'].create(host, {
      search: mine.search, filters: mine.filters, selectors: theirs.selectors, data: ANSWER[BRANCH].client.handle('rows'), branch: BRANCH, verb: 'search',
      args: function (text) { return { text: text }; },
      face: 'dropdown', placeholder: o.placeholder || 'choose a pairing…', all: o.all,
      columns: [{ field: 'icon', label: '' }, { field: 'label', label: 'Pairing', sort: 'text' }],
      name: function (row) { return row ? (row.icon ? row.icon + ' ' : '') + String(row.label || '') : ''; },
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
      empty: '(no pairings)',
    });
    list.refresh();
    return { refresh: function () { list.refresh(); }, destroy: function () { list.destroy(); theirs.destroy(); host.innerHTML = ''; } };
  }
  function mount(host, o) {
    if (o.face === 'dropdown') return drop(host, o);
    var provider = String(o.provider || '');
    var api = String(o.ofApi || API);
    var mine = narrowed(o);
    var theirs = usersFilters(o);
    host.innerHTML = '<div data-offers="list" class="fill" style="overflow:hidden"></div>';
    var box = host.firstElementChild;
    var stack = typeof o.open === 'function' ? null : ANSWER['spirit/element/panel/script.js'].create(host, box);
    var openOver = typeof o.open === 'function' ? o.open : function (k, spec) { return stack.open(k, spec); };
    var form = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '➕', button: 'Add', press: function () { return add(); } });
    var named = document.createElement('span');
    named.textContent = api;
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
    var said = document.createElement('div');
    said.className = 'job-manifest-note';
    said.style.overflow = 'hidden';
    box.appendChild(said);
    var listBox = document.createElement('div');
    listBox.className = 'fill';
    listBox.style.overflow = 'hidden';
    box.appendChild(listBox);
    function say(e) { said.textContent = e ? reason(e) : ''; }
    // A PAIRING IS ADDED FOR A PROVIDER: a pane of no one provider has no form.
    if (!provider) form.root.style.display = 'none';

    function add() {
      say(null);
      return ANSWER[BRANCH].add({ api: api, provider: provider, icon: icon.value(), label: label.value }).then(function () {
        icon.clear();
        label.value = '';
        list.refresh();
      }, say);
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
      search: mine.search,
      data: ANSWER[BRANCH].client.handle('rows'),
      branch: BRANCH,
      verb: 'search',
      args: function (text) { return { text: text }; },
      columns: [
        { field: 'icon', label: '' },
        { field: 'label', label: 'Pairing', sort: 'text' },
        { field: 'api', label: 'Api', sort: 'text' },
        { field: 'default', label: 'Default' },
        { field: 'delete', label: '' },
      ],
      // The view holds every pairing the page knows: this list shows the mounter's.
      filters: mine.filters,
      selectors: theirs.selectors,
      element: function (row) { return ANSWER['spirit/element/search/provider/offer/row/script.js'].create(row, { say: say }); },
      details: openOne,
      empty: '(no pairings)',
    });
    list.refresh();
    return { refresh: function () { list.refresh(); }, destroy: function () { icon.destroy(); list.destroy(); theirs.destroy(); if (stack) stack.destroy(); host.innerHTML = ''; } };
  }

  function create(host, options) {
    var gone = false;
    var made = null;
    parts.then(function () { if (!gone) made = mount(host, options || {}); }, function () { host.textContent = 'Pairings could not be loaded.'; });
    return { refresh: function () { if (made) made.refresh(); }, destroy: function () { gone = true; if (made) made.destroy(); made = null; host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
