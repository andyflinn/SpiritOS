'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it, a new-shape branch's
// as client, an old-shape branch's as data.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/chat/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
// spirit/run/spirit/app/chat/element/script.js
// THE CHAT APP'S ELEMENT (goal/G43.31; Andy: "the app-element must be spirit/app/chat/element/script.js", "all it's custom (app
// specific) elements go into spirit/app/chat/element/"), what was chatter.js, the face of this node's chat server
// (./server/server.js), goal/G4.9 to G4.11. Its contract and its test: ./test/element.md and ./test/element.js.
//
//   spirit.app.chat.element.create(container, { open }) -> { destroy() }
//
// The chat server is faceless and knows keys only; this element is everything a person sees. It asks its server through
// the chat branch spirit.requireScript binds (spirit.chat.<verb>), and hears every kept line through the chat branch's cache
// (spirit.app.chat.client); nothing is handed to it (goal/G43.24). It builds with the shell's elements: the peer pane is the contact
// search (spirit/element/search/contact/script.js) in pane face, every name a contactLabel.
//
// THREE PANES (the objects pane on the right is empty until file transfer, goal/G4.12):
//   LEFT, the contacts (G4.10, goal/G29.9): every contact the contact branch's cache keeps, less this node and every
//   blocked one (Andy: "a blocked contact should not be offered to the chatter user at all."); ⌛ while a contact has
//   unanswered lines, never the number in the pane ("use ICON:WAITING": a dot read as presence); a click opens that
//   chat, and its first line goes line.write {to}.
//   CENTRE, one chat (G4.11): its contact named in the pane's own title bar; lines placed by their data, never by
//   arrival, a line published again updated in place; one current line, which an arrival becomes and a click or the
//   arrow, Home and End keys move; a reply answers the current line and quotes it; the popular marks, ⏳ travelling,
//   ✓ kept by the peer, ❗ refused, no read mark (Andy: "we won't support \"read\""); Enter sends, Shift+Enter a new
//   line; older lines by before on a scroll to the top, no paging; plain or speech bubbles, chosen in the title bar
//   and kept for the open of the page only (goal/G43.31, Q1: "drop them, we'll find a better, more general way soon. oos.").

// IT PUTS NO NAME ON THE WINDOW (goal/G47.1; Andy: "a test \"does NOT pullute the windows namespace\" NOW!!!!"): the whole
// file runs inside one function, so its names stay its own; what it shares is its element, on the spirit object.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/app/chat/element/contactLabel/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/fieldInput/script.js');
  // ITS FIELDS' TYPES, REQUIRED HERE BY THEIR FULL PATHS (goal/G49.13; Andy: "The UI elements need to know which spirit/type
  // their fields are and require that type"): the types fieldInput holds its fields to.
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/paragraph/script.js'); }
var chRoot = null;        // the app's root element, its look a class on it
var chPane = null;        // the peer pane (contactSelector, face pane)
var chPeer = '';          // the key of the chat shown
var chSearch = null;      // the open chat's search, the shared list (goal/G29.18)
function chEscapeHtml(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
var chSelf = '';          // this node's key, for a reply to one of its own lines
var chLines = {};         // 'sent:seq' -> {line, el}
var chOrder = [];         // the keys of chLines, by the line's data
var chCurrent = '';       // the current line's key
var chMore = false;       // the server cut the chat: older lines exist
var chLoadingOlder = false;
var chStyle = 'plain';
var chOpenSeq = 0;        // the newest openChat wins
var chSeen = {};          // per peer, the newest line time already shown here, for this open of the page only
var CH_STYLES = ['plain', 'bubbles'];

// The app's own elements, built once at mount and held here.
var chParts = {};
function chEl(id) { return chParts[id] || null; }
// THE ICON ELEMENT, LOADED BY THE APP ITSELF (goal/G41.23, rule/26): through the one loader, once.
var chIconPart = window.spirit && typeof window.spirit.requireScript === 'function'
  ? Promise.resolve(keepAnswer('spirit/element/icon/script.js')).then(null, function () { /* the arrows stay text */ })
  : Promise.resolve();
// THE INTERFACES IT USES, IT LOADS ITSELF (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING INTERFACES IT FUCKING
// NEEDS"; spirit/testicle/test/browser/pageRules/script.js): chat's own, the node's (its card) and contacts' (the peers it lists), and
// chat's cache manager; none is left to another part having loaded it first.
var chInterfaces = window.spirit && typeof window.spirit.requireScript === 'function'
  ? Promise.all(['spirit/app/chat/script.js', 'spirit/script.js', 'spirit/contact/script.js'].map(function (p) { return Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); })
    .concat([typeof window.spirit.requireScript === 'function' ? Promise.resolve(keepAnswer('spirit/app/chat/script.js')).catch(function () {}) : null]))
  : Promise.resolve();

