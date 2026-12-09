'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/contact/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit.requireScript) ['spirit/element/search/contact/row/script.js', 'spirit/element/search/script.js', 'spirit/element/row/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  keepAnswer('spirit/contact/script.js');
  function CONTACTS() { return ANSWER['spirit/contact/script.js'].client; }
  function is(kind) {
    return function (row) { return !!row && row[kind] === true; };
  }
  function undecided(row) { return !!row && row.keep !== true && row.mine !== true && row.blocked !== true && row.relay !== true; }
  function esc(s) { return window.spirit.escapeHtml(String(s == null ? '' : s)); }

  var FILTERS = [
    { name: 'show',
      choices: [
        { value: 'people', icon: '👨‍👩‍👧‍👦', word: 'People' },
        { value: 'mine', icon: '⭐', word: 'Puppets' },
        { value: 'relay', icon: '📡', word: 'Relays' },
        { value: 'blocked', icon: '❌', word: 'Blocked' },
      ],
      test: function (row, v) {
        if (!v || v === 'people') return row && row.relay !== true && row.blocked !== true ? 1 : 0;
        return is(v)(row) ? 1 : 0;
      } },
    { name: 'network', icon: '🔍', word: 'Search Network', toggle: true,
      test: function (row, on) { return undecided(row) ? (on ? 1 : 0) : 1; } },
    { name: 'named', when: function () { return false; },
      test: function (row) { return row && (row.name || row.relay === true) ? 1 : 0; } },
  ];

  function peerPost(app, key, body) {
    return window.spirit.peerPost(String(key), app, body, { answer: true });
  }

  function tableOf(o) {
    var t = String(o.table || '');
    var words = t.split('.');
    var at = words[1] === 'app' && words.length > 3 ? 3 : words.length - 1;
    if (at < 1 || t === 'spirit.contact.search') return null;
    return { name: words.slice(0, at).join('.'), verb: words.slice(at).join('.') };
  }
  function parseRow(item) {
    var key = String((item && item.key) || '');
    var label = item && item.label;
    var row = null;
    if (typeof label === 'string') { try { row = JSON.parse(label); } catch (e) { row = null; } }
    else if (label && typeof label === 'object') row = label;
    if (!row || typeof row !== 'object') row = { name: typeof label === 'string' ? label : '' };
    row.key = key;
    return row;
  }
  function idRow(item, o) {
    var row = parseRow(item);
    var id = o.key && row[o.key] != null ? String(row[o.key]) : row.key;
    var label = o.label && row[o.label] != null ? row[o.label] : (row.label != null ? row.label : row.name);
    return Object.assign({}, row, { key: id, name: String(label == null ? '' : label) });
  }

  function create(host, opts) {
    var o = opts || {};
    var table = tableOf(o);
    var els = Object.create(null);
    var list = null;
    var marks = Object.create(null);
    var statuses = Array.isArray(o.statuses) && o.statuses.length ? o.statuses : null;
    function say(text) { if (typeof o.say === 'function') o.say(text); }
    function markOf(key) {
      if (!statuses) return '';
      var pair = statuses.filter(function (s) { return s && s.status === marks[key]; })[0] || statuses[0];
      return (pair && pair.glyph) || '';
    }

    function tableApi(t) {
      var file = spirit.appParts(spirit.slashedPath(t.name)).script;
      return spirit.requireScript(file);
    }
    function search(args) {
      var q = String((args && (args.q != null ? args.q : args.text)) || '').trim();
      if (table) {
        return spirit.readyPromise.then(function () { return tableApi(table); }).then(function (s) { return s[table.verb]({ text: q }); }).then(function (got) {
          var items = ((got && got.items) || []).filter(function (i) { return i && i.key; }).map(function (i) { var r = idRow(i, o); return { key: String(r.key), label: JSON.stringify(r) }; });
          return { status: 200, body: { ok: true, items: items, more: !!(got && got.more) } };
        });
      }
      return spirit.readyPromise.then(function () { return spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return s.search({ q: q }); }).then(function (got) {
        return { status: 200, body: { ok: true, items: (got && got.items) || [], more: !!(got && got.more) } };
      });
    }

    function askCard(row, key) {
      say('asking them…');
      Promise.resolve(peerPost('', key, { card: true })).then(function (r) {
        var said = (r && r.card) || null;
        if (r && r.ok && said && said.ok) say((said.name || row.name || '') + ': ' + (said.description || 'they have not said anything about themselves'));
        else say('could not reach them — ' + ((said && said.why === 'wrong key') ? 'answered by a different key' : ((said && said.error) || (r && r.error) || 'no answer')));
      }, function (e) { say('could not reach them — ' + ((e && e.message) || e)); });
    }

    var idIndex = null;
    function idElement(row, key) {
      var R = ANSWER['spirit/element/row/script.js'];
      idIndex = idIndex || R.index(function () {});
      var el = R.create({ kind: 'id', key: String(key), index: idIndex, row: Object.assign({ mark: 0 }, row, { key: String(key) }),
        fields: [
          { name: 'label', from: ['name'], paint: function (v) { return esc(v.name || v.key); } },
          { name: 'mark', from: ['mark'], paint: function (v) { return esc(markOf(v.key)); } },
        ],
        actions: [] });
      els[key] = el;
      return el;
    }
    function contactElement(row, key) {
      var el = ANSWER['spirit/element/search/contact/row/script.js'].create(Object.assign({ key: key }, row), { open: o.open, mark: markOf });
      els[key] = el;
      return el;
    }
    var columns = table ? [{ field: 'label', from: 'name', label: 'Name', sort: 'text' }] : [
      { field: 'presence', label: '', width: '1.5em' },
      { field: 'status', label: '', width: '1.5em' },
      { field: 'label', from: 'name', label: 'Name', sort: 'text' },
      { field: 'add', label: '' },
    ];
    if (statuses) columns.push({ field: 'mark', label: '', width: '1.5em' });
    var details = o.details === null ? undefined : typeof o.details === 'function' ? o.details : table ? undefined : function (row, key, el) {
      if (undecided(row)) { askCard(row, key); return; }
      if (!el) return;
      el.act('open', {});
    };

    list = ANSWER['spirit/element/search/script.js'].create(host, {
      search: search,
      data: o.data || (table ? undefined : CONTACTS().handle('contacts')),
      face: o.face,
      placeholder: o.placeholder || 'choose a contact…',
      all: o.all,
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
      args: function (text) { return table ? { text: text } : { q: text }; },
      name: function (row) { return String((row && (row.name || row.key)) || ''); },
      columns: columns,
      element: table ? idElement : contactElement,
      filters: (table ? [] : FILTERS).concat(Array.isArray(o.filters) ? o.filters : []),
      details: details,
      empty: o.empty || 'Nobody matches.',
    });

    if (!table) host.addEventListener('click', function (e) {
      var t = e && e.target;
      var b = t && typeof t.closest === 'function' ? t.closest('[data-action]') : null;
      if (!b) return;
      var tr = b.closest('[data-key]');
      var el = tr ? els[tr.getAttribute('data-key')] : null;
      if (!el) return;
      say('adding…');
      Promise.resolve(el.act(b.getAttribute('data-action'), {})).then(function (row) {
        row = row || {};
        say(row.publicLabel ? 'added ' + row.publicLabel : 'added');
        if (typeof o.onAdded === 'function') o.onAdded(row);
        list.refresh();
      }, function (err) { say('could not add: ' + ((err && err.message) || err)); });
    });

    list.refresh();
    return {
      list: list,
      refresh: function () { list.refresh(); },
      mark: function (key, status) {
        marks[key] = status;
        var el = els[key];
        if (el && typeof el.apply === 'function') el.apply({ mark: Date.now() });
      },
      destroy: function () { if (list) list.destroy(); host.innerHTML = ''; },
    };
  }

  module.exports = { create: create, filters: FILTERS };
}());
