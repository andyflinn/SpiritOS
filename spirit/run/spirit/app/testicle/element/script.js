'use strict';
// spirit/run/spirit/app/testicle/element/script.js
// TESTICLE'S FIRST-CUT FACE (goal/G45.1). testicle is the test app (goal/G45): a robot that keeps the product tree's test
// status. Its server is ../testicle.js; this face shows its rows. Its contract and its test:
// ./test/script.md and ./test/element.js.
//
// The box: "a first-cut face of testicle: a workBench with one 📁 icon, its file viewer showing production *.js files
// only", "testicle's face calls no verbs in this round: it shows a file pane in the leftmost workBench pane, and nothing
// else", "The file viewer is the existing file list with a filter for production *.js files: no new list."
//
//   spirit.required.spirit.app.testicle.element.create(container, options) -> { destroy() }
//
// The left pane's file list draws the fs branch's mirror of the tree, which the list loads.
//
// THE FILE DETAIL (goal/G47.1, the UI cycle). The box: "When a user clicks on a production file in the left pane of the
// production file list", "A new tab is opened and activated in the center pane's tabContainer: the file detail", "The tab
// header shows the production file name without path", "The detail shows as title row the full file name, and below it a
// standard testicle.suite.search", "All tabs are closable", "The tab opens first, with its title line; then file.get runs,
// and below the title line it shows either the error file.get gives (\"not a production script\", \"no such file\") or the
// suite search for that file". A tab is named by the file's full path, so a second click on it makes its tab active and opens
// no second (spirit/element/tabContainer/script.js add). It asks the node through spirit alone: testicle's branch, bound by its
// script.js.
//
// THE TESTICLE SEARCH (goal/G47.1, the search cycle). The box: "The UI gets its first non-closable tab in the workbench centre
// pane: the testicle search, spirit/element/search/testicle/script.js", "The testicle detail is a history of flips, and opens in a
// closable tab when a test row is clicked", "the tab is the tabContainer's, closable false, first in the centre, before any
// script's tab; the script tabs stay closable". A test's tab is named by its full key without the flip, so a second click on
// the same test makes its tab active and opens no second.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/workBench/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/file/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/tabContainer/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/scriptDetail/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/testicle/detail/script.js');
  // ITS APP'S INTERFACE AND DATA, IT LOADS ITSELF (goal/G47.1, box v142: "all of testicle's elements must subscribe to the data they
  // display"; box v140; rule 26): testicle's script.js and its cache manager, client/script.js, which the page's one stream feeds; mounted
  // alone, on a page nothing else loaded them on, it has them.
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  if (window.spirit && typeof window.spirit.requireScript === 'function') Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).catch(function () {});
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the workBench and the file list.
  var parts = Promise.all(['spirit/element/workBench/script.js', 'spirit/element/search/app/rowFormToggle/script.js', 'spirit/element/search/file/script.js', 'spirit/element/tabContainer/script.js',
    'spirit/element/search/suite/script.js', 'spirit/element/search/testicle/script.js', 'spirit/element/search/testicle/detail/script.js',
    'spirit/app/testicle/script.js',
    // ITS OWN PARTS, EACH AN ELEMENT (goal/G47.1, box v134-135: "element.js keeps only the face: it mounts those elements and the
    // searches, nothing drawn of its own").
    'spirit/element/scriptDetail/script.js', 'spirit/element/statusBox/script.js', 'spirit/element/settingsPanel/script.js'].map(function (p) { return keepAnswer(p); }));
  // A NODE WITH NO TESTICLE refuses its interface: create says testicle could not be loaded; the refusal is never left
  // unhandled.
  parts.catch(function () {});

  // A PRODUCTION SCRIPT: a .js outside any test/ folder. Vendored libraries' scripts never reach the list: the fs
  // branch's mirror holds none of them (spirit/fs/fileSystem/script.js, VENDORED_FOLDERS).
  function production(row) {
    var p = String((row && row.path) || '');
    return /\.js$/.test(p) && !/(^|\/)test\//.test(p);
  }

  function create(container) {
    var gone = false;
    var bench = null;
    var list = null;
    var tabs = null;
    var monitor = null;
    var config = null;
    container.innerHTML = '<div class="testicle-face" style="display:flex;flex-direction:column;height:100%;overflow:hidden">' +
      '<div class="testicle-monitor" style="flex:none;overflow:hidden"></div>' +
      '<div class="testicle-bench" style="flex:1;min-height:0;position:relative"></div></div>';
    var benchBox = container.querySelector('.testicle-bench');
    parts.then(function () {
      if (gone) return;
      // ITS PARTS STAND IN spirit/element SINCE goal/G49.36 (box v11: "testicle's elements and searches move to spirit.element"): each
      // as spirit.requireScript handed it back (goal/G49.9), never read at a place on the spirit object.
      monitor = ANSWER['spirit/element/statusBox/script.js'].create(container.querySelector('.testicle-monitor'));
      bench = ANSWER['spirit/element/workBench/script.js'].create(benchBox, {
        // The left strip: the files, shown at start, then the configuration (box v79, 2); no right strip.
        left: [{ name: 'files', icon: '📁', title: 'Production scripts', mount: function (box) {
          box.className = 'fill';
          // goal/G47.1, the box: "testicle turns flat on.": the scripts, by path, no folders.
          list = ANSWER['spirit/element/search/file/script.js'].create(box, { face: 'pane', accept: production, flat: true, pick: function (row, key) { if (key) open(String(key)); } });
        } }, { name: 'configuration', icon: '⚙', title: '⚙ Configuration', mount: function (box) { config = ANSWER['spirit/element/settingsPanel/script.js'].create(box); } }],
        right: [],
      });
      // The centre: the testicle search first, never closed; then the file details and the test details, one tab each.
      tabs = ANSWER['spirit/element/tabContainer/script.js'].create(bench.center, { tabs: [{ name: 'testicle search', label: 'Testicle search', closable: false,
        mount: function (box) { box.className = 'fill'; return ANSWER['spirit/element/search/testicle/script.js'].create(box, { pick: function (row) { openTest(row); } }); } }] });
    }, function () { if (!gone) container.textContent = 'testicle could not be loaded.'; });
    // A CLICK ON A PRODUCTION FILE: its tab opened and made active, at once; its detail asks script.get from there.
    function open(file) {
      if (gone || !tabs) return;
      tabs.add({ name: file, label: file.slice(file.lastIndexOf('/') + 1), closable: true, mount: function (box) { return ANSWER['spirit/element/scriptDetail/script.js'].create(box, { script: file }); } });
    }
    // A CLICK ON A TEST ROW: its history in a closable tab, opened and made active.
    function openTest(row) {
      if (gone || !tabs || !row) return;
      var name = row.script + '|' + row.suite + '|' + row.test;
      tabs.add({ name: name, label: String(row.test || ''), closable: true, mount: function (box) {
        box.className = 'fill';
        return ANSWER['spirit/element/search/testicle/detail/script.js'].create(box, { script: row.script, suite: row.suite, test: row.test });
      } });
    }
    return {
      destroy: function () {
        gone = true;
        if (monitor) monitor.destroy();
        monitor = null;
        if (config) config.destroy();
        config = null;
        if (list && typeof list.destroy === 'function') list.destroy();
        list = null;
        if (tabs && typeof tabs.destroy === 'function') tabs.destroy();
        tabs = null;
        if (bench && typeof bench.destroy === 'function') bench.destroy();
        bench = null;
        container.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