// THE LINES ARE THE chat BRANCH'S CACHE (goal/G41.28; Andy: "anything not using the new spiritData.js and it's
// buddies clientCacheManager.js must do so in this item. no exceptions."): every line a read, a search or a send brings is
// kept by the branch's cache manager (spirit.app.chat.client.keep), and every line the server publishes too; the window places
// a line of the open chat from there (its watch), and an arrival (its published) is read, made current and scrolled to.
// chLines holds the window's own elements, each with the line it paints.
function chData() { return (window.spirit && keptRows('spirit/app/chat/script.js')) || null; }
function chKeep(peer, lines) { var C = chData(); if (C && peer) C.keep(peer, lines); }

// ITS SERVER THROUGH THE SPIRIT OBJECT (goal/G43.24): the chat branch, bound by the one loader; a refusal throws its code.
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

// ── THE PEERS (G4.10) ────────────────────────────────────────────────

// chats.search's rows carry the record as label: {peer, created, sent, seq, unanswered}. The pane is handed keys alone
// (the label element names them); the record only decides the mark.
//
// ONE PANE, THE CONTACTS (goal/G29.9, goal/G41.28): the contact search in pane face, a view of the contacts the contact
// branch's cache keeps (Andy, Q25: "WHY wouldn't chatter use the the contacts in spirit.data?"), less this node and every
// blocked contact, by one hidden filter ("Why can't chatter insert a hidden filter when it draws contacts?"); a new chat
// starts from any of them.
var CH_OFFERED = { name: 'offered', when: function () { return false; },
  test: function (row) { return row && row.key !== chSelf && row.blocked !== true ? 1 : 0; } };
// THE ⌛ MARKS: the chats (chats.search, the record {peer, created, sent, seq, unanswered}), kept in the chat branch's
// cache, decide which contact has a line waiting. Exactly the verb's keys: the app server refuses any other shape
// (appServer.js, no-such-argument).
function chMarkChats() {
  return chAsk('chats.search', {}).then(function (b) {
    var C = chData(); if (C) C.keepChats(b);
    ((b && b.items) || []).forEach(function (it) { if (it && it.key && chPane) chPane.mark(it.key, chWaiting(it.key) ? 'unanswered' : 'none'); });
  }, function () { /* no marks */ });
}

// READING RESETS THE COUNT (Andy, goal/G4.10: "it's the fact that they're now reading that should reset the counter,
// and make the hourglass disappear"; "keep the waiting count"). The count is the chat server's unanswered; ⌛ shows
// while it is above zero and a line newer than the newest one shown here exists. Kept in this app's folder on the
// node, never sent: there is still no read mark (Andy: "we won't support \"read\"").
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

// ── ONE CHAT (G4.11) ─────────────────────────────────────────────────

function chKey(sent, seq) { return Number(sent) + ':' + Number(seq); }

// The line a re names, in this chat: the peer's when the writer is the peer, this node's otherwise.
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

// A line's time of day, by the one shared painter (goal/G49.59): spirit/time/script.js clock(ms), '' until it has loaded.
function chClock(ms) { return chPaint ? chPaint.clock(Number(ms)) : ''; }

