'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/provider/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var BRANCH = 'spirit/provider/script.js';
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/glyph/script.js'); window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/type/string/URL/script.js'); }
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/provider/row/script.js', 'spirit/element/search/provider/detail/script.js',
    'spirit/element/panel/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/fieldInput/script.js', 'spirit/element/search/icon/script.js', 'spirit/provider/offer/script.js', BRANCH]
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
  function searched(args) {
    return window.spirit.requireScript(BRANCH).search({ text: String((args && args.text) || '').trim() }).then(function (got) {
      return { status: 200, body: { items: (got && got.items) || [], more: !!(got && got.more) } };
    });
  }
  function serving(ofApi) {
    var ids = {};
    return {
      search: function (args) {
        return Promise.all([searched(args), window.spirit.requireScript('spirit/provider/offer/script.js').search({ text: '', api: ofApi })]).then(function (got) {
          ids = {};
          ((got[1] && got[1].items) || []).forEach(function (i) { try { ids[JSON.parse(i.label).provider] = true; } catch (e) {  } });
          got[0].body.items = got[0].body.items.filter(function (i) { return ids[String(i.key)]; });
          return got[0];
        });
      },
      filters: [{ name: 'api', when: function () { return false; }, test: function (r) { return r && ids[String(r.id || r.key)] ? 1 : 0; } }],
    };
  }
  function drop(container, o) {
    var mine = o.ofApi ? serving(String(o.ofApi)) : { search: searched, filters: [] };
    var list = window.spirit.requireScript('spirit/element/search/script.js').create(container, {
      search: mine.search, filters: mine.filters, data: window.spirit.requireScript(BRANCH).client.handle('rows'), branch: BRANCH, verb: 'search',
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
    var stack = typeof o.open === 'function' ? null : window.spirit.requireScript('spirit/element/panel/script.js').create(container, box);
    var openOver = typeof o.open === 'function' ? o.open : function (k, spec) { return stack.open(k, spec); };
    var form = window.spirit.requireScript('spirit/element/rowForm/script.js').create(box, { icon: '➕', button: 'Add', press: function () { return add(); } });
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
    window.spirit.requireScript('spirit/element/fieldInput/script.js').attach(label, 'spirit/type/string/label/script.js');
    var url = field('url, such as http://127.0.0.1:8888/v1', 30);
    window.spirit.requireScript('spirit/element/fieldInput/script.js').attach(url, 'spirit/type/string/URL/script.js');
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
      return window.spirit.requireScript(BRANCH).add({ icon: icon.value(), label: label.value, url: url.value }).then(function () {
        icon.clear(); label.value = ''; url.value = '';
        list.refresh();
      }, function (e) { said.textContent = reason(e); });
    }
    function openOne(row) {
      var id = String((row && row.id) || '');
      if (!id) return;
      var layer = null;
      Promise.resolve(openOver('provider/' + id, { icon: String(row.icon || '🔌'), label: String(row.label || ''), fill: function (host) {
        return window.spirit.requireScript('spirit/element/search/provider/detail/script.js').create(host, {
          id: id, open: openOver,
          title: function (t) { if (layer) layer.set(t); },
          close: function () { if (layer) layer.hide(); },
        });
      } })).then(function (l) { layer = l; });
    }
    var list = window.spirit.requireScript('spirit/element/search/script.js').create(listBox, {
      search: searched,
      data: window.spirit.requireScript(BRANCH).client.handle('rows'),
      branch: BRANCH,
      verb: 'search',
      args: function (text) { return { text: text }; },
      columns: (typeof o.mark === 'function' ? [{ field: 'mark', label: '', show: o.mark }] : []).concat([
        { field: 'icon', label: '' },
        { field: 'label', label: 'Provider', sort: 'text' },
        { field: 'url', label: 'Url', sort: 'text' },
        { field: 'unusable', label: '' },
      ]),
      element: function (row) { return window.spirit.requireScript('spirit/element/search/provider/row/script.js').create(row, typeof o.mark === 'function' ? o.mark : undefined); },
      details: openOne,
      empty: '(no providers)',
    });
    list.refresh();
    return { refresh: function () { list.refresh(); }, destroy: function () { icon.destroy(); list.destroy(); if (stack) stack.destroy(); container.innerHTML = ''; } };
  }

  function create(container, options) {
    var gone = false;
    var made = null;
    parts.then(function () { if (!gone) made = mount(container, options || {}); }, function (e) { container.textContent = (e && e.message) || 'Providers could not be loaded.'; });
    return { refresh: function () { if (made) made.refresh(); }, destroy: function () { gone = true; if (made) made.destroy(); made = null; container.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
