'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it, a new-shape branch's
// as client, an old-shape branch's as data.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/agent/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
// spirit/run/spirit/app/agent/element/table/row/script.js
// ONE ROW OF THE AGENT'S TABLES, EDITED IN THE PAGE (goal/G41.4), an element of its own (goal/G41.28; the general test:
// a file registers one element). Each table's row.js names its fields and builds on this one; the title row, the
// field line, the table's searches and the one way to its server are the tables' shared element's (./script.js,
// spirit.app.agent.element.table.list), which this file loads as part of its tree.
//
//   spirit.app.agent.element.table.row.create(container, { table, id, added, look, fields, required }) -> { destroy }
//     one row's fields as inputs, under a title row; added says the row was just made by Add; fields
//     [{ field, label, kind }], the row's icon always the first before them; the kinds are listed in ./script.js.
//
// THE PAGE ONLY PROPOSES (rule/19: "the ui must propose all state changes to the server and only draw changes contained
// in the servers update/change stream"): a field changed and Delete go to the server, and what the editor shows is the
// server's get and the rows its stream then brings, never what was typed.
// ITS OWN APP'S script.js AND client/script.js, LOADED AS IT RUNS (goal/G47.1, the box: an element under spirit/app/ "is red unless it
// loaded its own app's api.js and data.js").
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/agent/script.js')).catch(function () {});
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/codeMirror.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/armingButton/script.js');
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the tables' shared element, whose helpers it uses.
  keepAnswer('spirit/app/agent/element/table/list/script.js');
  // And fieldInput, which holds a name or a description field to its rule (goal/G47.1: without it the label took 4096 bytes).
  keepAnswer('spirit/element/fieldInput/script.js');
  // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13; Andy: "The UI elements need to know which spirit/type
  // their fields are and require that type"): the types fieldInput holds its fields to.
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/label/script.js'); window.spirit.requireScript('spirit/type/string/description/script.js'); }
  var made = 0;
  function A() { return ANSWER['spirit/app/agent/element/table/list/script.js']; }
  function esc(s) { return A().esc(s); }
  function call(table, action, args) { return A().call(table, action, args); }
  function needs(paths) { return A().needs(paths); }
  function branchOf(table) { return A().branchOf(table); }
  function titleRow(look, words) { return A().titleRow(look, words); }
  function fieldLine(label, input) { return A().fieldLine(label, input); }
  function nameOf(r, columns) { return A().nameOf(r, columns); }
  function columnsOf(table) { return A().columnsOf(table); }
  function search(host, o, more) { return A().search(host, o, more); }
  // The agent branch's rows, as its client reads and writes them (spirit/app/agent/client/script.js: row, set, merge).
  function AG() { return keptRows('spirit/app/agent/script.js') || { row: function () { return null; }, set: function () {}, merge: function () {} }; }
  var STRETCH = 'width:100%;box-sizing:border-box';
  // EVERY ROW'S EDITOR OPENS ON ITS ICON (Andy: "the detail panel's first input will be the icon i choose for that row"),
  // chosen with the shell's icon selector (spirit/element/search/icon/script.js).
  var ICON_FIELD = { field: 'icon', label: 'Icon', kind: 'icon' };

  // MADE ONCE ITS BRANCH IS THERE (goal/G49.41; the browser general test: "nothing it runs throws"): its path is the branch's, so
  // it waits for the agent branch; on a page where it never comes, it says so in its box and throws nothing.
  function createRow(container, options) {
    var o = options || {};
    if (!o.table) return createRowNow(container, options);
    var real = null;
    var gone = false;
    Promise.resolve(keepAnswer('spirit/app/agent/element/table/list/script.js')).then(function (L) { return L && typeof L.whenBranch === 'function' ? L.whenBranch() : false; }, function () { return false; }).then(function (here) {
      if (gone) return;
      if (here) real = createRowNow(container, options);
      else container.innerHTML = '<div class="job-manifest-note" style="overflow:hidden">the agent server does not run on this node</div>';
    });
    return { destroy: function () { gone = true; if (real) real.destroy(); else container.innerHTML = ''; } };
  }
  function createRowNow(container, options) {
    var o = options || {};
    // UNCONFIGURED, IT SAYS SO and throws nothing (goal/G41.19, box v23: "no throw even unconfigured").
    if (!o.table) {
      // ITS BOX KEEPS WHAT IT HOLDS INSIDE IT (goal/G47.1, -browser: the box declares overflow not visible), the note's too.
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
    // The picked rows already asked of their table, once each.
    var pickAsked = {};
    // A CODE FIELD SAVES WHEN IT IS LEFT, AS EVERY FIELD DOES (goal/G49.48; Andy: "those codeMirror items, they don't report
    // \"saved\" and don't save when left"): left with its text changed, the row is saved.
    function changed(f) { var cm = editors[f.field]; return !!cm && !!row && cm.value() !== String(row[f.field] || ''); }
    var note = '';
    var added = o.added === true;
    // THE ADD MODE (Andy: "the detail panel has and \"Add\" mode, with an \"Add new <persona|job>\" button at the
    // bottom. Only when all fields, including icon, are filled, will the \"Add\" button not respopnd with an error."): an
    // editor with no id. It asks no get, a field changed saves nothing, and its button adds the whole row once every one
    // of the table's mandatory fields (o['required'], as its server names them) is filled; from then on it is that row's.
    var adding = !o.id;
    var required = Array.isArray(o['required']) ? o['required'] : [];
    var path = branchOf(o.table) + '/' + o.id;
    var fields = [ICON_FIELD].concat(o.fields || []);
    function input(f) { return container.querySelector('#' + pre + f.field); }
    // The title says Add while the row is new, Change once it was saved or when it was opened from the list.
    function head() { return titleRow(o.look, [added ? 'Add' : 'Change', (o.look && o.look.name) || o.table]); }
    function cell(f, v) {
      var id = pre + f.field;
      if (f.kind === 'bool') return '<input type="checkbox" id="' + id + '"' + (v ? ' checked' : '') + '>';
      if (f.kind === 'pick' || f.kind === 'icon' || f.kind === 'probability' || f.kind === 'slider') return '<div id="' + id + '"></div>';
      // AN OUTPUT FIELD IS SHOWN, NEVER PICKED OR SENT (Andy: "In model, the fucking <provider> field is OUTPUT ONLY. I NEVER
      // ordered a fucking picker for that............."): as it stands, or in the words its shown(value) resolves to (below).
      if (f.kind === 'output') return '<div id="' + id + '">' + esc(f.shown ? '' : Array.isArray(v) ? v.join(', ') : v || '') + '</div>';
      // A WHOLE NUMBER, EMPTY FOR NONE, kept as 0 (goal/G49.49, box v10).
      if (f.kind === 'number') return '<input type="text" inputmode="numeric" maxlength="7" id="' + id + '" style="' + STRETCH + '" value="' + esc(v || '') + '">';
      if (f.kind === 'list') v = Array.isArray(v) ? v.join(', ') : '';
      return '<input type="text" id="' + id + '" style="' + STRETCH + '" value="' + esc(v) + '">';
    }
    function dropIcons() {
      Object.keys(icons).forEach(function (k) { if (icons[k] && typeof icons[k].destroy === 'function') icons[k].destroy(); });
      icons = {};
    }
    // THE FORM IS DRAWN ONCE (goal/G49.48; Andy: "The cursor is lost because agent's editor rebuilds its whole form after every
    // save ???", "i want utmost discipline in our code."): from then on a change of the row sets only the field that differs, in
    // place. The field the user is in, and one holding typing not yet saved, are left as they are; saving writes the title and
    // the note line alone. Only a row gone, or not yet there, draws the box anew.
    var drawn = false;
    // What each field was last set to, so typing not yet saved is told from the row's own text.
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
      // Each icon picker lets its watches go too (goal/G47.1, -browser: "destroyed, it lets every subscription it made go").
      dropIcons();
      drawn = false;
      shown = {};
    }
    function paint() {
      if (gone) return;
      if (!row) {
        // A row not yet read leaves a drawn form standing; a row gone is said in its place.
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
      // THE CODE FIELD TAKES THE FREE HEIGHT (Andy: "the codeMirror pane in details must not be allowed to move the
      // pane-dividers of workBench. it's width must be constrained by the middle workbench pane, it is allowed to take up
      // free vertical space"): a fill box whose CodeMirror takes the height left and scrolls inside it (shell.css
      // .text-view.fill). Its width is the centre's, which the workBench holds (spirit/element/workBench/script.js).
      // ITS BOX KEEPS WHAT IT HOLDS INSIDE IT (goal/G47.1, -browser: the box declares overflow not visible): it scrolls when the pane is short.
      container.innerHTML = '<div class="fill" style="overflow:auto"><div id="' + pre + 'head">' + head() + '</div>' +
        simple.map(function (f) {
          return fieldLine('<label for="' + pre + f.field + '">' + esc(f.label) + '</label>', cell(f, row[f.field]));
        }).join('') +
        code.map(function (f) { return '<div class="agent-block">' + esc(f.label) + '</div><div class="text-view fill" id="' + pre + f.field + '"></div>'; }).join('') +
        '<div class="agent-block"><span id="' + pre + 'buttons">' + buttonHtml() + '</span> <span id="' + pre + 'note">' + esc(note) + '</span></div></div>';
      fields.forEach(drawField);
      wireButton();
    }
    // The button under the fields: Add new while the row is not made, Delete once it is.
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
      // DELETE ASKS ARE-YOU-SURE (Andy: "and why are the 'Delete' buttons in the detail panels not armingButtons?"): the
      // shell's arming button, loaded here (rule/26); the first press arms, the second deletes.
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
      Promise.resolve(f.shown(v)).then(function (text) { if (!gone && el.isConnected) el.textContent = String(text || ''); }, function () { /* left empty */ });
    }
    // The row's icon, or its table's while it has none.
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
    // The field shows the row picked now, by its label from the other table's branch, until another is picked; only a
    // new pick is saved.
    function drawPick(f, el) {
      shown[f.field] = String(row[f.field] || '');
      var other = row[f.field] ? AG().row(f.pick, row[f.field]) : null;
      // THE PICK NAMES ITS ROW AS THE PANEL OPENS (Andy: "provider details: when the panel opens, pickers must reflect
      // the value or the row field (model)"): a row the page does not hold yet is asked of its table once (get).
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
          // f.only(row): the rows this field offers, a filter the user does not see.
          filters: f.only ? [{ name: f.field, when: function () { return false; }, test: function (r) { return r && f.only(r) ? 1 : 0; } }] : [],
        });
      });
    }
    // A PROBABILITY IS A SLIDER (goal/G49.51, box v15, point 9): spirit/app/agent/element/probabilitySlider/script.js, "never" at 0 and "always" at 1
    // where the field names them; a let-go of it saves the row.
    function drawProbability(f, el) {
      needs(['spirit/app/agent/element/probabilitySlider/script.js']).then(function (m) {
        if (gone || !el.isConnected) return;
        if (sliders[f.field]) sliders[f.field].destroy();
        sliders[f.field] = m[0].create(el, { value: row[f.field], never: f.never, always: f.always, change: function () { save(); } });
      });
    }
    // A NUMBER OVER A RANGE IS THE GENERIC SLIDER (goal/G49.51, box v18, point 12): spirit/app/agent/element/slider/script.js, with the field's lowest and highest,
    // colours and the text its none (the stored number f.none) is shown as; a let-go of it, or its reset, saves the row.
    function drawRange(f, el) {
      needs(['spirit/app/agent/element/slider/script.js']).then(function (m) {
        if (gone || !el.isConnected) return;
        if (ranges[f.field]) ranges[f.field].destroy();
        ranges[f.field] = m[0].create(el, { lowest: f.min, highest: f.max, step: f.step, gradient: f.colors, 'default': null, noneText: f.noneText,
          value: row[f.field] === f.none ? undefined : row[f.field], change: function () { save(); } });
      });
    }
    function drawCode(f, el) {
      needs(['spirit/element/codeMirror.js']).then(function () {
        if (gone || !el.isConnected) return null;
        return ANSWER['spirit/element/codeMirror.js'].create(el, { mode: 'edit', text: String(row[f.field] || ''), path: f.field + '.md' });
      }).then(function (cm) {
        if (!cm) return;
        editors[f.field] = cm;
        shown[f.field] = cm.value();
        if (cm.cm && typeof cm.cm.on === 'function') cm.cm.on('blur', function () { if (!gone && editors[f.field] === cm && el.isConnected && changed(f)) save(); });
      }, function () {
        // A PAGE WITHOUT THE LIBRARY (goal/G49.41; the browser general test: "nothing it runs throws"): codeMirror.js refuses
        // when the page holds no CodeMirror (face.html loads it, box v16); the field's text is shown as it stands, and said.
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
      // Every other typed field, a list among them, is a line (a line's byte limit; goal/G47.1, -browser: every
      // input has a maxlength, and stops at it).
      var FI = ANSWER['spirit/element/fieldInput/script.js'];
      // Each field held to its type (goal/G48.4, box v22): a name a label, a description a description.
      if (f.kind === 'name' && FI) FI.attach(el, 'spirit/type/string/label/script.js');
      else if (f.kind === 'description' && FI) FI.attach(el, 'spirit/type/string/description/script.js');
      // Every other text field a label (goal/G48.4, Q22: "the agent row a label").
      else if (f.kind !== 'number' && FI && el.tagName === 'INPUT' && el.type === 'text') FI.attach(el, 'spirit/type/string/label/script.js');
      shown[f.field] = f.kind === 'bool' ? String(!!el.checked) : el.value;
      // A FIELD CHANGED SAVES THE ROW (Andy: "and why the fuck does a row not automatically save when i make a change to a
      // field?"; on Q2: "yes, send the whole row for update. it costs nothing, and we don't need more fucking verbs than
      // necessary."): an input's change, a pick; there is no Save.
      el.addEventListener('change', save);
    }
    function userIn(el) { return typeof document === 'object' && !!document && document.activeElement === el; }
    // One field set to what the row holds now, only when that differs from what it shows.
    function updateField(f) {
      var el = input(f);
      if (!el) return;
      var v = row[f.field];
      if (f.kind === 'output') { if (String(v == null ? '' : v) !== shown[f.field]) drawOutput(f, el); return; }
      if (f.kind === 'icon' || f.kind === 'pick') {
        var is = String(v || '');
        if (is === shown[f.field]) return;
        var held = f.kind === 'icon' ? icons[f.field] : picks[f.field];
        // The user's own choice come back: the picker already shows it.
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
    // THE WHOLE ROW, as the verb takes it (Andy, Q2: "yes, send the whole row for update"): every field as the editor shows
    // it, a pick not picked again as the row holds it.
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
        // A list goes as JSON, one string (goal/G48.4, Q6, Andy: lists are "spirit.type.string.json").
        else if (f.kind === 'list') v = JSON.stringify(String((el && el.value) || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean));
        // Digits go as the number, nothing as 0; anything else goes as typed, and the server's refusal says why.
        else if (f.kind === 'number') { var typed = el ? String(el.value || '').trim() : ''; v = !typed ? 0 : /^[0-9]+$/.test(typed) ? Number(typed) : typed; }
        else v = el ? String(el.value || '') : undefined;
        if (f.kind === 'output') return;
        // A pick never picked holds no key, so it is not sent (Andy: "when i pick a persona, provider, or a
        // bundle, the UI responds to ALL three of those picker changes with exactly these words: \"Not saved: agent.job:
        // provider must be a peer's public key\"").
        if (f.kind === 'pick' && (v === '' || v == null)) return;
        if (v !== undefined && v !== null) out[f.field] = v;
      });
      return out;
    }
    // A save and Delete only propose: the editor repaints when the stream writes the row's path (or deletes it), and says
    // a refusal in its note.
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
    // Add new: the mandatory fields missing are said and nothing is made, what was typed kept; with them all, the whole
    // row is added once and the editor becomes its.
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
        // ITS TAB BECOMES THIS ROW'S (goal/G41.31; Andy: "an unsaved add-tab will say: "new  <row-type>*""): said up the page, for
        // whoever holds the editor, since the tab is not this element's.
        if (typeof container.dispatchEvent === 'function' && typeof CustomEvent === 'function') container.dispatchEvent(new CustomEvent('agent-row-added', { bubbles: true, detail: { table: o.table, id: o.id, row: a } }));
      });
    }
    // THE ROW AS the spirit object HOLDS IT: what the stream writes there repaints this editor, a delete says so. Asked of the
    // agent branch's cache, which alone names its addresses: its table's branch, watch(id, fn) (spirit/app/agent/client/script.js).
    var unwatch = function () {};
    function attach() {
    var B = keptRows('spirit/app/agent/script.js')[o.table];
    unwatch = !B ? function () {} : B.watch(o.id, function (value) {
      if (value === undefined) { row = null; note = 'Deleted.'; paint(); return; }
      row = value;
      paint();
    });
    // ITS FIRST STATE IS ALWAYS THE SERVER'S get (Andy, on G41.18: "that exactly what GET is for, to bring in the rest for
    // detail panels etc..."): a search answers only the fields its list shows, so what the branch holds may be a slim
    // row. The whole row is put where the stream writes it, and the editor draws from there.
    var had = row;
    row = null;
    if (!had) paint();
    call(o.table, 'get', { id: o.id }).then(function (r) {
      if (gone) return;
      if (r.refused) { note = 'Not found: ' + r.refused; paint(); return; }
      AG().set(o.table, o.id, r);
      // A set that changes nothing tells no watcher: the editor takes the answer itself.
      if (!row) { row = AG().row(o.table, o.id) || r; paint(); }
    });
    }
    if (adding) { row = {}; paint(); } else attach();
    // Closed with a code field changed and not yet left, it is saved as it goes.
    function lastSave() {
      if (adding || !row || !fields.some(function (f) { return f.kind === 'code' && changed(f); })) return;
      call(o.table, 'set', changes());
    }
    return { destroy: function () { lastSave(); gone = true; unwatch(); dropIcons(); Object.keys(picks).forEach(function (k) { picks[k].destroy(); }); Object.keys(sliders).forEach(function (k) { sliders[k].destroy(); }); Object.keys(ranges).forEach(function (k) { ranges[k].destroy(); }); container.innerHTML = ''; } };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: createRow };
}());
}());
