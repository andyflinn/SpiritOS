'use strict';
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/type/string/label/script.js');
  if (window.spirit.requireScript) window.spirit.requireScript('spirit/element/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/contact/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
  var iconReady = Promise.resolve(window.spirit.requireScript ? window.spirit.requireScript('spirit/element/icon/script.js') : null).then(null, function () {  });
  var contacts = null;

  var storeReady = Promise.resolve(window.spirit.readyPromise);
  function contactReads() { var b = window.spirit.requireScript('spirit/contact/script.js'); return (b && b.client) || null; }
  var contactReady = Promise.all([window.spirit.requireScript('spirit/contact/script.js'), storeReady]).then(function () { return contactReads(); });

  function esc(s) {
    var f = window.spirit && spirit.escapeHtml;
    return f ? f(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function iconPlace(glyph, title) {
    return '<span data-icon="' + esc(glyph) + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + esc(glyph) + '</span>';
  }
  function iconsIn(hosts) {
    var I = window.spirit.requireScript('spirit/element/icon/script.js');
    if (I instanceof Error || typeof (I && I.then) === 'function') I = null;
    if (!hosts || !I || typeof I.create !== 'function') return;
    var p = hosts.presence;
    if (p && typeof p.querySelectorAll === 'function') {
      Array.prototype.forEach.call(p.querySelectorAll('[data-icon]'), function (place) {
        if (place.querySelector('.shell-icon')) return;
        place.textContent = '';
        I.create(place, { glyph: place.getAttribute('data-icon') });
      });
    }
    var s = hosts.status;
    var mark = s ? String(s.textContent || '').trim() : '';
    if (s && mark && !(typeof s.querySelector === 'function' && s.querySelector('.shell-icon'))) { s.textContent = ''; I.create(s, { glyph: mark }); }
  }
  function labelProblem(v) {
    var T = window.spirit.requireScript('spirit/type/string/label/script.js');
    if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
    if (!T) return '';
    try { T.isValid(v); return ''; } catch (e) { return (e && e.message) || 'not a label'; }
  }

  function known(key) { var C = contactReads(); return C ? C.contact(key) : null; }
  function dispatch(idx) {
    var off = null;
    var gone = false;
    function listen(C) {
      if (gone || !C || off) return;
      off = C.watch(function (key, v) {
        if (!key || !v) return;
        var changes = {};
        ['present', 'name', 'keep', 'mine', 'blocked', 'relay', 'url'].forEach(function (f) { if (f in v) changes[f] = v[f]; });
        idx.forKey(key).forEach(function (el) { el.apply(changes); });
      });
    }
    listen(contactReads());
    if (!off) contactReady.then(listen);
    return function () { gone = true; if (typeof off === 'function') off(); };
  }
  function index() {
    contacts = contacts || window.spirit.requireScript('spirit/element/row/script.js').index(dispatch);
    return contacts;
  }

  function openDetails(open, kind, key) {
    if (typeof open !== 'function') return Promise.resolve(null);
    var layer = null;
    return Promise.resolve(open('contact/' + kind + '/' + key, { icon: '', label: kind === 'relay' ? 'Relay' : 'Contact', fill: function (pane) {
      return Promise.resolve(window.spirit.requireScript('spirit/element/search/contact/detail/script.js')).then(function () {
        var here = {
          close: function () { if (layer) layer.hide(); },
          setTitle: function (text) { if (layer) layer.set({ label: String(text || '') }); },
        };
        return window.spirit.requireScript('spirit/element/search/contact/detail/script.js').create(pane, { key: key, layer: here, relay: kind === 'relay' });
      });
    } })).then(function (l) { layer = l; return l; });
  }

  function create(row, options) {
    var r = row || {};
    var co = options || {};
    var key = String(r.key || r.publicKey || '');
    var was = known(key) || {};
    var relay = r.relay === true || was.relay === true;
    function bookOf(v) { return v.keep === true || v.mine === true || v.blocked === true; }
    var relayActions = [
      { name: 'open', label: 'Open', run: function (el) { return openDetails(co.open, 'relay', el.key); } },
    ];
    var bookActions = [
      { name: 'open', label: 'Open', run: function (el) { return openDetails(co.open, 'contact', el.key); } },
      { name: 'block', label: 'Block', run: function (el) { return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return s.block({ publicKey: el.key }); }); } },
      { name: 'unblock', label: 'Unblock', run: function (el) { return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return s.unblock({ publicKey: el.key }); }); } },
      { name: 'remove', label: 'Remove', run: function (el) { return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return s.forget({ publicKey: el.key }); }); } },
    ];
    var strangerActions = [
      { name: 'add', label: 'Add', run: function (el) {
        var ask = { publicKey: el.key, publicLabel: String(el.row.publicLabel || '') };
        return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/peer/script.js'); }).then(function (s) { return s.acquire(ask); });
      } },
    ];
    function offered(v) { return v.relay === true ? relayActions : bookOf(v) ? bookActions : strangerActions; }
    var actions = offered(Object.assign({}, r, { relay: relay })).slice();
    var made = null;
    made = window.spirit.requireScript('spirit/element/row/script.js').create({
      kind: 'contact',
      key: key,
      index: index(),
      row: { key: key, name: r.name || '', keep: r.keep === true, mine: r.mine === true, blocked: r.blocked === true,
        seated: r.seated === true, relay: relay,
        present: was.present !== undefined ? was.present : r.present, url: r.url || '', publicLabel: r.publicLabel || '', mark: 0 },
      fields: [
        { name: 'presence', from: ['present'], paint: function (v) {
          var dot = v.present === true ? '🟢' : v.present === false ? '🔴' : '⚪';
          var title = v.present === true ? 'present — a relay says they are connected'
            : v.present === false ? 'absent — a relay says they are not connected'
            : 'not known — no relay you are connected to mentions this key';
          return iconPlace(dot, title);
        } },
        { name: 'status', from: ['mine', 'blocked'], paint: function (v) {
          return v.blocked ? '❌' : v.mine ? '⭐' : '';
        } },
        { name: 'label', from: ['name', 'relay'], paint: function (v) { return v.relay === true ? '<b><i>' + esc(v.name) + '</i></b>' : esc(v.name); },
          edit: function (el, text) {
            var wanted = spirit.normalizeString(String(text || ''));
            var bad = labelProblem(wanted);
            if (bad) return Promise.resolve({ ok: false, error: bad });
            return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return s.label({ publicKey: el.key, myLabel: wanted }); })
              .then(function (body) { return { ok: true, body: body }; }, function (e) { return { ok: false, error: (e && e.message) || 'not renamed' }; });
          } },
        { name: 'add', from: ['keep', 'mine', 'blocked', 'relay'], paint: function (v) {
          return !bookOf(v) && v.relay !== true ? '<button type="button" class="cancel-btn" data-action="add">Add</button>' : '';
        } },
        { name: 'mark', from: ['mark'], paint: function (v) { return typeof co.mark === 'function' ? esc(co.mark(v.key) || '') : ''; } },
      ],
      actions: actions,
      expand: function (el) {
        if (relay || !bookOf(el.row)) return Promise.resolve(null);
        return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/contact/script.js'); }).then(function (s) { return s.get({ key: el.key }); });
      },
    });
    var hosts = null;
    var mount = made.mount;
    made.mount = function (h) {
      hosts = h || null;
      var out = mount(h);
      iconsIn(hosts);
      iconReady.then(function () { iconsIn(hosts); });
      return out === undefined ? made : out;
    };
    var apply = made.apply;
    made.apply = function (changes) {
      apply(changes);
      iconsIn(hosts);
      var now = offered(made.row);
      if (now[0] === actions[0]) return;
      actions.splice.apply(actions, [0, actions.length].concat(now));
      made.actions = now.map(function (a) { return { name: a.name, label: a.label || a.name }; });
    };
    return made;
  }

  module.exports = { create: create };
}());
