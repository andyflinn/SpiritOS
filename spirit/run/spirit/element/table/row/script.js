'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/codeEditor/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/armingButton/script.js');
  keepAnswer('spirit/element/table/list/script.js');
  keepAnswer('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/type/string/description/script.js'); }
  var made = 0;
  function A() { return ANSWER['spirit/element/table/list/script.js']; }
  function esc(s) { return A().esc(s); }
  function call(table, action, args) { return A().call(table, action, args); }
  function needs(paths) { return A().needs(paths); }
  function branchOf(table) { return A().branchOf(table); }
  function titleRow(look, words) { return A().titleRow(look, words); }
  function fieldLine(label, input) { return A().fieldLine(label, input); }
  function nameOf(r, columns) { return A().nameOf(r, columns); }
  function columnsOf(table) { return A().columnsOf(table); }
  function search(host, o, more) { return A().search(host, o, more); }
  function AG() { return keptRows('spirit/app/agent/script.js') || { row: function () { return null; }, set: function () {}, merge: function () {} }; }
  var STRETCH = 'width:100%;box-sizing:border-box';
  var ICON_FIELD = { field: 'icon', label: 'Icon', kind: 'icon' };

  function createRow(container, options) {
    var o = options || {};
    if (!o.table) return createRowNow(container, options);
    var real = null;
    var gone = false;
    Promise.resolve(keepAnswer('spirit/element/table/list/script.js')).then(function (L) { return L && typeof L.whenBranch === 'function' ? L.whenBranch() : false; }, function () { return false; }).then(function (here) {
      if (gone) return;
      if (here) real = createRowNow(container, options);
      else container.innerHTML = '<div class="job-manifest-note" style="overflow:hidden">the agent server does not run on this node</div>';
    });
    return { destroy: function () { gone = true; if (real) real.destroy(); else container.innerHTML = ''; } };
  }
  function createRowNow(container, options) {
    var o = options || {};
    if (!o.table) {
      container.innerHTML = '<div class="job-manifest-note" style="overflow:hidden">not configured: a table of the agent server is required</div>';
      return { destroy: function () { container.innerHTML = ''; } };
    }
    var pre = 'ar' + (++made) + '-';
    var gone = false;
    var row = null;
    var editors = {};
    var picks = {};
    var sliders = {};
    var ranges = {};
    var icons = {};
    var pickAsked = {};
    function changed(f) { var cm = editors[f.field]; return !!cm && !!row && cm.value() !== String(row[f.field] || ''); }
    var note = '';
    var added = o.added === true;
    var adding = !o.id;
    var required = Array.isArray(o['required']) ? o['required'] : [];
    var path = branchOf(o.table) + '/' + o.id;
    var fields = [ICON_FIELD].concat(o.fields || []);
    function input(f) { return container.querySelector('#' + pre + f.field); }
    function head() { return titleRow(o.look, [added ? 'Add' : 'Change', (o.look && o.look.name) || o.table]); }
    function cell(f, v) {
      var id = pre + f.field;
      if (f.kind === 'bool') return '<input type="checkbox" id="' + id + '"' + (v ? ' checked' : '') + '>';
      if (f.kind === 'pick' || f.kind === 'icon' || f.kind === 'probability' || f.kind === 'slider') return '<div id="' + id + '"></div>';
      if (f.kind === 'output') return '<div id="' + id + '">' + esc(f.shown ? '' : Array.isArray(v) ? v.join(', ') : v || '') + '</div>';
      if (f.kind === 'number') return '<input type="text" inputmode="numeric" maxlength="7" id="' + id + '" style="' + STRETCH + '" value="' + esc(v || '') + '">';
      if (f.kind === 'list') v = Array.isArray(v) ? v.join(', ') : '';
      return '<input type="text" id="' + id + '" style="' + STRETCH + '" value="' + esc(v) + '">';
    }
    function dropIcons() {
      Object.keys(icons).forEach(function (k) { if (icons[k] && typeof icons[k].destroy === 'function') icons[k].destroy(); });
      icons = {};
    }
    var drawn = false;
    var shown = {};
    function textOf(f, v) {
      if (f.kind === 'list') return Array.isArray(v) ? v.join(', ') : '';
      if (f.kind === 'number') return v ? String(v) : '';
      return String(v == null ? '' : v);
    }
    function sayLine() {
      var n = container.querySelector('#' + pre + 'note');
      if (n) n.textContent = note;
    }
    function clearBox() {
      Object.keys(picks).forEach(function (k) { picks[k].destroy(); });
      picks = {};
      Object.keys(sliders).forEach(function (k) { sliders[k].destroy(); });
      sliders = {};
      Object.keys(ranges).forEach(function (k) { ranges[k].destroy(); });
      ranges = {};
      editors = {};
      dropIcons();
      drawn = false;
      shown = {};
    }
    function paint() {
      if (gone) return;
      if (!row) {
        if (drawn && note !== 'Deleted.') { sayLine(); return; }
        clearBox();
        container.innerHTML = '<div class="fill" style="overflow:auto">' + head() + '<div class="agent-block">' + esc(note || 'Loading…') + '</div></div>';
        return;
      }
      if (!drawn) { draw(); return; }
      update();
    }
    function draw() {
      clearBox();
      drawn = true;
      var simple = fields.filter(function (f) { return f.kind !== 'code'; });
      var code = fields.filter(function (f) { return f.kind === 'code'; });
      container.innerHTML = '<div class="fill" style="overflow:auto"><div id="' + pre + 'head">' + head() + '</div>' +
        simple.map(function (f) {
          return fieldLine('<label for="' + pre + f.field + '">' + esc(f.label) + '</label>', cell(f, row[f.field]));
        }).join('') +
        code.map(function (f) { return '<div class="agent-block">' + esc(f.label) + '</div><div class="text-view fill" id="' + pre + f.field + '"></div>'; }).join('') +
        '<div class="agent-block"><span id="' + pre + 'buttons">' + buttonHtml() + '</span> <span id="' + pre + 'note">' + esc(note) + '</span></div></div>';
      fields.forEach(drawField);
      wireButton();
    }
    var buttonsFor = null;
    function buttonHtml() {
      return adding ? '<button type="button" id="' + pre + 'addnew">Add new ' + esc((o.look && o.look.name) || o.table) + '</button>'
        : '<button type="button" id="' + pre + 'delete">Delete</button>';
    }
    function drawButton() {
      var host = container.querySelector('#' + pre + 'buttons');
      if (!host) return;
      host.innerHTML = buttonHtml();
      wireButton();
    }
    function wireButton() {
      buttonsFor = adding;
      if (adding) { container.querySelector('#' + pre + 'addnew').addEventListener('click', addNew); return; }
      var del = container.querySelector('#' + pre + 'delete');
      needs(['spirit/element/armingButton/script.js']).then(function () {
        if (gone || !del || !del.isConnected || !ANSWER['spirit/element/armingButton/script.js']) return;
        ANSWER['spirit/element/armingButton/script.js'].attach(del, { label: 'Delete', run: remove });
      });
    }
    function drawOutput(f, el) {
      var v = row[f.field];
      shown[f.field] = String(v == null ? '' : v);
      if (!f.shown) { el.textContent = Array.isArray(v) ? v.join(', ') : String(v || ''); return; }
      if (!v) { el.textContent = ''; return; }
      Promise.resolve(f.shown(v)).then(function (text) { if (!gone && el.isConnected) el.textContent = String(text || ''); }, function () {  });
    }
    function drawIcon(f, el) {
      shown[f.field] = String(row[f.field] || '');
      needs(['spirit/element/search/icon/script.js']).then(function () {
        if (gone || !el.isConnected) return;
        if (icons[f.field] && typeof icons[f.field].destroy === 'function') icons[f.field].destroy();
        el.innerHTML = '';
        icons[f.field] = ANSWER['spirit/element/search/icon/script.js'].create(el, { value: row[f.field] || (o.look && o.look.icon) || '' });
        if (icons[f.field] && typeof icons[f.field].addEventListener === 'function') icons[f.field].addEventListener('change', save);
      });
    }
    function drawPick(f, el) {
      shown[f.field] = String(row[f.field] || '');
      var other = row[f.field] ? AG().row(f.pick, row[f.field]) : null;
      if (row[f.field] && !other && !pickAsked[f.field + '|' + row[f.field]]) {
        pickAsked[f.field + '|' + row[f.field]] = true;
        (function (table, key) {
          call(table, 'get', { id: key }).then(function (r) {
            if (gone || !r || r.refused || !r.id) return;
            AG().merge(table, key, r);
            if (row && el.isConnected && String(row[f.field] || '') === String(key)) drawPick(f, el);
          });
        }(f.pick, row[f.field]));
      }
      var current = other ? nameOf(Object.assign({ key: row[f.field] }, other), columnsOf(f.pick)) : '';
      needs(['spirit/element/search/script.js', 'spirit/element/search/provider/script.js', 'spirit/element/icon/script.js']).then(function () {
        if (gone || !el.isConnected) return;
        if (picks[f.field]) picks[f.field].destroy();
        el.innerHTML = '';
        picks[f.field] = search(el, { table: f.pick }, {
          face: 'dropdown', placeholder: current || 'Pick a ' + f.pick, pick: function () { save(); },
          filters: f.only ? [{ name: f.field, when: function () { return false; }, test: function (r) { return r && f.only(r) ? 1 : 0; } }] : [],
        });
      });
    }
    function drawProbability(f, el) {
      needs(['spirit/element/probabilitySlider/script.js']).then(function (m) {
        if (gone || !el.isConnected) return;
        if (sliders[f.field]) sliders[f.field].destroy();
        sliders[f.field] = m[0].create(el, { value: row[f.field], never: f.never, always: f.always, change: function () { save(); } });
      });
    }
    function drawRange(f, el) {
      needs(['spirit/element/slider/script.js']).then(function (m) {
        if (gone || !el.isConnected) return;
        if (ranges[f.field]) ranges[f.field].destroy();
        ranges[f.field] = m[0].create(el, { lowest: f.min, highest: f.max, step: f.step, gradient: f.colors, 'default': null, noneText: f.noneText,
          value: row[f.field] === f.none ? undefined : row[f.field], change: function () { save(); } });
      });
    }
    function drawCode(f, el) {
      needs(['spirit/element/codeEditor/script.js']).then(function () {
        if (gone || !el.isConnected) return null;
        return ANSWER['spirit/element/codeEditor/script.js'].create(el, { mode: 'edit', text: String(row[f.field] || ''), path: f.field + '.md' });
      }).then(function (cm) {
        if (!cm) return;
        editors[f.field] = cm;
        shown[f.field] = cm.value();
        if (cm.cm && typeof cm.cm.on === 'function') cm.cm.on('blur', function () { if (!gone && editors[f.field] === cm && el.isConnected && changed(f)) save(); });
      }, function () {
        if (gone || !el.isConnected) return;
        el.innerHTML = '<pre style="white-space:pre-wrap">' + esc(String(row[f.field] || '')) + '</pre><div class="job-manifest-note">the editor is not on this page</div>';
      });
    }
    function drawField(f) {
      var el = input(f);
      if (!el) return;
      if (f.kind === 'output') { drawOutput(f, el); return; }
      if (f.kind === 'icon') { drawIcon(f, el); return; }
      if (f.kind === 'pick') { drawPick(f, el); return; }
      if (f.kind === 'code') { drawCode(f, el); return; }
      if (f.kind === 'probability') { drawProbability(f, el); return; }
      if (f.kind === 'slider') { drawRange(f, el); return; }
      var FI = ANSWER['spirit/element/fieldInput/script.js'];
      if (f.kind === 'name' && FI) FI.attach(el, 'spirit/type/string/label/script.js');
      else if (f.kind === 'description' && FI) FI.attach(el, 'spirit/type/string/description/script.js');
      else if (f.kind !== 'number' && FI && el.tagName === 'INPUT' && el.type === 'text') FI.attach(el, 'spirit/type/string/label/script.js');
      shown[f.field] = f.kind === 'bool' ? String(!!el.checked) : el.value;
      el.addEventListener('change', save);
    }
    function userIn(el) { return typeof document === 'object' && !!document && document.activeElement === el; }
    function updateField(f) {
      var el = input(f);
      if (!el) return;
      var v = row[f.field];
      if (f.kind === 'output') { if (String(v == null ? '' : v) !== shown[f.field]) drawOutput(f, el); return; }
      if (f.kind === 'icon' || f.kind === 'pick') {
        var is = String(v || '');
        if (is === shown[f.field]) return;
        var held = f.kind === 'icon' ? icons[f.field] : picks[f.field];
        if (held && String(held.value || '') === is) { shown[f.field] = is; return; }
        if (f.kind === 'icon') drawIcon(f, el); else drawPick(f, el);
        return;
      }
      if (f.kind === 'slider') {
        var range = ranges[f.field];
        var now2 = row[f.field] === f.none || row[f.field] == null ? null : row[f.field];
        if (range && !range.dragging() && range.value() !== now2) range.set(now2);
        return;
      }
      if (f.kind === 'probability') {
        var slider = sliders[f.field];
        if (slider && !slider.dragging() && slider.value() !== Number(v || 0)) slider.set(v);
        return;
      }
      if (f.kind === 'code') {
        var cm = editors[f.field];
        if (!cm || !cm.cm) return;
        var text = String(v || '');
        if (cm.value() === text) { shown[f.field] = text; return; }
        if (text === shown[f.field] || cm.value() !== shown[f.field] || cm.cm.hasFocus()) return;
        cm.cm.setValue(text);
        shown[f.field] = cm.value();
        return;
      }
      if (f.kind === 'bool') {
        if (String(!!v) !== shown[f.field] && !userIn(el)) el.checked = !!v;
        shown[f.field] = String(!!v);
        return;
      }
      var now = textOf(f, v);
      if (el.value === now) { shown[f.field] = now; return; }
      if (now === shown[f.field] || el.value !== shown[f.field] || userIn(el)) return;
      el.value = now;
      shown[f.field] = now;
    }
    function update() {
      var top = container.querySelector('#' + pre + 'head');
      var title = head();
      if (top && top.innerHTML !== title) top.innerHTML = title;
      if (buttonsFor !== adding) drawButton();
      fields.forEach(updateField);
      sayLine();
    }
    function changes() {
      var out = { id: o.id };
      fields.forEach(function (f) {
        var el = input(f);
        var v;
        if (f.kind === 'bool') v = !!(el && el.checked);
        else if (f.kind === 'code') v = editors[f.field] ? editors[f.field].value() : row[f.field];
        else if (f.kind === 'slider') v = ranges[f.field] ? (ranges[f.field].value() === null ? f.none : ranges[f.field].value()) : row[f.field];
        else if (f.kind === 'probability') v = sliders[f.field] ? sliders[f.field].value() : row[f.field];
        else if (f.kind === 'pick') v = picks[f.field] && picks[f.field].value ? picks[f.field].value : row[f.field];
        else if (f.kind === 'icon') v = icons[f.field] && icons[f.field].value ? String(icons[f.field].value) : row[f.field];
        else if (f.kind === 'list') v = JSON.stringify(String((el && el.value) || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean));
        else if (f.kind === 'number') { var typed = el ? String(el.value || '').trim() : ''; v = !typed ? 0 : /^[0-9]+$/.test(typed) ? Number(typed) : typed; }
        else v = el ? String(el.value || '') : undefined;
        if (f.kind === 'output') return;
        if (f.kind === 'pick' && (v === '' || v == null)) return;
        if (v !== undefined && v !== null) out[f.field] = v;
      });
      return out;
    }
    function save() {
      if (adding) return;
      call(o.table, 'set', changes()).then(function (r) {
        if (gone) return;
        if (!r.refused) added = false;
        note = r.refused ? 'Not saved: ' + r.refused : 'Saved.';
        paint();
      });
    }
    function remove() {
      call(o.table, 'delete', { id: o.id }).then(function (r) {
        if (gone || !r.refused) return;
        note = 'Not deleted: ' + r.refused;
        paint();
      });
    }
    function addNew() {
      var a = changes();
      delete a.id;
      Object.keys(a).forEach(function (k) { row[k] = a[k]; });
      var lacks = required.filter(function (k) { return a[k] == null || String(a[k]).trim() === ''; });
      if (lacks.length) { note = 'Not added: ' + lacks.join(', ') + (lacks.length > 1 ? ' are' : ' is') + ' required'; paint(); return; }
      call(o.table, 'add', a).then(function (r) {
        if (gone) return;
        if (r.refused || !r.id) { note = 'Not added: ' + (r.refused || 'no row'); paint(); return; }
        o.id = r.id;
        adding = false;
        added = false;
        note = 'Added.';
        path = branchOf(o.table) + '/' + o.id;
        attach();
        if (typeof container.dispatchEvent === 'function' && typeof CustomEvent === 'function') container.dispatchEvent(new CustomEvent('agent-row-added', { bubbles: true, detail: { table: o.table, id: o.id, row: a } }));
      });
    }
    var unwatch = function () {};
    function attach() {
    var B = keptRows('spirit/app/agent/script.js')[o.table];
    unwatch = !B ? function () {} : B.watch(o.id, function (value) {
      if (value === undefined) { row = null; note = 'Deleted.'; paint(); return; }
      row = value;
      paint();
    });
    var had = row;
    row = null;
    if (!had) paint();
    call(o.table, 'get', { id: o.id }).then(function (r) {
      if (gone) return;
      if (r.refused) { note = 'Not found: ' + r.refused; paint(); return; }
      AG().set(o.table, o.id, r);
      if (!row) { row = AG().row(o.table, o.id) || r; paint(); }
    });
    }
    if (adding) { row = {}; paint(); } else attach();
    function lastSave() {
      if (adding || !row || !fields.some(function (f) { return f.kind === 'code' && changed(f); })) return;
      call(o.table, 'set', changes());
    }
    return { destroy: function () { lastSave(); gone = true; unwatch(); dropIcons(); Object.keys(picks).forEach(function (k) { picks[k].destroy(); }); Object.keys(sliders).forEach(function (k) { sliders[k].destroy(); }); Object.keys(ranges).forEach(function (k) { ranges[k].destroy(); }); container.innerHTML = ''; } };
  }

  module.exports = { create: createRow };
}());
}());
