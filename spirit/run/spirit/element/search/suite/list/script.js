'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it, a new-shape branch's
// as client, an old-shape branch's as data.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/testicle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || b.data || null : null; }
// spirit/run/spirit/element/search/suite/list/script.js
// THE SUITE LIST, AN ELEMENT (goal/G47.1, the UI cycle): the suites of one production file, what testicle's file detail
// draws through the suite selector (../script.js). Its row is ../row/script.js; no row opens a detail.
//
//   spirit.required.spirit.app.testicle.element.search.suite.list.create(container, { script, face, placeholder, all, pick }) -> { destroy() }
//     script   the production script whose suite rows it lists, scoped to run://; '' for every suite, each once (goal/G47.1,
//              the box: "with the script selector blank (all scripts), the suite selector lists every suite, each once")
//     face, placeholder, all, pick   handed to the search as they are: the testicle search's suite selector draws it as a
//              dropdown (goal/G47.1, the search cycle, the box: "The search has a suite selector, unselected (all) the
//              default"); a pane, the default, otherwise
//
// The box: "a standard testicle.suite.search", "The file row owns its suite rows: the suite table's key is file and suite.
// So suite.search takes the production file and answers that file's suite rows only, each suite once, with its filename
// and its status; the words narrow among them", "The UI must listen to changes on all tables it interacts with, and the
// server, of course, publishes changes".
//
// A VIEW OF testicle's SUITE ROWS IN spirit.required.spirit.data (goal/G41.28): the probability search over the suite branch testicle's
// cache manager keeps (spirit.required.spirit.data['spirit.app.testicle'].data, spirit/app/testicle/client/script.js), only the given file's rows, by a filter
// not drawn. The server publishes every row it writes, so a suite written for the file shows by itself. What the branch
// does not hold yet is asked once, of testicle's suite verb, op search, with no words, and kept there; words ask it again.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/suite/row/script.js');
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the list and its row, testicle's interface and its cache manager.
  var parts = Promise.all(['spirit/element/search/script.js', 'spirit/element/search/suite/row/script.js', 'spirit/app/testicle/script.js']
    .map(function (p) { return S.requireScript(p); }).concat([keepAnswer('spirit/app/testicle/script.js')]));
  // A NODE WITH NO TESTICLE refuses its interface: create says the suites could not be loaded; the refusal is never left unhandled.
  parts.catch(function () {});

  function rowsOf(body) {
    return ((body && body.items) || []).map(function (i) { try { return JSON.parse(i.label); } catch (e) { return null; } }).filter(Boolean);
  }

  function create(container, options) {
    var o = options || {};
    var script = String(o.script || '');
    var gone = false;
    var list = null;
    container.innerHTML = '<div data-suites="list" class="fill" style="overflow:hidden"></div>';

    parts.then(function () {
      if (gone) return;
      var data = keptRows('spirit/app/testicle/script.js');
      var ask = function (text) {
        return Promise.resolve(ANSWER['spirit/app/testicle/script.js'].suite({ op: 'search', script: script, text: String(text || '') })).then(function (b) {
          data.keep('suite', rowsOf(b));
          return b;
        });
      };
      list = ANSWER['spirit/element/search/script.js'].create(container.firstElementChild, {
        data: data.handle('suite'),
        // ITS OWN DATA SOURCE (goal/G43.24: the search is handed no api): testicle's suite verb, op search, for this file.
        search: function (args) {
          return ask((args && args.text) || '').then(function (b) { return { status: 200, body: { items: (b && b.items) || [], more: !!(b && b.more) } }; });
        },
        api: 'spirit/app/testicle/script.js',
        verb: 'suite',
        args: function (text) { return { op: 'search', script: script, text: text }; },
        columns: [
          // goal/G47.1, the run cycle: the 🏃‍♂️ column first, no sort.
          { field: 'run', icon: '🏃‍♂️' },
          { field: 'suite', label: 'Suite', sort: 'text' },
          { field: 'status', label: 'Status', sort: 'text' },
        ],
        // THE FILE'S ROWS ONLY, not drawn: the branch holds every file's suites. A suite gone from disc, its row streamed
        // deleted, leaves the list by itself (goal/G47.1, the box: "Every element of testicle's face updates itself in
        // response to the server stream").
        filters: [{ name: 'script', when: function () { return false; }, test: function (row) { return row && row.script === script && !row.deleted ? 1 : 0; } }],
        element: function (row) { return ANSWER['spirit/element/search/suite/row/script.js'].create(row); },
        face: o.face,
        placeholder: o.placeholder,
        all: o.all,
        name: function (row) { return String((row && row.suite) || ''); },
        pick: function (row, key) { if (typeof o.pick === 'function') o.pick(row, key); },
        // No script, every suite (goal/G47.1, the box: "The testicle search can search by a suite alone").
        empty: script ? 'No suite concerns this file.' : 'No suite yet.',
      });
      list.sort('suite', 'asc');
      // What the branch does not hold yet: the file's rows, asked once.
      ask('').then(null, function () { /* the list says it is empty */ });
    }, function () { container.textContent = 'The suites could not be loaded.'; });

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
