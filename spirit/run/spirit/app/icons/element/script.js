'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/icons/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/description/script.js'); window.spirit.requireScript('spirit/type/string/glyph/script.js'); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/armingButton/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/panel/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/rowForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/icon/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/icons/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/icons/script.js')).catch(function () {});
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/icon/row/script.js', 'spirit/element/rowForm/script.js',
    'spirit/element/fieldInput/script.js', 'spirit/element/icon/script.js', 'spirit/element/panel/script.js', 'spirit/element/armingButton/script.js', 'spirit/app/icons/client/script.js'].map(function (p) { return S.requireScript(p); }));

  function esc(s) { return S.escapeHtml ? S.escapeHtml(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function words(text) { return String(text || '').split(',').map(function (w) { return w.trim(); }).filter(Boolean); }
  function icon(action, args) { return Promise.resolve(S.readyPromise).then(function () { return S.requireScript('spirit/app/icons/script.js'); }).then(function (s) { return s['icon.' + action](args); }); }

  function create(container, options) {
    var gone = false;
    var list = null;
    var o = options || {};
    var stack = null;
    var openOver = typeof o.open === 'function' ? o.open : function (k, spec) { return stack ? stack.open(k, spec) : Promise.resolve(null); };
    container.innerHTML =
      '<div data-icons="list" class="fill" style="overflow:hidden">' +
        '<div data-icons="form"></div>' +
        '<div data-icons="added" class="job-manifest-note"></div>' +
        '<div data-icons="pane" class="fill"></div>' +
      '</div>';
    function part(n) { return container.querySelector('[data-icons="' + n + '"]'); }
    function say(text) { var s = part('added'); if (s) s.textContent = text; }

    function openIcon(glyph) {
      var layer = null;
      Promise.resolve(openOver('icon/' + glyph, { icon: glyph, label: 'Icon', fill: function (host) {
        var row = keptRows('spirit/app/icons/script.js').row(glyph) || { glyph: glyph, keywords: [] };
        host.innerHTML =
          '<div class="stat-tile wide"><div class="panel-heading" data-icons="glyph" style="font-size:2em">' + esc(glyph) + '</div>' +
          '<label class="field-label">Keywords <input type="text" data-icons="keywords" value="' + esc((row.keywords || []).join(', ')) + '"></label>' +
          '<button type="button" data-icons="remove">Remove this icon</button>' +
          '<div data-icons="said" class="job-manifest-note"></div></div>';
        var said = host.querySelector('[data-icons="said"]');
        var field = host.querySelector('[data-icons="keywords"]');
        ANSWER['spirit/element/fieldInput/script.js'].attach(field, 'spirit/type/string/description/script.js');
        var close = function () { if (layer) layer.hide(); };
        var off = keptRows('spirit/app/icons/script.js').watch(function (g, v) {
          if (g !== glyph) return;
          if (!v) { close(); return; }
          if (document.activeElement !== field) field.value = (v.keywords || []).join(', ');
        });
        field.addEventListener('change', function () {
          icon('set', { glyph: glyph, keywords: JSON.stringify(words(field.value)) }).then(function (r) { said.textContent = r && r.changed ? 'saved' : 'not saved'; },
            function (e) { said.textContent = 'not saved: ' + ((e && e.message) || e); });
        });
        ANSWER['spirit/element/armingButton/script.js'].attach(host.querySelector('[data-icons="remove"]'), { label: 'Remove this icon', run: function () {
          icon('delete', { glyph: glyph }).then(function (r) { if (r && r.deleted) close(); else said.textContent = 'not removed'; },
            function (e) { said.textContent = 'not removed: ' + ((e && e.message) || e); });
        } });
        return { destroy: function () { if (typeof off === 'function') off(); off = null; } };
      } })).then(function (l) { layer = l; });
    }

    parts.then(function () {
      if (gone) return;
      if (typeof o.open !== 'function') stack = ANSWER['spirit/element/panel/script.js'].create(container, container.firstElementChild);
      var form = ANSWER['spirit/element/rowForm/script.js'].create(part('form'), { icon: '➕', button: 'Add', press: add });
      form.span.innerHTML =
        '<input type="text" data-icons="new-glyph" placeholder="an icon (paste it)" style="width:8em">' +
        '<input type="text" data-icons="new-keywords" placeholder="keywords, comma separated" style="flex:1">';
      form.button.setAttribute('data-icons', 'add');
      ANSWER['spirit/element/fieldInput/script.js'].attach(part('new-keywords') || container.querySelector('[data-icons="new-keywords"]'), 'spirit/type/string/description/script.js');
      ANSWER['spirit/element/fieldInput/script.js'].attach(container.querySelector('[data-icons="new-glyph"]'), 'spirit/type/string/glyph/script.js');
      list = ANSWER['spirit/element/search/script.js'].create(part('pane'), {
        search: function (args) {
          return icon('search', { text: String((args && args.text) || '') }).then(function (b) {
            return { status: 200, body: { ok: true, items: (b && b.items) || [], more: !!(b && b.more) } };
          }, function (e) { return { status: (e && e.status) || 500, body: { ok: false, error: String((e && e.message) || e) } }; });
        },
        data: keptRows('spirit/app/icons/script.js').handle('icons'),
        branch: 'spirit/app/icons/script.js',
        verb: 'icon.search',
        face: 'pane',
        placeholder: 'choose an icon…',
        args: function (text) { return { text: text }; },
        name: function (row) { return String(row.glyph || '') + ' ' + String((row.keywords || [])[0] || ''); },
        columns: [{ field: 'glyph', label: '' }, { field: 'keywords', label: 'Keywords' }],
        element: function (row, key) { return ANSWER['spirit/element/search/icon/row/script.js'].create(Object.assign({ glyph: key }, row)); },
        details: function (row, key) { openIcon(String(key || (row && row.glyph) || '')); },
        empty: 'No icon matches.',
      });
      list.refresh();
    }, function () { if (part('pane')) part('pane').textContent = 'Icons could not be loaded.'; });

    function add() {
      var glyph = String((container.querySelector('[data-icons="new-glyph"]') || {}).value || '').trim();
      var kw = words((container.querySelector('[data-icons="new-keywords"]') || {}).value);
      if (!glyph) { say('paste an icon first'); return; }
      if (!ANSWER['spirit/element/fieldInput/script.js'].fits(kw.join(', '), 'spirit/type/string/description/script.js')) { say('too many keywords'); return; }
      return icon('add', { glyph: glyph, keywords: JSON.stringify(kw) }).then(function (r) {
        if (gone) return;
        if (r && r.added === false) { say(r.known + ' is in the set already: opened it'); openIcon(r.known); return; }
        say(r && r.added ? 'added ' + glyph : 'not added');
      }, function (e) { say('not added: ' + ((e && e.message) || e)); });
    }

    return {
      destroy: function () {
        gone = true;
        if (stack) { stack.destroy(); stack = null; }
        if (list && typeof list.destroy === 'function') list.destroy();
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
