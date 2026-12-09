'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/chat/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }

(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/app/chat/element/contactLabel/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/paragraph/script.js'); }
var chRoot = null;
var chPane = null;
var chPeer = '';
var chSearch = null;
function chEscapeHtml(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
var chSelf = '';
var chLines = {};
var chOrder = [];
var chCurrent = '';
var chMore = false;
var chLoadingOlder = false;
var chStyle = 'plain';
var chOpenSeq = 0;
var chSeen = {};
var CH_STYLES = ['plain', 'bubbles'];

var chParts = {};
function chEl(id) { return chParts[id] || null; }
var chIconPart = window.spirit && typeof window.spirit.requireScript === 'function'
  ? Promise.resolve(keepAnswer('spirit/element/icon/script.js')).then(null, function () {  })
  : Promise.resolve();
var chInterfaces = window.spirit && typeof window.spirit.requireScript === 'function'
  ? Promise.all(['spirit/app/chat/script.js', 'spirit/script.js', 'spirit/contact/script.js'].map(function (p) { return Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); })
    .concat([typeof window.spirit.requireScript === 'function' ? Promise.resolve(keepAnswer('spirit/app/chat/script.js')).catch(function () {}) : null]))
  : Promise.resolve();

function chData() { return (window.spirit && keptRows('spirit/app/chat/script.js')) || null; }
function chKeep(peer, lines) { var C = chData(); if (C && peer) C.keep(peer, lines); }

function chAsk(verb, args) {
  var S = window.spirit;
  return Promise.resolve(keepAnswer('spirit/app/chat/script.js')).then(function (b) { return b[verb](args || {}); }).then(function (body) {
    if (!body || body.ok === false) throw new Error((body && (body.code || body.error)) || 'the chat server did not answer');
    return body;
  }, function (e) { throw new Error((e && (e.code || e.message)) || 'the chat server did not answer'); });
}

function chSay(text) {
  var out = chEl('ch-status');
  if (out) out.textContent = text || '';
}


var CH_OFFERED = { name: 'offered', when: function () { return false; },
  test: function (row) { return row && row.key !== chSelf && row.blocked !== true ? 1 : 0; } };
function chMarkChats() {
  return chAsk('chats.search', {}).then(function (b) {
    var C = chData(); if (C) C.keepChats(b);
    ((b && b.items) || []).forEach(function (it) { if (it && it.key && chPane) chPane.mark(it.key, chWaiting(it.key) ? 'unanswered' : 'none'); });
  }, function () {  });
}

function chWaiting(key) {
  var row = chData() ? chData().chat(key) : null;
  if (!row || !(Number(row.unanswered) > 0)) return false;
  return !chSeen[key] || Number(row.created || 0) > chSeen[key];
}

function chMarkSeen(key, created) {
  if (!key || !created || (chSeen[key] && chSeen[key] >= created)) return;
  chSeen[key] = Number(created);
  if (chPane) chPane.mark(key, chWaiting(key) ? 'unanswered' : 'none');
}

function chShowCount(n) {
  var el = chEl('ch-title-count');
  if (!el) return;
  el.textContent = n > 0 ? n + ' new message' + (n === 1 ? '' : 's') : '';
}


function chKey(sent, seq) { return Number(sent) + ':' + Number(seq); }

function chAnsweredKey(re) {
  if (!re || !Number(re.seq)) return '';
  return chKey(re.writer === chPeer ? 0 : 1, re.seq);
}

function chBefore(a, b) {
  if (a.created !== b.created) return a.created < b.created;
  if (a.sent !== b.sent) return a.sent < b.sent;
  return a.seq < b.seq;
}

function chMark(l) {
  if (Number(l.sent) !== 1) return '';
  if (l.refused === 'unsent') return '⏳' || '⏳';
  if (!l.refused) return '✓' || '✓';
  return '❗' || '❗';
}

function chClock(ms) { return chPaint ? chPaint.clock(Number(ms)) : ''; }

function chQuoteText(l) {
  var k = chAnsweredKey(l.re);
  if (!k) return null;
  var at = chOrder.indexOf(chKey(l.sent, l.seq));
  if (at > 0 && chOrder[at - 1] === k) return null;
  var ans = chLines[k];
  if (!ans) return '…';
  var t = String(ans.line.text || '');
  return t.length > 80 ? t.slice(0, 80) + '…' : t;
}

function chPaintLine(entry) {
  var l = entry.line;
  var el = entry.el;
  el.className = 'ch-line ' + (Number(l.sent) === 1 ? 'ch-mine' : 'ch-theirs') +
    (chKey(l.sent, l.seq) === chCurrent ? ' current' : '');
  el.innerHTML = '';
  var quote = chQuoteText(l);
  if (quote !== null) {
    var q = document.createElement('div');
    q.className = 'ch-quote';
    q.textContent = quote;
    el.appendChild(q);
  }
  var text = document.createElement('div');
  text.className = 'ch-text';
  text.textContent = String(l.text || '');
  el.appendChild(text);
  var meta = document.createElement('span');
  meta.className = 'ch-meta';
  var mark = chMark(l);
  meta.textContent = chClock(l.created) + (mark ? ' ' + mark : '');
  if (l.refused && l.refused !== 'unsent') meta.title = 'refused: ' + l.refused;
  el.appendChild(meta);
}

function chUpsert(l) {
  var line = {
    sent: Number(l.sent), seq: Number(l.seq), created: Number(l.created || 0), text: String(l.text || ''),
    received: Number(l.received || 0), re: l.re || { writer: '', seq: 0 }, refused: String(l.refused || ''),
  };
  var key = chKey(line.sent, line.seq);
  var list = chEl('ch-lines');
  if (!list) return false;
  var entry = chLines[key];
  var fresh = !entry;
  if (fresh) {
    var el = document.createElement('div');
    el.setAttribute('data-sent', String(line.sent));
    el.setAttribute('data-seq', String(line.seq));
    entry = chLines[key] = { line: line, el: el };
  } else {
    entry.line = line;
  }
  chOrder = chOrder.filter(function (k) { return k !== key; });
  var at = chOrder.length;
  for (var i = 0; i < chOrder.length; i += 1) {
    if (chBefore(line, chLines[chOrder[i]].line)) { at = i; break; }
  }
  chOrder.splice(at, 0, key);
  var next = chOrder[at + 1] ? chLines[chOrder[at + 1]].el : null;
  list.insertBefore(entry.el, next);
  chPaintLine(entry);
  var below = chOrder[at + 1];
  chOrder.forEach(function (k) {
    if (k !== key && (k === below || chAnsweredKey(chLines[k].line.re) === key)) chPaintLine(chLines[k]);
  });
  return fresh;
}

function chSetCurrent(key) {
  if (!chLines[key]) return;
  var old = chCurrent;
  chCurrent = key;
  if (old && chLines[old]) chPaintLine(chLines[old]);
  chPaintLine(chLines[key]);
  if (chLines[key].el.scrollIntoView) chLines[key].el.scrollIntoView({ block: 'nearest' });
}

function chMove(how) {
  if (!chOrder.length) return;
  var i = chOrder.indexOf(chCurrent);
  if (how === 'ArrowUp') i = i <= 0 ? 0 : i - 1;
  else if (how === 'ArrowDown') i = i === -1 ? chOrder.length - 1 : Math.min(chOrder.length - 1, i + 1);
  else if (how === 'Home') i = 0;
  else if (how === 'End') i = chOrder.length - 1;
  chSetCurrent(chOrder[i]);
}

function chItemsToLines(items) {
  return (items || []).map(function (it) {
    try { return JSON.parse(it.label || '{}'); } catch (e) { return null; }
  }).filter(function (l) { return l && l.seq !== undefined && l.sent !== undefined; });
}

function chOpen(key) {
  if (!key) return;
  var mine = ++chOpenSeq;
  chPeer = key;
  chLines = {};
  chOrder = [];
  chCurrent = '';
  chMore = false;
  var list = chEl('ch-lines');
  if (list) list.innerHTML = '';
  var slot = chEl('ch-title-name');
  if (slot) {
    slot.innerHTML = '';
    ANSWER['spirit/app/chat/element/contactLabel/script.js'].create(slot, { key: key, editable: true });
  }
  var row = chData() ? chData().chat(key) : null;
  chShowCount(chWaiting(key) ? Number(row.unanswered) : 0);
  if (row) chMarkSeen(key, row.created);
  var box = chEl('ch-input');
  if (box) box.disabled = false;
  chSay('');
  if (chData()) chData().lines(key).forEach(chUpsert);
  return chAsk('chat.read', { peer: key, before: 0, after: 0 }).then(function (body) {
    if (mine !== chOpenSeq) return;
    chMore = !!body.more;
    chKeep(key, chItemsToLines(body.items));
    if (chOrder.length) chSetCurrent(chOrder[chOrder.length - 1]);
    var list2 = chEl('ch-lines');
    if (list2) list2.scrollTop = list2.scrollHeight;
  }, function (e) { if (mine === chOpenSeq) chSay('the chat could not be read: ' + e.message); });
}


function chOlder() {
  if (!chPeer || !chMore || chLoadingOlder || !chOrder.length) return;
  chLoadingOlder = true;
  var peer = chPeer;
  var list = chEl('ch-lines');
  var height = list ? list.scrollHeight : 0;
  chAsk('chat.read', { peer: peer, before: Number(chLines[chOrder[0]].line.created) || 0, after: 0 }).then(function (body) {
    chLoadingOlder = false;
    if (peer !== chPeer) return;
    chMore = !!body.more;
    chKeep(peer, chItemsToLines(body.items));
    if (list && list.scrollHeight > height) list.scrollTop = list.scrollHeight - height;
  }, function (e) { chLoadingOlder = false; chSay('older lines could not be read: ' + e.message); });
}

function chSend() {
  var box = chEl('ch-input');
  if (!box || !chPeer) return;
  var text = String(box.value || '');
  if (!text.trim()) return;
  var to = chPeer;
  var re = { writer: '', seq: 0 };
  var cur = chCurrent && chLines[chCurrent] && chLines[chCurrent].line;
  if (cur) re = { writer: cur.sent === 1 ? chSelf : chPeer, seq: cur.seq };
  box.value = '';
  chShowCount(0);
  chAsk('line.write', { to: to, text: text, re: re }).then(function (body) {
    if (to !== chPeer) return;
    var seq = Number(body.seq);
    if (seq && !(chData() && chData().line(to, 1, seq))) {
      chKeep(to, [{ sent: 1, seq: seq, created: Date.now(), text: text, re: re,
        refused: body.outcome === 'sent' ? '' : body.outcome === 'refused' ? 'refused' : 'unsent' }]);
      var list = chEl('ch-lines');
      if (list) list.scrollTop = list.scrollHeight;
    }
  }, function (e) {
    if (!box.value) box.value = text;
    chSay('not sent: ' + e.message);
  });
}

function chArrived(peer, l, fresh) {
  if (!l) return;
  chMarkChats();
  if (l.peer !== chPeer) return;
  if (Number(l.sent) === 0) chMarkSeen(l.peer, l.created);
  if (fresh) {
    chSetCurrent(chKey(l.sent, l.seq));
    var list = chEl('ch-lines');
    if (list) list.scrollTop = list.scrollHeight;
  }
}


var CH_WIDTH = { peers: 280, objects: 220 };
var CH_WIDTH_MIN = 160;
var CH_WIDTH_MAX = 640;
function chClampWidth(n, fallback) {
  var v = Math.round(Number(n));
  if (!(v > 0)) return fallback;
  return Math.max(CH_WIDTH_MIN, Math.min(CH_WIDTH_MAX, v));
}

function chApplyStyle() {
  var root = chRoot;
  if (!root) return;
  root.className = 'ch-app ch-style-' + chStyle;
}


var chElements = Promise.all(['spirit/element/search/contact/script.js', 'spirit/app/chat/element/contactLabel/script.js', 'spirit/element/fieldInput/script.js'].map(function (p) { return keepAnswer(p); }));

function chCreate(container) {
  var gone = false;
  chElements.then(function () { if (!gone) chMount(container); }, function () { container.textContent = 'Chat could not be loaded.'; });
  return { destroy: function () {
    gone = true;
    chStops.splice(0).forEach(function (stop) { try { stop(); } catch (e) {  } });
    if (chPane && typeof chPane.destroy === 'function') chPane.destroy();
    if (chSearch && typeof chSearch.destroy === 'function') chSearch.destroy();
    chSearch = null; chPane = null; chRoot = null; container.innerHTML = '';
  } };
}
var chStops = [];
function chKeep(stop) {
  if (typeof stop !== 'function') return;
  if (chRoot) chStops.push(stop); else stop();
}

function chMount(container) {
    chStyle = 'plain';
    CH_WIDTH.peers = 280;
    CH_WIDTH.objects = 220;
    chSeen = {};
    var root = document.createElement('div');
    chRoot = root;
    container.appendChild(root);
    function make(tag, id, cls, attrs) {
      var e = document.createElement(tag);
      if (cls) e.className = cls;
      Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      if (id) chParts[id] = e;
      return e;
    }
    var css = make('style');
    css.textContent =
      '.ch-app { display: flex; height: calc(100vh - 120px); min-height: 320px; overflow: hidden; }' +
      '.ch-left { flex: 0 0 auto; display: flex; flex-direction: column; overflow: hidden; }' +
      '.ch-right { flex: 0 0 auto; overflow-y: auto; opacity: 0.6; font-size: 13px; }' +
      '.ch-divider { flex: 0 0 6px; cursor: col-resize; background: rgba(255, 255, 255, 0.12); border-radius: 3px; touch-action: none; }' +
      '.ch-divider:hover { background: rgba(255, 255, 255, 0.3); }' +
      '.ch-app [hidden] { display: none !important; }' +
      '.ch-fold { flex: 0 0 auto; align-self: flex-start; background: none; border: none; cursor: pointer; font-size: 16px; }' +
      '.ch-centre { flex: 1; min-width: 0; display: flex; flex-direction: column; }' +
      '.ch-title { display: flex; align-items: center; font-size: 18px; font-weight: 600; }' +
      '.ch-title-name { flex: 1; min-width: 0; }' +
      '.ch-title-count { font-size: 13px; font-weight: 400; opacity: 0.75; }' +
      '.ch-lines { flex: 1; overflow-y: auto; display: flex; flex-direction: column; outline: none; }' +
      '.ch-line { border-radius: 8px; cursor: pointer; }' +
      '.ch-line.current { outline: 1px solid #5b8def; }' +
      '.ch-quote { font-size: 12px; opacity: 0.7; border-left: 3px solid #5b8def; }' +
      '.ch-text { white-space: pre-wrap; word-break: break-word; }' +
      '.ch-meta { font-size: 11px; opacity: 0.6; }' +
      '.ch-style-plain .ch-line { display: flex; align-items: baseline; flex-wrap: wrap; }' +
      '.ch-style-plain .ch-mine .ch-text { font-weight: 500; }' +
      '.ch-style-bubbles .ch-line { max-width: 70%; }' +
      '.ch-style-bubbles .ch-mine { align-self: flex-end; background: #0f3460; }' +
      '.ch-style-bubbles .ch-theirs { align-self: flex-start; background: #2a2f3a; }' +
      '.ch-style-bubbles .ch-meta { display: block; text-align: right; }' +
      '.ch-input { width: 100%; min-height: 3em; resize: vertical; font: inherit; }' +
      '.ch-status { font-size: 13px; color: #ff8080; }' +
      '.ch-status:empty { display: none; }';
    root.appendChild(css);
    root.appendChild(make('button', 'ch-fold-peers', 'ch-fold', { type: 'button', title: 'fold the peers away', 'data-fold': 'peers' }));
    root.appendChild(make('div', 'ch-left', 'ch-left', { 'data-pane': 'peers' }));
    root.appendChild(make('div', 'ch-divider-left', 'ch-divider', { 'data-divider': 'left', title: 'drag to resize' }));
    var centre = make('div', null, 'ch-centre', { 'data-pane': 'chat' });
    var titleBar = make('div', null, 'ch-title');
    var name = make('span', 'ch-title-name', 'ch-title-name');
    name.textContent = 'choose a peer';
    titleBar.appendChild(name);
    titleBar.appendChild(make('span', 'ch-title-count', 'ch-title-count'));
    var styleSel = make('select', 'ch-style', null, { title: 'how lines look' });
    [['plain', 'plain'], ['bubbles', 'bubbles']].forEach(function (o) {
      var opt = document.createElement('option');
      opt.value = o[0];
      opt.textContent = o[1];
      styleSel.appendChild(opt);
    });
    titleBar.appendChild(styleSel);
    centre.appendChild(titleBar);
    centre.appendChild(make('div', 'ch-search', 'ch-search'));
    centre.appendChild(make('div', 'ch-lines', 'ch-lines', { tabindex: '0' }));
    centre.appendChild(make('div', 'ch-status', 'ch-status'));
    var input = make('textarea', 'ch-input', 'ch-input', { placeholder: 'Enter sends, Shift+Enter a new line' });
    input.disabled = true;
    ANSWER['spirit/element/fieldInput/script.js'].attach(input, 'spirit/type/string/paragraph/script.js');
    centre.appendChild(input);
    root.appendChild(centre);
    root.appendChild(make('div', 'ch-divider-right', 'ch-divider', { 'data-divider': 'right', title: 'drag to resize' }));
    var objectsPane = make('div', 'ch-right', 'ch-right', { 'data-pane': 'objects' });
    objectsPane.textContent = 'objects arrive here once file transfer exists';
    root.appendChild(objectsPane);
    root.appendChild(make('button', 'ch-fold-objects', 'ch-fold', { type: 'button', title: 'fold the objects away', 'data-fold': 'objects' }));
    chApplyStyle();

    function sizePanes() {
      [['ch-left', CH_WIDTH.peers], ['ch-right', CH_WIDTH.objects]].forEach(function (pw) {
        var el = chEl(pw[0]);
        el.style.width = pw[1] + 'px';
      });
    }
    sizePanes();

    function fold(which, paneId, dividerId, openGlyph, foldedGlyph) {
      var btn = chEl('ch-fold-' + which);
      var paneEl = chEl(paneId);
      var divider = chEl(dividerId);
      function paint() {
        var glyph = paneEl.hidden ? foldedGlyph : openGlyph;
        var I = ANSWER['spirit/element/icon/script.js'];
        btn.textContent = '';
        if (I && typeof I.create === 'function') I.create(btn, { glyph: glyph }); else btn.textContent = glyph;
      }
      btn.addEventListener('click', function () {
        paneEl.hidden = !paneEl.hidden;
        divider.hidden = paneEl.hidden;
        paint();
      });
      paint();
      chIconPart.then(paint);
    }
    fold('peers', 'ch-left', 'ch-divider-left', '◀️' || '◀', '▶️' || '▶');
    fold('objects', 'ch-right', 'ch-divider-right', '▶️' || '▶', '◀️' || '◀');

    function drag(dividerId, which, sign) {
      var divider = chEl(dividerId);
      divider.addEventListener('pointerdown', function (event) {
        if (event.button !== undefined && event.button !== 0) return;
        if (event.preventDefault) event.preventDefault();
        var startX = Number(event.clientX) || 0;
        var startW = CH_WIDTH[which];
        function move(e) {
          CH_WIDTH[which] = chClampWidth(startW + sign * ((Number(e.clientX) || 0) - startX), startW);
          sizePanes();
        }
        function up(e) {
          move(e);
          document.removeEventListener('pointermove', move);
          document.removeEventListener('pointerup', up);
        }
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
      });
    }
    drag('ch-divider-left', 'peers', 1);
    drag('ch-divider-right', 'objects', -1);

    var left = document.createElement('div');
    left.className = 'fill';
    chEl('ch-left').appendChild(left);
    chPane = ANSWER['spirit/element/search/contact/script.js'].create(left, {
      face: 'pane', filters: [CH_OFFERED],
      statuses: [{ status: 'none' }, { status: 'unanswered', glyph: '⌛' }],
    });
    chPane.addEventListener('change', function () { if (chPane.value) chOpen(chPane.value); });
    chMarkChats();

    var chSearchRows = null;
    var chPaint = null;
    function chSearchRow(row) {
      var R = ANSWER['spirit/element/row/script.js'];
      var l = row || {};
      chSearchRows = chSearchRows || R.index(function () {});
      return R.create({
        kind: 'chatLine', key: String(l.key || ''), index: chSearchRows, row: l,
        fields: [
          { name: 'created', paint: function (v) { return chEscapeHtml(v.created && chPaint ? chPaint.local(Number(v.created)) : ''); } },
          { name: 'who', paint: function (v) { return Number(v.sent) === 1 ? 'me' : 'them'; } },
          { name: 'text', paint: function (v) { return chEscapeHtml(String(v.text || '')); } },
        ],
        actions: [],
      });
    }
    Promise.all([keepAnswer('spirit/element/search/script.js'), keepAnswer('spirit/element/row/script.js'), keepAnswer('spirit/app/chat/script.js'), Promise.resolve(window.spirit.requireScript('spirit/time/script.js')).then(function (m) { chPaint = m; })]).then(function () {
      var C = chData();
      if (!C) return;
      chSearch = ANSWER['spirit/element/search/script.js'].create(chEl('ch-search'), {
        data: C.branch,
        search: function (body) {
          var a = body || {};
          var peer = chPeer;
          if (!peer) return Promise.resolve({ status: 200, body: { items: [], more: false } });
          return chAsk('chat.search', { peer: peer, text: String(a.text || ''), who: String(a.who || '') }).then(function (b) {
            var items = chItemsToLines((b && b.items) || []).map(function (l) {
              l.peer = peer;
              return { key: C.keyOf(peer, l.sent, l.seq), label: JSON.stringify(l) };
            });
            return { status: 200, body: { items: items, more: !!(b && b.more) } };
          });
        },
        branch: 'spirit/app/chat/script.js',
        verb: 'chat.search',
        args: function (text, filters) { return { text: text, who: filters.who === 'both' ? '' : filters.who }; },
        columns: [{ field: 'created', label: 'When', sort: 'date' }, { field: 'who', label: '' }, { field: 'text', label: 'Line' }],
        filters: [{ name: 'who', choices: [{ value: 'both', word: 'both' }, { value: 'me', word: 'me' }, { value: 'them', word: 'the other' }],
          test: function (l, v) {
            if (!l || l.peer !== chPeer) return 0;
            return v === 'me' ? (Number(l.sent) === 1 ? 1 : 0) : v === 'them' ? (Number(l.sent) === 0 ? 1 : 0) : 1;
          } }],
        element: chSearchRow,
        face: 'dropdown',
        placeholder: 'search this chat…',
        pick: function (l) {
          if (!l) return;
          var peer = chPeer;
          chSetCurrent(chKey(l.sent, l.seq));
          var one = function (body) { chKeep(peer, chItemsToLines((body && body.items) || []).slice(0, 1)); };
          chAsk('chat.read', { peer: peer, before: Number(l.created) || 0, after: 0 }).then(one)
            .then(function () { return chAsk('chat.read', { peer: peer, before: 0, after: Number(l.created) || 0 }); }).then(one)
            .catch(function () {  });
        },
        empty: 'Type words to search this chat.',
      });
    }, function () {  });

    var lines = chEl('ch-lines');
    lines.addEventListener('click', function (event) {
      var t = event.target;
      if (!t || !t.closest) return;
      if (t.closest('.ch-quote')) {
        var line = t.closest('[data-seq]');
        var entry = line && chLines[chKey(line.getAttribute('data-sent'), line.getAttribute('data-seq'))];
        var k = entry && chAnsweredKey(entry.line.re);
        if (k && chLines[k]) { chSetCurrent(k); return; }
      }
      var hit = t.closest('[data-seq]');
      if (hit) chSetCurrent(chKey(hit.getAttribute('data-sent'), hit.getAttribute('data-seq')));
    });
    lines.addEventListener('keydown', function (event) {
      if (['ArrowUp', 'ArrowDown', 'Home', 'End'].indexOf(event.key) === -1) return;
      if (event.preventDefault) event.preventDefault();
      chMove(event.key);
    });
    lines.addEventListener('scroll', function () { if (lines.scrollTop <= 0) chOlder(); });

    chEl('ch-input').addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' || event.shiftKey) return;
      if (event.preventDefault) event.preventDefault();
      chSend();
    });

    var style = chEl('ch-style');
    style.value = chStyle;
    style.addEventListener('change', function () {
      chStyle = CH_STYLES.indexOf(style.value) !== -1 ? style.value : 'plain';
      chApplyStyle();
    });


    Promise.resolve(keepAnswer('spirit/app/chat/script.js')).then(function () {
      var C = chData();
      if (!C) return;
      chKeep(C.watch(function (peer, line) { if (peer && peer === chPeer) chUpsert(line); }));
      chKeep(C.published(chArrived));
    }, function () {  });
    Promise.resolve(keepAnswer('spirit/app/chat/script.js')).then(function () {
      var C = chData();
      if (C && typeof C.forgot === 'function') chKeep(C.forgot(function () { if (chPane) chPane.refresh(); chMarkChats(); if (chPeer) chOpen(chPeer); }));
    }, function () {  });
    Promise.all([window.spirit.readyPromise, chInterfaces]).then(function () { return keepAnswer('spirit/script.js'); }).then(function (n) { return n.card({}); }).then(function (b) {
      chSelf = String((b && (b.publicKey || (b.card && b.card.publicKey))) || '');
    }, function () {  });
}

  module.exports = { create: chCreate };
}());
}());
