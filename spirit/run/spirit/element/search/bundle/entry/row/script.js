'use strict';
// spirit/run/spirit/element/search/bundle/entry/row/script.js
// ONE BUNDLE ENTRY, AS A ROW ELEMENT (goal/G41.14, the branch row; goal/G49.39: no number). Its subject is a row of node.db's entry
// table, keyed by its bundle (owner and label) and its path; its fields path and delete (Andy, box: "with table columns as
// follows: ... armingButton 'Delete'"). row.js does the shared work; this file says what an entry is.
//
//   create(row) -> a row of kind entry
//     row            { owner, label, path }, as spirit.bundle.entry answers it
// THE TYPE ON THE STREAM, IN ITS OWN ELEMENT (goal/G41.14; Andy: "EVERY FUCKING element MUST FUCKING LISTING to anything that
// changes their data set"): the node publishes each changed entry on its job spirit.bundle.entry ({ table: 'entry', row }, gone when
// deleted, a bundle's entries each gone with it); the entry branch's client puts it into spirit.bundle.entry.client, and every entry
// row on the page repaints from there through its kind's index. A row asks and draws nothing of its own (rule/19).
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/bundle/entry/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): through spirit.requireScript.
  var parts = Promise.all(['spirit/element/row/script.js', 'spirit/element/armingButton/script.js'].map(function (p) {
    return window.spirit.requireScript ? keepAnswer(p) : null;
  }));
  // A NODE'S ENTRIES ARE THE ENTRY BRANCH'S CACHE (goal/G41.28): what an entry on the stream means is its client's
  // (spirit/bundle/entry/client/script.js), which this element loads itself (rule/26); a row reads spirit.bundle.entry.client.
  var storeReady = Promise.resolve(window.spirit.readyPromise);
  function entryReads() { var b = ANSWER['spirit/bundle/entry/script.js']; return (b && b.client) || null; }
  var authReady = Promise.all([keepAnswer('spirit/bundle/entry/script.js'), storeReady]).then(function () { return entryReads(); });
  function keyOf(r) { return String(r.owner) + '\n' + String(r.label) + '\n' + String(r.path); }
  // THE KIND'S INDEX: one watch on the entries for every entry row on the page, each change to the rows of that key; its release
  // answered to the index, which lets it go with the kind's last row.
  var entries = null;
  function dispatch(idx) {
    var off = null;
    var gone = false;
    function listen(E) {
      if (gone || !E || off) return;
      off = E.watch(function (key, v) {
        if (!key || !v) return;
        idx.forKey(key).forEach(function (el) { el.apply({ path: String(v.path || '') }); });
      });
    }
    // At once when the client is on the page already, so a change in the tick a row mounts is heard.
    listen(entryReads());
    if (!off) authReady.then(listen);
    return function () { gone = true; if (off) off(); off = null; };
  }
  function index() {
    entries = entries || ANSWER['spirit/element/row/script.js'].index(dispatch);
    return entries;
  }

  function esc(s) {
    var f = window.spirit && spirit.escapeHtml;
    return f ? f(s) : String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function create(row) {
    var r = { owner: String((row && row.owner) || ''), label: String((row && row.label) || ''), path: String((row && row.path) || '') };
    var el = ANSWER['spirit/element/row/script.js'].create({
      kind: 'entry',
      key: keyOf(r),
      index: index(),
      row: r,
      fields: [
        { name: 'path', paint: function (v) { return esc(v.path); } },
        { name: 'delete', paint: function () { return '<button type="button" class="cancel-btn" data-action="delete">Delete</button>'; } },
      ],
      actions: [
        { name: 'delete', label: 'Delete', run: function (it) {
          return spirit.readyPromise.then(function () { return spirit.requireScript('spirit/bundle/entry/script.js'); }).then(function (s) {
            return s.delete({ owner: it.row.owner, label: it.row.label, path: it.row.path });
          });
        } },
      ],
    });
    var mount = el.mount;
    el.mount = function (hosts) {
      var h = hosts || {};
      mount(h);
      function controls() {
        var del = h.delete && typeof h.delete.querySelector === 'function' ? h.delete.querySelector('[data-action="delete"]') : null;
        if (del) ANSWER['spirit/element/armingButton/script.js'].attach(del, { label: 'Delete', run: function () { return el.act('delete', {}); } });
      }
      // Its parts are on the page by the time a list draws a row; until then the control waits for them.
      if (ANSWER['spirit/element/armingButton/script.js']) controls(); else parts.then(controls);
      return el;
    };
    return el;
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