function chQuoteText(l) {
  var k = chAnsweredKey(l.re);
  if (!k) return null;
  // No quote for the line right above (Andy, goal/G4.10: "maybe leave it out when that line immediately precedes the
  // answer"); a line placed between them later brings it back.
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

// Placed by its data, never by its arrival; a line already drawn is updated in place. Answers whether it was new.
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
  // A reply drawn before its answered line gets its quote now, and the line after this one is drawn again: whether
  // its quote shows depends on what now stands right above it.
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
  // The count is said once, as the chat opens ("Andy: 35 new messages"), and the chat is then read.
  var row = chData() ? chData().chat(key) : null;
  chShowCount(chWaiting(key) ? Number(row.unanswered) : 0);
  if (row) chMarkSeen(key, row.created);
  var box = chEl('ch-input');
  if (box) box.disabled = false;
  chSay('');
  // What is kept of this chat already is drawn at once; the read brings the rest.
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

// A line's time as chat.read takes it: a UTC time, milliseconds since 1970, 0 for none (goal/G48.4, Q5).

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
    // Kept where the reader was: the older lines grow above what was shown.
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
  // Answering drops the count (Andy: "as soon as andy responds, drop the count, and hide the hourglass").
  chShowCount(0);
  chAsk('line.write', { to: to, text: text, re: re }).then(function (body) {
    if (to !== chPeer) return;
    var seq = Number(body.seq);
    // The publish may have kept it already, with a newer mark; it is never overwritten by this answer.
    if (seq && !(chData() && chData().line(to, 1, seq))) {
      chKeep(to, [{ sent: 1, seq: seq, created: Date.now(), text: text, re: re,
        refused: body.outcome === 'sent' ? '' : body.outcome === 'refused' ? 'refused' : 'unsent' }]);
      var list = chEl('ch-lines');
      if (list) list.scrollTop = list.scrollHeight;
    }
  }, function (e) {
    // Nothing kept, so nothing lost: what was typed goes back in the box.
    if (!box.value) box.value = text;
    chSay('not sent: ' + e.message);
  });
}

// A LINE THE SERVER PUBLISHED, once the branch's cache keeps it (spirit.app.chat.client.published): every kept line, written or
// received. The window has placed it already (its watch); another chat's line marks the peer list again only, and a new
// line of the open chat is read, made current and scrolled to.
function chArrived(peer, l, fresh) {
  if (!l) return;
  chMarkChats();
  if (l.peer !== chPeer) return;
  // A line of theirs arriving in the open chat is read as it is drawn.
  if (Number(l.sent) === 0) chMarkSeen(l.peer, l.created);
  if (fresh) {
    chSetCurrent(chKey(l.sent, l.seq));
    var list = chEl('ch-lines');
    if (list) list.scrollTop = list.scrollHeight;
  }
}

// ── THE LOOK (G4.11) ─────────────────────────────────────────────────

// The look and the two side panes' widths (goal/G4.10: Andy, "possibly change theirs size by dragging the pane boundary").
// NOTHING OF THEM IS KEPT (goal/G43.31, Q1, Andy: "drop them, we'll find a better, more general way soon. oos."): the old
// shell's file store that kept them, with the seen marks, is gone; each open starts plain, at the default widths.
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

// ── THE APP ──────────────────────────────────────────────────────────

// WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the contact selector (its peer pane) and the contact label, before it
// mounts, so no shell has to have put them on the page.
var chElements = Promise.all(['spirit/element/search/contact/script.js', 'spirit/app/chat/element/contactLabel/script.js', 'spirit/element/fieldInput/script.js'].map(function (p) { return keepAnswer(p); }));

