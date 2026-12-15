'use strict';
(function () {
  function create(parts) {
    var p = parts || {};
    var fields = Array.isArray(p.fields) ? p.fields : [];
    var actions = Array.isArray(p.actions) ? p.actions : [];
    var hosts = null;
    var expanded = null;
    var gone = false;
    var el = {
      kind: String(p.kind || ''),
      key: String(p.key || ''),
      row: Object.assign({}, p.row || {}),
      fields: fields.map(function (f) { return f.name; }),
      actions: actions.map(function (a) { return { name: a.name, label: a.label || a.name }; }),
    };
    function paintOf(f) {
      try { return String(f.paint ? f.paint(el.row) : (el.row[f.name] == null ? '' : el.row[f.name])); }
      catch (e) { return ''; }
    }
    function paint(f) {
      if (hosts && hosts[f.name]) hosts[f.name].innerHTML = paintOf(f);
    }
    el.cells = function () {
      return fields.map(function (f) { return { name: f.name, html: paintOf(f) }; });
    };
    el.mount = function (h) {
      hosts = h || null;
      fields.forEach(paint);
      return el;
    };
    el.apply = function (changes) {
      if (gone || !changes) return;
      var changed = {};
      Object.keys(changes).forEach(function (k) {
        if (el.row[k] !== changes[k]) { el.row[k] = changes[k]; changed[k] = true; }
      });
      fields.forEach(function (f) {
        var from = Array.isArray(f.from) ? f.from : [f.name];
        if (from.some(function (k) { return changed[k]; })) paint(f);
      });
    };
    el.act = function (name, ctx) {
      var a = actions.filter(function (x) { return x.name === name; })[0];
      if (!a || typeof a.run !== 'function') return Promise.resolve(null);
      return Promise.resolve(a.run(el, ctx || {}));
    };
    el.expandInfo = function () {
      if (!expanded) expanded = Promise.resolve(typeof p.expand === 'function' ? p.expand(el) : null);
      return expanded;
    };
    el.destroy = function () {
      if (gone) return;
      gone = true;
      if (p.index) p.index.remove(el.key, el);
      hosts = null;
    };
    if (p.index) p.index.add(el.key, el);
    return el;
  }

  function index(subscribe) {
    var byKey = Object.create(null);
    var keyCount = 0;
    var subscribed = false;
    var release = null;
    var idx = {
      add: function (key, el) {
        if (!byKey[key]) { byKey[key] = []; keyCount += 1; }
        byKey[key].push(el);
        if (!subscribed && typeof subscribe === 'function') { subscribed = true; release = subscribe(idx); }
      },
      remove: function (key, el) {
        var list = byKey[key];
        if (!list) return;
        var i = list.indexOf(el);
        if (i !== -1) list.splice(i, 1);
        if (!list.length) { delete byKey[key]; keyCount -= 1; }
        if (subscribed && !keyCount) {
          subscribed = false;
          if (typeof release === 'function') release();
          release = null;
        }
      },
      forKey: function (key) { return (byKey[key] || []).slice(); },
      keys: function () { return Object.keys(byKey); },
    };
    return idx;
  }

  module.exports = { create: create, index: index };
}());
