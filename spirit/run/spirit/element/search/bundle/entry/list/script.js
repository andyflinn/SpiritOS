'use strict';
// spirit/run/spirit/element/search/bundle/entry/list/script.js
// THE ENTRY LIST, A DROP-IN SHELL ELEMENT (goal/G41.14, the branch list; goal/G49.39: a bundle's entries, no number). Each row a
// bundle and one path, a branch's or a branch's and one verb; a pane in the bundle's detail, a dropdown where one is picked.
//
//   create(host, opts) -> { list, refresh(), destroy() }; list.value and list.row are the one picked in a dropdown
//     opts.bundle    the bundle whose entries it lists, { owner, label }; none: every bundle's
//     opts.face, opts.placeholder, opts.all, opts.pick(row, key)   as probabilitySearch's
//     opts.columns   the row's fields it shows, in order, of path and delete; path by default
//     opts.empty     the words when nothing matches
// A VIEW OF THE NODE'S ENTRIES (goal/G41.14, G41.28): spirit.bundle.entry.search seats its rows there, and the node's stream keeps
// them current through the entry branch's client (spirit/bundle/entry/client/script.js), so an entry added or deleted anywhere
// shows in every list.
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
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the search, its rows, and the branch picker, its filter (goal/G49.39, box v12).
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/bundle/entry/row/script.js', 'spirit/element/search/branch/script.js'].map(function (p) {
    return window.spirit.requireScript ? keepAnswer(p) : null;
  }).concat([keepAnswer('spirit/bundle/entry/script.js')]));
  function ENTRIES() { return ANSWER['spirit/bundle/entry/script.js'].client; }
  var COLUMNS = {
    path: { field: 'path', label: 'Path', sort: 'text' },
    delete: { field: 'delete', label: '' },
  };
  // A path the chosen one covers: itself, or a path below it.
  function under(p, chosen) { return !chosen || p === chosen || p.indexOf(chosen + '.') === 0; }

  function create(host, opts) {
    var o = opts || {};
    var list = null;
    var b = o.bundle && o.bundle.owner && o.bundle.label ? { owner: String(o.bundle.owner), label: String(o.bundle.label) } : null;
    // THE FILTER: the branch picker, made here and mounted by the search in its 🪣 row.
    var branch = ANSWER['spirit/element/search/branch/script.js'].create(document.createElement('span'), { placeholder: 'every branch', all: 'every branch' });
    var box = document.createElement('div');
    box.className = 'fill';
    // Its box keeps what it holds inside (spirit/testicle/test/browser/pageRules/script.js: overflow not visible).
    box.style.overflow = 'hidden';
    host.appendChild(box);

    // THE SOURCE: spirit.bundle.entry.search, the text trimmed, narrowed by the bundle and by the picker's path.
    function search(args) {
      var ask = { text: String((args && args.text) || '').trim() };
      if (b) { ask.owner = b.owner; ask.label = b.label; }
      if (branch.value) ask.path = branch.value;
      return spirit.readyPromise.then(function () { return spirit.requireScript('spirit/bundle/entry/script.js'); }).then(function (s) { return s.search(ask); }).then(function (got) {
        return { status: 200, body: { ok: true, items: (got && got.items) || [], more: !!(got && got.more) } };
      });
    }
    var names = Array.isArray(o.columns) && o.columns.length ? o.columns : ['path'];
    list = ANSWER['spirit/element/search/script.js'].create(box, {
      // Its own data source (goal/G43.24): the search asks it, and is handed no api.
      search: search,
      // A view of the node's entries, the rows the entry branch's client keeps (spirit.bundle.entry.client's handle).
      data: ENTRIES().handle('rows'),
      branch: 'spirit/bundle/entry/script.js',
      verb: 'search',
      face: o.face,
      placeholder: o.placeholder || 'choose an entry…',
      all: o.all,
      pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
      args: function (text) { return { text: text }; },
      columns: names.map(function (n) { return COLUMNS[n]; }).filter(Boolean),
      element: function (row, key) { return ANSWER['spirit/element/search/bundle/entry/row/script.js'].create(row); },
      // A pick shows the entry's path, the spirit path it holds.
      name: function (row) { return row ? String(row.path || '') : ''; },
      // THE VIEW HOLDS EVERY ENTRY THE PAGE KNOWS: this list shows its own bundle's, narrowed by the branch picker, as its search
      // asks the node. The bundle's has no button: it always holds.
      filters: [
        { name: 'bundle', when: function () { return false; },
          test: function (row) { return !b || (row && row.owner === b.owner && row.label === b.label) ? 1 : 0; } },
      ],
      selectors: [
        { name: 'branch', element: branch, test: function (row) { return row && under(String(row.path || ''), branch.value) ? 1 : 0; } },
      ],
      empty: o.empty || 'No entry matches.',
    });
    branch.addEventListener('change', function () { list.refresh(); });
    list.refresh();
    return {
      list: list,
      refresh: function () { list.refresh(); },
      // Destroy leaves its host empty (goal/G41.19, box v23), its branch picker, in the 🪣 row, with it (rule/8).
      destroy: function () { if (list) list.destroy(); if (typeof branch.destroy === 'function') branch.destroy(); host.innerHTML = ''; },
    };
  }

  // Its parts are loaded first, so a caller that requires this file and waits finds them all on the page.
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create, ready: parts };
}());
