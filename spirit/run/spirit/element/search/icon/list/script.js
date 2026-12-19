'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/type/object/iconRow/script.js');
  function iconRows(set) {
    var T = window.spirit.requireScript('spirit/type/object/iconRow/script.js');
    if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
    if (!T || typeof T.isValid !== 'function') return set;
    var kept = {};
    Object.keys(set).forEach(function (g) { try { if (T.isValid({ glyph: g, keywords: set[g] })) kept[g] = set[g]; } catch (e) {  } });
    return kept;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/icon/row/script.js');
  if (window.spirit.requireScript) ['spirit/element/search/icon/row/script.js', 'spirit/element/search/script.js', 'spirit/element/icon/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
  var SET = 'spirit/iconSet.json';

  var cache = Promise.all([window.spirit.requireScript('spirit/fs/script.js'), Promise.resolve(window.spirit.readyPromise)]).then(function (got) { got.forEach(function (m) { if (m instanceof Error) throw m; }); return got; });
  function F() { var b = window.spirit.requireScript('spirit/fs/script.js'); return (b && b.client) || null; }

  var reading = null;
  var readStamp = '';
  function stampOf(row) { return row ? String(row.modified) + ':' + String(row.size) : ''; }
  function held() {
    var rows = F() && typeof F().handle === 'function' ? F().handle('icons').rows() || [] : [];
    if (!rows.length) return null;
    var set = {};
    rows.forEach(function (r) { set[r.glyph || r.key] = Array.isArray(r.keywords) ? r.keywords : []; });
    return set;
  }
  function load() {
    if (reading) return reading;
    var stamp = '';
    reading = Promise.resolve(cache).then(function () { stamp = F() ? stampOf(F().file(SET)) : ''; return spirit.readyPromise; }).then(function () { return window.spirit.requireScript('spirit/fs/script.js'); }).then(function (f) { return f.loadFile(SET); }).then(function (text) {
      reading = null;
      readStamp = stamp;
      var set = JSON.parse(text);
      if (!set || typeof set !== 'object') return {};
      set = iconRows(set);
      F().icons.keep(set);
      return set;
    }).catch(function () { reading = null; return {}; });
    return reading;
  }
  function set() { return Promise.resolve(cache).then(function () { return held() || load(); }, function () { return {}; }); }

  function create(host, opts) {
    var o = opts || {};
    var list = null;
    var off = null;
    var gone = false;
    var made = {
      value: '', row: null,
      refresh: function () { if (list) list.refresh(); },
      redraw: function () { if (list) list.redraw(); },
      reload: function () { return load(); },
      destroy: function () { gone = true; if (off) off(); off = null; if (list) list.destroy(); list = null; },
    };
    Promise.resolve(cache).then(function () {
      if (gone || !F()) return;
      var offRow = F().watch(SET, function (row) { if (row && (stampOf(row) !== readStamp || !held())) load(); });
      var offTree = F().watch(function (p) { if (p === '' && !held()) load(); });
      off = function () { offRow(); offTree(); };
      make();
      if (!held()) load();
    }, function (e) { if (!gone) host.textContent = (e && e.message) || 'The icons could not be loaded.'; });
    function make() {
    list = window.spirit.requireScript('spirit/element/search/script.js').create(host, {
      search: function () { return Promise.resolve({ status: 200, body: { items: [], more: false } }); },
      branch: 'spirit/fs/script.js',
      verb: 'search',
      data: F().handle('icons'),
      face: o.face,
      visible: typeof o.visible === 'function' ? o.visible : undefined,
      placeholder: o.placeholder || 'choose an icon…',
      all: o.all,
      name: function (row) { return String(row.glyph || ''); },
      columns: [
        { field: 'glyph', label: '' },
        { field: 'keywords', label: 'Keywords' },
      ],
      element: function (row, key) { return window.spirit.requireScript('spirit/element/search/icon/row/script.js').create(Object.assign({ glyph: key }, row)); },
      pick: function (row, key) { made.value = key; made.row = row; if (typeof o.pick === 'function') o.pick(row, key); },
      details: typeof o.details === 'function' ? function (row, key) { o.details(row, key); } : undefined,
      empty: o.empty || 'No icon matches.',
    });
    list.refresh();
    }
    return made;
  }

  module.exports = { create: create, set: set, SET: SET };
}());
