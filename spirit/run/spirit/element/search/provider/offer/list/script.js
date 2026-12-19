'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/provider/offer/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var BRANCH = 'spirit/provider/offer/script.js';
  var API = 'spirit/api/openaichat';
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/glyph/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); }
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/provider/offer/row/script.js', 'spirit/element/search/provider/offer/detail/script.js',
    'spirit/element/panel/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/fieldInput/script.js', 'spirit/element/search/icon/script.js', 'spirit/element/search/provider/script.js', BRANCH]
    .map(function (p) { return window.spirit.requireScript(p); }).concat([Promise.resolve(window.spirit.readyPromise)])).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });

  function iconPick(host, changed) {
    var at = document.createElement('span');
    host.appendChild(at);
    var picker = null;
    var held = '';
    function make(v) {
      if (picker) picker.destroy();
      held = String(v || '');
      picker = window.spirit.requireScript('spirit/element/search/icon/script.js').create(at, { value: held, placeholder: 'icon' });
      picker.addEventListener('change', function () { held = String(picker.value || ''); if (changed) changed(held); });
    }
    make('');
    return { value: function () { return held; }, show: function (v) { if (String(v || '') !== held) make(v); }, clear: function () { make(''); }, destroy: function () { if (picker) picker.destroy(); picker = null; } };
  }
  function reason(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && (e.message || e.refusal)) || 'not done'); }
  function narrowed(o) {
    var api = String(o.ofApi || '');
    var provider = String(o.provider || '');
    return {
      search: function (args) {
        var ask = { text: String((args && args.text) || '').trim() };
        if (api) ask.api = api;
        if (provider) ask.provider = provider;
        return window.spirit.requireScript(BRANCH).search(ask).then(function (got) {
          return { status: 200, body: { items: (got && got.items) || [], more: !!(got && got.more) } };
        });
      },
      filters: api || provider ? [{ name: 'mounter', when: function () { return false; }, test: function (r) { return r && (!api || r.api === api) && (!provider || r.provider === provider) ? 1 : 0; } }] : [],
    };
  }
  function usersFilters(o) {
    var selectors = [];
    var made = [];
    if (!o.ofApi) {
      var holder = document.createElement('span');
      holder.value = '';
      var handle = window.spirit.requireScript(BRANCH).client.handle('rows');
      function firstOfItsApi(r) {
        var mine = String(r.id || r.key);
        return handle.rows().every(function (x) { return x.api !== r.api || String(x.id || x.key) >= mine; }) ? 1 : 0;
      }
      var apis = window.spirit.requireScript('spirit/element/search/script.js').create(holder, {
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
      var root = window.spirit.requireScript('spirit/element/search/provider/script.js').create(document.createElement('span'), { placeholder: 'all providers', all: 'all providers', ofApi: o.ofApi });
      made.push(root);
      selectors.push({ name: 'provider', element: root, test: function (r) { return r && (!root.value || r.provider === root.value) ? 1 : 0; } });
    }
    return { selectors: selectors, destroy: function () { made.forEach(function (m) { m.destroy(); }); } };
  }
  function drop(host, o) {
    var mine = narrowed(o);
    var theirs = usersFilters(o);
    var list = window.spirit.requireScript('spirit/element/search/script.js').create(host, {
      search: mine.search, filters: mine.filters, selectors: theirs.selectors, data: window.spirit.requireScript(BRANCH).client.handle('rows'), branch: BRANCH, verb: 'search',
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
    var stack = typeof o.open === 'function' ? null : window.spirit.requireScript('spirit/element/panel/script.js').create(host, box);
    var openOver = typeof o.open === 'function' ? o.open : function (k, spec) { return stack.open(k, spec); };
    var form = window.spirit.requireScript('spirit/element/rowForm/script.js').create(box, { icon: '➕', button: 'Add', press: function () { return add(); } });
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
    window.spirit.requireScript('spirit/element/fieldInput/script.js').attach(label, 'spirit/type/string/label/script.js');
    var said = document.createElement('div');
    said.className = 'job-manifest-note';
    said.style.overflow = 'hidden';
    box.appendChild(said);
    var listBox = document.createElement('div');
    listBox.className = 'fill';
    listBox.style.overflow = 'hidden';
    box.appendChild(listBox);
    function say(e) { said.textContent = e ? reason(e) : ''; }
    if (!provider) form.root.style.display = 'none';

    function add() {
      say(null);
      return window.spirit.requireScript(BRANCH).add({ api: api, provider: provider, icon: icon.value(), label: label.value }).then(function () {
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
        return window.spirit.requireScript('spirit/element/search/provider/offer/detail/script.js').create(into, {
          id: id,
          title: function (t) { if (layer) layer.set(t); },
          close: function () { if (layer) layer.hide(); },
        });
      } })).then(function (l) { layer = l; });
    }
    var list = window.spirit.requireScript('spirit/element/search/script.js').create(listBox, {
      search: mine.search,
      data: window.spirit.requireScript(BRANCH).client.handle('rows'),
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
      filters: mine.filters,
      selectors: theirs.selectors,
      element: function (row) { return window.spirit.requireScript('spirit/element/search/provider/offer/row/script.js').create(row, { say: say }); },
      details: openOne,
      empty: '(no pairings)',
    });
    list.refresh();
    return { refresh: function () { list.refresh(); }, destroy: function () { icon.destroy(); list.destroy(); theirs.destroy(); if (stack) stack.destroy(); host.innerHTML = ''; } };
  }

  function create(host, options) {
    var gone = false;
    var made = null;
    parts.then(function () { if (!gone) made = mount(host, options || {}); }, function (e) { host.textContent = (e && e.message) || 'Pairings could not be loaded.'; });
    return { refresh: function () { if (made) made.refresh(); }, destroy: function () { gone = true; if (made) made.destroy(); made = null; host.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
