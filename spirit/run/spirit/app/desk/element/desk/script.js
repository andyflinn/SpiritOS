'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/desk/script.js','spirit/job/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }

(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/icon/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/row/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/time/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/job/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/app/desk/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(keepAnswer('spirit/element/fieldInput/script.js')).catch(function () {});
if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/label/script.js'); }
var deskOpts = {};
var deskStack = null;
function deskVerbCall(api, verb, args) {
  var S = window.spirit;
  return S.callOutcome(Promise.resolve(S.readyPromise).then(function () { return S.requireScript(String(api)); }).then(function (fam) {
    var n = String(verb || '');
    var rest = n;
    var fn = fam && fam[rest];
    if (typeof fn !== 'function') fn = rest.split('.').reduce(function (at, k) { return at ? at[k] : undefined; }, fam);
    if (typeof fn !== 'function') throw new Error('no verb ' + n);
    return fn(args || {});
  }));
}
var deskHeard = [];
var deskHearing = null;
function deskHear(fn) {
  var S = window.spirit;
  deskHeard.push(fn);
  if (!deskHearing) {
    deskHearing = Promise.resolve(keepAnswer('spirit/app/desk/script.js')).then(function (b) {
      var K = b && b.client;
      if (!K || typeof K.hear !== 'function') throw new Error('the desk branch has no client');
      K.hear(function (app) { deskHeard.slice().forEach(function (h) { try { h(app); } catch (e) {  } }); });
    }, function () { deskHearing = null; });
  }
  return function () { var i = deskHeard.indexOf(fn); if (i !== -1) deskHeard.splice(i, 1); };
}
var deskCloses = {};
function deskDialog(key, label, file, element, params) {
  var S = window.spirit;
  return new Promise(function (resolve) {
    deskCloses[key] = resolve;
    var layer = null;
    var made = null;
    function fillWith(pane) {
      return S.requireScript(file).then(function (dialog) {
        var via = Object.assign({}, deskVia, {
          closeDialog: function (result) { if (layer && typeof layer.hide === 'function') layer.hide(); var r = deskCloses[key]; if (typeof r === 'function') r(result || {}); },
          setScreenTitle: function (text) { if (layer && typeof layer.set === 'function') layer.set({ icon: '🗂️', label: String(text || label) }); },
        });
        return dialog.create(pane, Object.assign({}, params, { via: via }));
      });
    }
    var spec = { icon: '🗂️', label: label, fill: function (pane, closed) {
      made = fillWith(pane);
      return made.then(function (m) { return closed() ? null : m; });
    } };
    var opened = typeof deskOpts.open === 'function' ? deskOpts.open(key, spec) : (deskStack ? deskStack.open(key, spec) : null);
    Promise.resolve(opened).then(function (l) {
      layer = l;
      if (!layer) return;
      if (typeof layer.show === 'function') layer.show();
    });
  });
}
var deskVia = {
  verb: deskVerbCall,
  escapeHtml: function (t) { return window.spirit.escapeHtml(t); },
  onPublished: function (fn) { return deskHear(fn); },
  callDialog: function (target, params) {
    return deskDialog('item:' + String(params && params.id), String(params && params.id), 'spirit/app/desk/element/deskDetails/script.js', 'deskDetails', params);
  },
};
function deskKept() { return (typeof window !== 'undefined' && window.spirit && keptRows('spirit/app/desk/script.js')) || null; }
function deskIdOrder(a, b) {
  var x = String(a.id).match(/\d+/g) || [];
  var y = String(b.id).match(/\d+/g) || [];
  for (var i = 0; i < Math.max(x.length, y.length); i++) {
    if (x[i] === undefined) return -1;
    if (y[i] === undefined) return 1;
    if (Number(x[i]) !== Number(y[i])) return Number(x[i]) - Number(y[i]);
  }
  return 0;
}
function deskRowShown(row) {
  if (!row || !row.id) return false;
  if (deskFilter.goalsOnly && row.goal !== '') return false;
  if (!deskFilter.includeClosed && row.status === 'closed') return false;
  var K = deskKept();
  if (deskFilter.currentGoalOnly && !deskFilter.goalsOnly && deskGoalOf(row) !== deskCurrentGoal()) return false;
  return true;
}
function deskHeld() {
  var K = deskKept();
  var all = K ? K.items() : {};
  return Object.keys(all).map(function (id) { return all[id]; }).filter(deskRowShown).sort(deskIdOrder);
}
var deskFilter = { text: '', currentGoalOnly: true, goalsOnly: false, includeClosed: false };
var deskError = '';


function deskAsk(verb, args) {
  return Promise.resolve(deskVia.verb('spirit/app/desk/script.js', verb, args || {})).then(function (r) {
    var body = r && r.body;
    if (!r || r.status !== 200 || !body || body.ok === false) throw new Error(deskRefusalText(body) || 'the desk server did not answer');
    return body;
  });
}
function deskRefusalText(body) {
  if (!body || !body.code) return body && body.error ? String(body.error) : '';
  var x = body.extra || {};
  return body.code + (typeof x.bytes === 'number' ? ': ' + x.bytes + ' bytes, the limit is ' + x.max : '') + (x.why ? ': ' + x.why : '') + (body.error ? ' (' + body.error + ')' : '');
}
function deskWriteError(what) {
  return function (e) { deskError = 'Desk could not ' + what + ': ' + ((e && e.message) || e); deskDraw(); };
}

function deskEsc(s) { return deskVia.escapeHtml(String(s == null ? '' : s)); }

var DESK_ALERT = '<span data-alert-mark="1" style="color:#d00;font-weight:bold" title="needs your eye: brought back, or a line from the agent holding it">!</span>';
var deskTab = 'list';

function deskTabButton(attrs, on, label) {
  return '<button type="button" ' + attrs + ' aria-selected="' + (on ? 'true' : 'false') + '" style="font-weight:' +
    (on ? 'bold' : 'normal') + ';text-decoration:' + (on ? 'underline' : 'none') + '">' +
    deskEsc(label) + '</button>';
}

function deskDrawTabs() {
  var strip = document.getElementById('desk-tabs');
  if (!strip) return;
  var waiting = deskWaitingOnAndy();
  var design = deskDesignOn();
  strip.innerHTML =
    deskTabButton('data-tab="list"', deskTab === 'list', 'List' + (waiting ? ' (' + waiting + ')' : '')) +
    '<button type="button" id="desk-end-design" class="desk-design-end"' + (design ? '' : ' hidden') + '>End design mode</button>' +
    '<button type="button" id="desk-start-design" class="desk-design-start"' + (!design ? '' : ' hidden') + '>Start design mode</button>';
  deskArming(document.getElementById('desk-end-design'), 'End design mode: sure?', deskEndDesign);
  deskArming(document.getElementById('desk-start-design'), 'Start design mode: sure?', deskStartDesign);
}

function deskGoalRow() {
  return deskHeld().filter(function (r) { return r && r.goal === ''; })[0] || null;
}
function deskWaitingOnAndy() {
  var g = deskGoalRow();
  return g ? Number(g.waiting) || 0 : 0;
}
function deskDesignOn() {
  var g = deskGoalRow();
  return !!(g && g.design);
}
var deskSearching = false;
var deskSearchAgain = false;
var deskSearchedGoal = '';
function deskCurrentGoal() {
  var K = deskKept();
  return (K && K.current()) || deskSearchedGoal;
}
function deskSearchItems() {
  if (deskSearching) { deskSearchAgain = true; return Promise.resolve(); }
  deskSearching = true;
  var text = String(deskFilter.text || '');
  var forCurrent = deskFilter.currentGoalOnly && !deskFilter.goalsOnly && !text;
  var done = function () {
    deskSearching = false;
    if (deskSearchAgain) { deskSearchAgain = false; deskSearchItems(); }
  };
  return deskAsk('items.search', { text: text, currentGoalOnly: deskFilter.currentGoalOnly, goalsOnly: deskFilter.goalsOnly, includeClosed: deskFilter.includeClosed })
    .then(function (r) {
      var K = deskKept();
      if (forCurrent) ((r && r.items) || []).forEach(function (it) { try { var row = JSON.parse(it.label); if (row.goal === '' && !deskSearchedGoal) deskSearchedGoal = row.id; } catch (e) {  } });
      if (K && typeof K.seat === 'function') K.seat((r && r.items) || []);
      deskDraw();
      if (deskList) deskList.redraw();
      done();
    }, function (e) { done(); deskWriteError('read its list')(e); });
}
var deskLastChange = 0;
var deskSearchedAt = -1;
var deskRowChange = {};
function deskRowKeyOf(obj) {
  if (!obj.table) { var it = obj.item; if (typeof it === 'string') { try { it = JSON.parse(it); } catch (e) { it = null; } } return 'item|' + String((it && it.id) || ''); }
  var r = obj.row || {};
  var own = obj.removed ? String(obj.at || '') : obj.table === 'checks' ? String(r.number || '') : obj.table === 'chat' ? String(r.created || 0) + '|' + String(r.by || '') : '';
  return obj.table + '|' + String(obj.id || '') + '|' + own;
}
function deskOnPublished(obj) {
  if (!obj || typeof obj !== 'object') return;
  if (obj.dropped) { deskSearchItems(); return; }
  if (typeof obj.current === 'string' && !obj.item && !obj.table) { deskDraw(); if (deskList) deskList.redraw(); return; }
  var change = Number(obj.change) || 0;
  var rowKey = deskRowKeyOf(obj);
  if (change && deskRowChange[rowKey] && change < deskRowChange[rowKey]) return;
  if (change) deskRowChange[rowKey] = change;
  if (change && change > deskLastChange) deskAskBackup();
  if (change > deskLastChange) deskLastChange = change;
  if (obj.table) return;
  if (obj.verb === 'session.set') { if (deskSearchedAt !== change || !change) { deskSearchedAt = change; deskSearchItems(); } return; }
  var it = obj.item;
  if (typeof it === 'string') { try { it = JSON.parse(it); } catch (e) { it = null; } }
  if (!it || !it.id) return;
  if (!deskList) { deskDraw(); return; }
  deskList.redraw();
  deskDrawTabs();
  deskDrawGoAll();
}

var DESK_DATA = '/spirit/app/desk/client/script.js';
function deskNeed(p) {
  var req = typeof window !== 'undefined' && window.spirit && window.spirit.requireScript;
  if (typeof req !== 'function') return Promise.reject(new Error('no spirit.requireScript on this page'));
  return Promise.resolve(req.call(window.spirit, String(p).replace(/^\/+/, '')));
}
function deskGlyph(glyph, title) {
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  return '<span data-icon="' + esc(glyph) + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + esc(glyph) + '</span>';
}
var deskIconReady = null;
function deskPaintIcons(root) {
  var I = typeof window !== 'undefined' && ANSWER['spirit/element/icon/script.js'];
  if (!I || !root || typeof root.querySelectorAll !== 'function') return;
  Array.prototype.forEach.call(root.querySelectorAll('[data-icon]'), function (p) {
    if (p.querySelector('.shell-icon')) return;
    p.textContent = '';
    I.create(p, { glyph: p.getAttribute('data-icon') });
  });
}
function deskWatchIcons(root) {
  if (!deskIconReady) deskIconReady = deskNeed('/spirit/element/icon/script.js').then(null, function () {  });
  deskIconReady.then(function () { deskPaintIcons(root); });
  if (typeof MutationObserver === 'function' && root) new MutationObserver(function () { deskPaintIcons(root); }).observe(root, { childList: true, subtree: true });
}
function deskLoadData() {
  if (typeof window === 'undefined' || (window.spirit && keptRows('spirit/app/desk/script.js'))) return;
  deskNeed(DESK_DATA);
}
function deskForgetKept() {
  var K = typeof window !== 'undefined' && window.spirit && keptRows('spirit/app/desk/script.js');
  if (K && typeof K.forgetAll === 'function') K.forgetAll();
}
function deskRowIdsOf(obj) {
  if (!obj || typeof obj !== 'object') return [];
  var it = obj.item;
  if (typeof it === 'string') { try { it = JSON.parse(it); } catch (e) { it = null; } }
  return it && it.id ? [it.id] : [];
}
function deskGoalOf(row) { return row.goal === '' ? String(row.id) : String(row.goal); }
function deskPress(id, what) {
  return deskAsk('press.' + what, { id: id }).then(function () {  },
    function (e) { deskError = 'Not pressed: ' + ((e && e.message) || e); deskDraw(); });
}

var DESK_PRESS_LABEL = { go: 'Go!', done: 'Done', close: 'Close', 'bring-back': 'Bring back' };
var DESK_NOT_IN_ROW = ['go-all', 'reopen', 'make-current', 'delete', 'end-design'];
var DESK_SWORD = deskGlyph('⚔️', 'There is a battle to be fought: make it the current goal in its Details');
function deskInRow(row, what) {
  if (DESK_NOT_IN_ROW.indexOf(what) !== -1) return false;
  if (what === 'close' && row.status !== 'done' && !(row.goal === '')) return false;
  return true;
}
var DESK_STEP_ORDER = ['go', 'done', 'close'];
function deskNextPress(row) {
  var offered = (row.buttons || []).filter(function (what) { return deskInRow(row, what); });
  var stepped = DESK_STEP_ORDER.filter(function (w) { return offered.indexOf(w) !== -1; });
  return stepped.length ? stepped[0] : (offered[0] || '');
}
function deskRowPresses(row) {
  var next = deskNextPress(row);
  return (next ? [next] : []).map(function (what) {
    var label = DESK_PRESS_LABEL[what] || what;
    var title = '';
    var arming = '';
    if (what === 'close') arming = 'Close: sure?';
    return '<button type="button" data-action="press" data-press="' + deskEsc(what) + '" data-id="' + deskEsc(row.id) + '"' +
      (arming ? ' data-arming="' + deskEsc(arming) + '"' : '') + (title ? ' title="' + deskEsc(title) + '"' : '') + '>' + deskEsc(label) + '</button>';
  }).join(' ');
}
var DESK_LIST_FIELDS = ['mark', 'type', 'todo', 'yours', 'status'];
function deskRowCellParts(row) {
  var parts = deskRowCells(row).replace(/^<td[^>]*>/, '').replace(/<\/td>$/, '').split(/<\/td><td[^>]*>/);
  if (row && row.goal === '' && parts[2] !== undefined) parts[2] = '<b>' + parts[2] + '</b>';
  return parts;
}
function deskRowCells(row, presses) {
  var goal = row.goal === '';
  if (presses === undefined) presses = deskRowPresses(row);
  return (
    '<td>' + ((row.buttons || []).indexOf('make-current') !== -1 ? DESK_SWORD : '') + '</td>' +
    '<td>' + (goal ? deskGlyph('📁', 'a goal') : deskGlyph(Number(row.asks) > 0 ? '❌' : '💻')) + '</td>' +
    '<td title="' + deskEsc(row.title) + '">' + deskEsc(row.title) + ' <span class="job-manifest-note">(' + deskEsc(row.id) + ')</span>' + (row.alert ? ' ' + DESK_ALERT : '') + '</td>' +
    '<td>' + presses + '</td>' +
    '<td style="width:16em">' + deskStatusCell(row) + '</td>');
}
function deskStatusCell(row) {
  var word = String(row.status || '');
  var colour = /passed/i.test(word) ? '#1a7f37' : /rejected|\bred\b|failed/i.test(word) ? '#c00' : '';
  return colour ? '<span style="color:' + colour + '">' + deskEsc(word) + '</span>' : deskEsc(word);
}
function deskDrawToggles() {
  var add = document.getElementById('desk-add-goal');
  if (add) add.hidden = !deskFilter.goalsOnly;
}
function deskAddGoal() {
  var input = document.getElementById('desk-goal-title');
  var title = String((input && input.value) || '').trim();
  if (!title) return Promise.resolve();
  return deskAsk('goal.add', { title: title }).then(function (r) {
    if (!r || !r.id) return;
    input.value = '';
    return deskPress(r.id, 'make-current');
  }, function (e) { deskError = 'Goal not added: ' + ((e && e.message) || e); deskDraw(); });
}
var deskList = null;
var deskListIndex = null;
function deskListElement(row, key) {
  deskListIndex = deskListIndex || ANSWER['spirit/element/row/script.js'].index(function () {  });
  var el = ANSWER['spirit/element/row/script.js'].create({
    kind: 'deskRow', key: key, index: deskListIndex, row: row,
    fields: DESK_LIST_FIELDS.map(function (name, i) { return { name: name, paint: function (r) { return deskRowCellParts(r)[i] || ''; } }; }),
  });
  var hosts = null;
  var mount = el.mount;
  var apply = el.apply;
  el.mount = function (h) { hosts = h; var out = mount.apply(el, arguments); deskArmRow(hosts); return out; };
  el.apply = function () { var out = apply.apply(el, arguments); deskArmRow(hosts); return out; };
  return el;
}
function deskArmRow(hosts) {
  var cell = hosts && hosts.yours;
  var b = cell && typeof cell.querySelector === 'function' ? cell.querySelector('[data-arming]') : null;
  if (!b) return;
  var id = b.getAttribute('data-id');
  var what = b.getAttribute('data-press');
  deskArming(b, b.getAttribute('data-arming'), function () { deskPress(id, what); });
}
var deskFiltersOn = { current: true, goalsOnly: false };
function deskPressFilter(name) {
  setTimeout(function () {
    var b = document.querySelector('#desk-list button[data-filter="' + name + '"]');
    if (b) b.click();
  }, 0);
}
function deskListFilter(values) {
  var v = values || {};
  var goalsOnly = v.goalsOnly === true;
  var current = !(v.current || {}).on;
  if (goalsOnly && current) {
    if (deskFiltersOn.current) { current = false; deskPressFilter('current'); } else { goalsOnly = false; deskPressFilter('goalsOnly'); }
  }
  deskFiltersOn = { current: current, goalsOnly: goalsOnly };
  return { currentGoalOnly: current, goalsOnly: goalsOnly, includeClosed: v.includeClosed === true };
}
function deskMountList() {
  var el = document.getElementById('desk-list');
  if (!el || deskList) return;
  deskLoadSearch(function () {
    deskNeed(DESK_DATA).then(function () {
    var P = ANSWER['spirit/element/search/script.js'] && ANSWER['spirit/element/search/script.js'].create ? ANSWER['spirit/element/search/script.js'] : null;
    var K = deskKept();
    if (!P || typeof P.create !== 'function' || deskList || !K) return;
    deskList = P.create(el, {
      data: K.handle('desk'),
      search: function (args, verb) { return deskVia.verb('spirit/app/desk/script.js', verb, args); },
      published: function (fn) { return typeof deskVia.onPublished === 'function' ? deskVia.onPublished(fn, 'desk') : function () {}; },
      branch: 'spirit/app/desk/script.js', verb: 'items.search',
      args: function (text, values) {
        var want = deskListFilter(values);
        var moved = want.currentGoalOnly !== deskFilter.currentGoalOnly || want.goalsOnly !== deskFilter.goalsOnly || want.includeClosed !== deskFilter.includeClosed;
        deskFilter.currentGoalOnly = want.currentGoalOnly; deskFilter.goalsOnly = want.goalsOnly; deskFilter.includeClosed = want.includeClosed;
        if (moved) { deskDrawToggles(); deskFilter.text = ''; deskSearchItems(); }
        return { text: text, currentGoalOnly: want.currentGoalOnly, goalsOnly: want.goalsOnly, includeClosed: want.includeClosed };
      },
      columns: [
        { field: 'mark', label: '' }, { field: 'type', label: '' }, { field: 'todo', label: 'to-do' },
        { field: 'yours', label: 'yours' }, { field: 'status', label: 'status', width: '16em' },
      ],
      filters: [
        { name: 'current', multi: true, choices: [{ value: 'on', word: 'Current Goal Only' }], test: function (row, v) {
          var only = !(v && v.on) && !deskFilter.goalsOnly;
          return !only || deskGoalOf(row) === deskCurrentGoal() ? 1 : 0;
        } },
        { name: 'goalsOnly', toggle: true, word: 'Goals Only', test: function (row, on) { return !on || row.goal === '' ? 1 : 0; } },
        { name: 'includeClosed', toggle: true, word: 'Include Closed', test: function (row, on) { return on || row.status !== 'closed' ? 1 : 0; } },
      ],
      element: function (row, key) { return deskListElement(row, key); },
      details: function (row, key) { deskOpenRow(String(key)); },
      empty: 'Nothing to show.',
    });
    deskSearchItems();
    deskList.redraw();
    });
  });
}

function deskTime(ms) {
  var T = ANSWER['spirit/time/script.js'];
  return deskEsc(T && Number(ms) ? T.clock(Number(ms)) : '');
}
var deskParts = Promise.resolve(typeof spirit !== 'undefined' && spirit.requireScript
  ? keepAnswer('spirit/element/armingButton/script.js') : null);
function deskArming(button, armedLabel, run) {
  if (!button) return;
  deskParts.then(function () {
    var A = typeof window !== 'undefined' && ANSWER['spirit/element/armingButton/script.js'];
    if (!A || typeof button.armed === 'function') return;
    A.attach(button, { label: button.textContent, armedLabel: armedLabel, run: run });
  }, function () {  });
}
function deskDrawGoAll() {
  var b = document.getElementById('desk-go-all');
  if (!b) return;
  var g = deskGoalRow();
  b.hidden = !(deskTab === 'list' && g && (g.buttons || []).indexOf('go-all') !== -1);
}
function deskGoAll() { var g = deskGoalRow(); if (g) deskPress(g.id, 'go-all'); }
function deskEndDesign() { var g = deskGoalRow(); if (g) deskPress(g.id, 'end-design'); }
function deskStartDesign() { var g = deskGoalRow(); deskPress(g && g.status !== 'closed' ? g.id : '', 'start-design'); }
function deskDraw() {
  deskDrawGoAll();
  var el = document.getElementById('desk-top');
  if (!el) return;
  var backup = document.getElementById('desk-backup');
  if (backup) backup.innerHTML = deskBackupHtml();
  deskDrawTabs();
  var err = document.getElementById('desk-list-error');
  if (err) err.innerHTML = deskError ? '<div class="job-start-error">' + deskEsc(deskError) + '</div>' : '';
  if (deskList) deskList.redraw(); else deskMountList();
}

var DESK_SEARCH = '/spirit/element/search/script.js';
var DESK_ROW_ELEMENT = '/spirit/element/row/script.js';
function deskLoadSearch(done) {
  Promise.all([deskNeed(DESK_ROW_ELEMENT), deskNeed(DESK_SEARCH)]).then(function () { done(); }, function () {  });
}

function deskOpenRow(id) {
  deskVia.callDialog('spirit/app/desk/element/deskDetails', { id: id });
}

var deskLoaded = false;
function deskLoad() {
  var reads = [
    deskAskBackup(),
  ];
  return Promise.all(reads.map(function (p) { return p.catch(function (e) { deskError = 'Desk could not read: ' + ((e && e.message) || e); }); }))
    .then(function () {
      deskLoaded = true;
      deskDraw();
    });
}
var DESK_BACKUP_JOB = 'spirit.app.backup';
var deskBackupWatched = null;
function deskBackupPaint() {
  var el = typeof document !== 'undefined' && document.getElementById ? document.getElementById('desk-backup') : null;
  if (el && deskLoaded) el.innerHTML = deskBackupHtml(); else deskDraw();
}
function deskAskBackup() {
  return Promise.resolve(window.spirit.requireScript('spirit/job/script.js')).then(function (b) {
    KEPT_BRANCHES['spirit/job/script.js'] = b || null;
    var J = keptRows('spirit/job/script.js');
    if (!J || typeof J.watch !== 'function') return;
    if (!deskBackupWatched) deskBackupWatched = J.watch(function (changed) { if (!changed || changed === DESK_BACKUP_JOB) deskBackupPaint(); });
  }, function () {  });
}
function deskBackupHtml() {
  var J = typeof window !== 'undefined' && window.spirit && keptRows('spirit/job/script.js');
  var j = J && typeof J.job === 'function' ? J.job(DESK_BACKUP_JOB) : null;
  var deskBackup = j && j.app && typeof j.app === 'object' && j.app.job && typeof j.app.job === 'object' ? j.app.job : null;
  if (!deskBackup) return '';
  var stale = !!deskBackup.lastError;
  return '<div class="' + (stale ? 'job-start-error' : 'job-manifest-note') + '">Backup: last check ' +
    (deskBackup.lastCheck ? deskTime(deskBackup.lastCheck) : 'never') + ', last copy ' +
    (deskBackup.lastCopy ? deskTime(deskBackup.lastCopy) : 'never') +
    (stale ? '; ' + deskEsc(deskBackup.lastError) : '') + '</div>';
}

function deskHeader() {
  keepAnswer('spirit/app/desk/element/appHeader/script.js').then(deskHeaderMove, function () {  });
}
function deskHeaderMove() {
  var old = document.getElementById('desk-bars');
  var AH = ANSWER['spirit/app/desk/element/appHeader/script.js'];
  if (!old || !old.parentNode || !AH) return;
  var head = AH.create(old.parentNode);
  old.parentNode.insertBefore(head, old);
  head.id = 'desk-bars';
  head.style.flex = 'none';
  while (old.firstChild) head.appendChild(old.firstChild);
  old.parentNode.removeChild(old);
}

module.exports = { create: function (container, opts) {
    deskOpts = opts || {};
    {
    container.innerHTML =
      '<div class="fill" style="overflow:hidden">' +
      '<div id="desk-bars" style="flex:none">' +
        '<div style="display:flex;align-items:center"><div id="desk-tabs" style="flex:1;display:flex;flex-wrap:wrap;align-items:center"></div>' +
          '<button type="button" id="desk-go-all" hidden>Go all</button></div>' +
      '</div>' +
      '<div id="desk-root" class="fill">' +
        '<div data-pane="list" class="fill"><div id="desk-backup"></div>' +
          '<div class="start-job-form card" id="desk-add-goal" hidden><label class="field-label grow">Add Goal' +
            '<input type="text" id="desk-goal-title" placeholder="title"></label>' +
            '<button type="button" id="desk-goal-add">Add</button></div>' +
          '<div id="desk-top" class="fill"><div id="desk-list-error"></div><div id="desk-list" class="fill"></div></div></div>' +
      '</div>' +
      '</div>';
    var FI = ANSWER['spirit/element/fieldInput/script.js'];
    var goalTitle = FI ? container.querySelector('#desk-goal-title') : null;
    if (goalTitle) FI.attach(goalTitle, 'spirit/type/string/label/script.js');
    deskHeader();
    deskWatchIcons(container);
    function show(tab) {
      var pane = tab;
      var panes = container.querySelectorAll('[data-pane]');
      if (!Array.prototype.some.call(panes, function (p) { return p.getAttribute('data-pane') === pane; })) { tab = 'list'; pane = 'list'; }
      Array.prototype.forEach.call(panes, function (p) {
        p.hidden = p.getAttribute('data-pane') !== pane;
      });
      deskTab = tab;
      deskDrawGoAll();
      deskDrawTabs();
    }
    function clicked(e, attr) {
      var el = e.target;
      while (el && el !== e.currentTarget && !(el.getAttribute && el.getAttribute(attr)) && !(el.id)) el = el.parentNode;
      return el && el !== e.currentTarget ? el : null;
    }
    document.getElementById('desk-tabs').addEventListener('click', function (e) {
      var el = clicked(e, 'data-tab');
      if (el && el.getAttribute && el.getAttribute('data-tab')) show(el.getAttribute('data-tab'));
    });
    show('list');
    document.getElementById('desk-top').addEventListener('click', function (e) {
      var t = e && e.target;
      var press = t && t.closest && t.closest('[data-press]');
      if (press) {
        if (e.stopPropagation) e.stopPropagation();
        if (press.hasAttribute && press.hasAttribute('data-arming')) return;
        deskPress(press.getAttribute('data-id'), press.getAttribute('data-press'));
        return;
      }
      var row = t && t.closest && t.closest('[data-row]');
      if (row) deskOpenRow(row.getAttribute('data-row'));
    });
    document.getElementById('desk-goal-add').addEventListener('click', function () { deskAddGoal(); });
    deskDrawToggles();
    deskMountList();
    deskArming(document.getElementById('desk-go-all'), 'Go all: sure?', deskGoAll);
    if (typeof deskVia.onPublished === 'function') deskVia.onPublished(deskOnPublished);
    deskLoadData();
    if (typeof deskVia.onReconnect === 'function') deskVia.onReconnect(function () { deskForgetKept(); deskSearchItems(); deskLoad(); });
    deskDraw();
    deskSearchItems();
    deskLoad();
    }
    if (typeof deskOpts.open !== 'function') keepAnswer('spirit/element/panel/script.js').then(function () { if (!deskStack && container.firstElementChild && ANSWER['spirit/element/panel/script.js']) deskStack = ANSWER['spirit/element/panel/script.js'].create(container, container.firstElementChild); });
    return { destroy: function () {
      deskHeard = [];
      if (typeof deskBackupWatched === 'function') deskBackupWatched();
      deskBackupWatched = null;
      if (deskList && typeof deskList.destroy === 'function') deskList.destroy();
      deskList = null;
      container.innerHTML = '';
    } };
} };
}());
}());