// AN ELEMENT (goal/G43.31): made in the pane the app selector's tile hands it; no old shell's activateApp.
function chCreate(container) {
  var gone = false;
  chElements.then(function () { if (!gone) chMount(container); }, function () { container.textContent = 'Chat could not be loaded.'; });
  return { destroy: function () {
    gone = true;
    // Every watch it took let go (rule/8), its contact pane's with it.
    chStops.splice(0).forEach(function (stop) { try { stop(); } catch (e) { /* its own */ } });
    if (chPane && typeof chPane.destroy === 'function') chPane.destroy();
    // ITS SEARCH GOES WITH IT (goal/G48.4, Andy: "make sure that elements get cleaned up"): the shared list it made, and the
    // listeners that list put on the page.
    if (chSearch && typeof chSearch.destroy === 'function') chSearch.destroy();
    chSearch = null; chPane = null; chRoot = null; container.innerHTML = '';
  } };
}
// The releases of what the open chat watches; one taken after the app was destroyed is let go at once.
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
    // ITS SPACING IS shell.css's (goal/G47.1, box v109: "style issues like margin, padding and gap do NOT belong in UI
    // scripts: no UI script sets them"): gap, padding and margin of every class below stand there, the same values.
    var css = make('style');
    css.textContent =
      // overflow hidden: the box it puts in its container declares its constraint (-browser, goal/G47.1).
      '.ch-app { display: flex; height: calc(100vh - 120px); min-height: 320px; overflow: hidden; }' +
      '.ch-left { flex: 0 0 auto; display: flex; flex-direction: column; overflow: hidden; }' +
      '.ch-right { flex: 0 0 auto; overflow-y: auto; opacity: 0.6; font-size: 13px; }' +
      '.ch-divider { flex: 0 0 6px; cursor: col-resize; background: rgba(255, 255, 255, 0.12); border-radius: 3px; touch-action: none; }' +
      '.ch-divider:hover { background: rgba(255, 255, 255, 0.3); }' +
      // A folded pane and its boundary: [hidden] would lose to the panes' own display: flex.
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
    // THREE PANES (G4.9): peers left, the chat centre, objects right, each side pane folding toward its own window
    // edge by a button there, and sized by dragging the boundary between it and the chat.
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
    // THIS CHAT, SEARCHED (goal/G29.18): the shared list over chat.search, its own box, a who filter.
    centre.appendChild(make('div', 'ch-search', 'ch-search'));
    centre.appendChild(make('div', 'ch-lines', 'ch-lines', { tabindex: '0' }));
    centre.appendChild(make('div', 'ch-status', 'ch-status'));
    var input = make('textarea', 'ch-input', 'ch-input', { placeholder: 'Enter sends, Shift+Enter a new line' });
    input.disabled = true;
    // ITS LIMIT, fieldInput's chat line (1024 bytes; goal/G47.1, -browser: "every input it draws has a maxlength").
    ANSWER['spirit/element/fieldInput/script.js'].attach(input, 'spirit/type/string/paragraph/script.js');
    centre.appendChild(input);
    root.appendChild(centre);
    root.appendChild(make('div', 'ch-divider-right', 'ch-divider', { 'data-divider': 'right', title: 'drag to resize' }));
    // Empty until file transfer (goal/G4.12, deferred); shown so its fold can be tried (Andy: "i kind of expected
    // to see the empty right-hand pane, so i could test it's collapsibility").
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

    // Each side pane folds toward its own edge (G4.9): the button points the way the pane will move.
    function fold(which, paneId, dividerId, openGlyph, foldedGlyph) {
      var btn = chEl('ch-fold-' + which);
      var paneEl = chEl(paneId);
      var divider = chEl(dividerId);
      // goal/G41.23: the arrow is an icon (Andy: "this element will replace icons painting all shell elements and apps."),
      // through spirit/element/icon/script.js once it has loaded (chIconPart), its glyph as text until then.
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

    // A boundary dragged resizes the side pane beside it; the width is kept when the drag ends.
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

    // goal/G29.9: one pane over the book and the chats.
    // A LIST GETS A BOX OF A STATED SIZE (rule/16): a fill box in the peers pane, which fills the app's height, the list
    // scrolling inside it.
    var left = document.createElement('div');
    left.className = 'fill';
    chEl('ch-left').appendChild(left);
    chPane = ANSWER['spirit/element/search/contact/script.js'].create(left, {
      face: 'pane', filters: [CH_OFFERED],
      // Waiting lines as ⌛, not a dot that reads as presence (Andy, goal/G4.10: "use ICON:WAITING").
      statuses: [{ status: 'none' }, { status: 'unanswered', glyph: '⌛' }],
    });
    chPane.addEventListener('change', function () { if (chPane.value) chOpen(chPane.value); });
    chMarkChats();

    // THIS CHAT, SEARCHED (goal/G29.18; Andy, 2026-10-18: "the chat window itself can then have a search", and "the
    // chat-history-search should have filters me, other person or both"). The shared list, asking the chat server's
    // chat.search for the open chat's lines; nothing is asked until words are typed. A row is keyed by its chat as
    // well, so a line of another chat held from an earlier search never stands for this one; a press puts the line
    // in view when the window holds it.
    // A VIEW OF THE CHATS' LINES IN the spirit object (goal/G41.28): the probability search over the lines the chat
    // branch's cache keeps (spirit.app.chat.client.branch), each line the shared row element; the open chat's alone, by the
    // who filter. Asked of the chat server's chat.search once words are typed; every line found is seated in the branch and
    // so joins the history (Andy, 2026-10-18: "all found lines are added to the chat, if they're missing, that won't
    // hurt"), each by its time.
    var chSearchRows = null;
    var chPaint = null; // spirit/time/script.js, the one painter of a time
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
        // ITS OWN DATA SOURCE (goal/G43.24: the search is handed no api): chat.search for the open peer.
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
        // A DROPDOWN, AND A PICK IS A LINE IN THE HISTORY (Andy, 2026-10-18: "can that chat history thing be a dropdown,
        // when a line is selected it inserts it's hole content into the shown chat history, if it's missing, and the
        // selected line becomes the currently selected line in the chat history?"): the line is in its place by time,
        // kept already, and becomes the current line, the one a reply quotes (chSend).
        face: 'dropdown',
        placeholder: 'search this chat…',
        // AND ITS CONTEXT (Andy: "make sure the lines befor and after the selected one are added to the chat, so that
        // context is visible..."): the line right before it and the line right after, one ask each, one after the other.
        pick: function (l) {
          if (!l) return;
          var peer = chPeer;
          chSetCurrent(chKey(l.sent, l.seq));
          var one = function (body) { chKeep(peer, chItemsToLines((body && body.items) || []).slice(0, 1)); };
          chAsk('chat.read', { peer: peer, before: Number(l.created) || 0, after: 0 }).then(one)
            .then(function () { return chAsk('chat.read', { peer: peer, before: 0, after: Number(l.created) || 0 }); }).then(one)
            .catch(function () { /* the picked line stands; its neighbours come with the next read */ });
        },
        empty: 'Type words to search this chat.',
      });
    }, function () { /* the chat is not searched */ });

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

    // PRESENCE, as Contacts shows it (goal/G4.10: "same green and white dots i see in contacts"): the peers pane is the one
    // contact list (goal/G43.32), whose rows paint each contact's dot from the contact branch's cache themselves.

    // The lines as the chat branch's cache keeps them: placed in the open chat as they change, an arrival read.
    Promise.resolve(keepAnswer('spirit/app/chat/script.js')).then(function () {
      var C = chData();
      if (!C) return;
      chKeep(C.watch(function (peer, line) { if (peer && peer === chPeer) chUpsert(line); }));
      chKeep(C.published(chArrived));
    }, function () { /* no lines are kept: the chat says so as it is read */ });
    // THE STREAM BACK AFTER A DROP (Andy: "this should work without a hickup"): the spirit object forgets what it kept on a
    // reconnect, and the chat branch's cache says so (forgot), so the chats and the open chat are asked again. The element
    // takes no stream of its own (only the spirit object does).
    Promise.resolve(keepAnswer('spirit/app/chat/script.js')).then(function () {
      var C = chData();
      if (C && typeof C.forgot === 'function') chKeep(C.forgot(function () { if (chPane) chPane.refresh(); chMarkChats(); if (chPeer) chOpen(chPeer); }));
    }, function () { /* nothing kept, nothing forgotten */ });
    // This node's key, for a reply to one of its own lines.
    Promise.all([window.spirit.readyPromise, chInterfaces]).then(function () { return keepAnswer('spirit/script.js'); }).then(function (n) { return n.card({}); }).then(function (b) {
      chSelf = String((b && (b.publicKey || (b.card && b.card.publicKey))) || '');
    }, function () { /* a reply to its own line then names no writer */ });
}

// What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: chCreate };
}());
}());
