'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/testicle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
// spirit/run/spirit/element/search/script/script.js
// THE SCRIPT SELECTOR, A SEARCH OVER TESTICLE'S SCRIPT TABLE (goal/G49.58, the box "Script search cleanup", v54; Andy, 2026-12-09: "the script search is over
// the testicle's script table", "the job interface uses testicle search's dropdown, not the 66th mutation of a file selector"). The scripts of the
// table, by path, no folders: testicle's left pane as a pane, every place a script is chosen as a dropdown. Its row is ./row/script.js, its detail ./detail/script.js.
//
//   spirit.element.search.script.create(container, { face, placeholder, all, pick }) -> { destroy() }
//     face, placeholder, all, pick   handed to the search as they are: a pane, the default, or a dropdown
//
// A VIEW OF testicle's SCRIPT ROWS in the spirit object, as the suite list is of its suite rows (../suite/list/script.js): the probability search over the
// script table testicle's cache manager keeps (spirit.app.testicle.client). What the table holds is asked of testicle's script.search: with no words
// the first payload, nothing more until the user types, and what he types is asked again, so a script the page never held is found by its words.
// The server publishes every row it writes. The contents of a script are not this search's: its row is its name and its class.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script/row/script.js');
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the search, its row, testicle's interface and its cache manager.
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/script/row/script.js', 'spirit/app/testicle/script.js']
    .map(function (p) { return S.requireScript(p); }).concat([keepAnswer('spirit/app/testicle/script.js')]));
  // A NODE WITH NO TESTICLE refuses its interface: create says the scripts could not be loaded; the refusal is never left unhandled.
  parts.catch(function () {});

  function rowsOf(body) {
    return ((body && body.items) || []).map(function (i) { try { return JSON.parse(i.label); } catch (e) { return null; } }).filter(Boolean);
  }

  function create(container, options) {
    var o = options || {};
    var gone = false;
    var list = null;
    container.innerHTML = '<div data-scripts="list" class="fill" style="overflow:hidden"></div>';

    parts.then(function () {
      if (gone) return;
      var data = keptRows('spirit/app/testicle/script.js');
      var ask = function (text) {
        return Promise.resolve(ANSWER['spirit/app/testicle/script.js']['script.search']({ text: String(text || '') })).then(function (b) {
          data.keep('script', rowsOf(b));
          return b;
        });
      };
      list = ANSWER['spirit/element/search/script.js'].create(container.firstElementChild, {
        data: data.handle('script'),
        // ITS OWN DATA SOURCE (goal/G43.24: the search is handed no api): testicle's script.search, the words as typed.
        search: function (args) {
          return ask((args && args.text) || '').then(function (b) { return { status: 200, body: { items: (b && b.items) || [], more: !!(b && b.more) } }; });
        },
        branch: 'spirit/app/testicle/script.js',
        verb: 'script.search',
        args: function (text) { return { text: text }; },
        columns: [
          { field: 'name', label: 'Script', sort: 'path' },
          { field: 'class', label: 'Class' },
        ],
        element: function (row) { return ANSWER['spirit/element/search/script/row/script.js'].create(row); },
        face: o.face,
        placeholder: o.placeholder || 'choose a script…',
        all: o.all,
        name: function (row) { return String((row && row.name) || ''); },
        pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
        empty: 'No script matches.',
      });
      list.sort('name', 'asc');
      // What the branch does not hold yet: the first payload, asked once.
      ask('').then(null, function () { /* the list says it is empty */ });
    }, function () { container.textContent = 'The scripts could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        if (list && typeof list.destroy === 'function') list.destroy();
        list = null;
        container.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
}());
