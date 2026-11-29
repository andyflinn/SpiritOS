'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it, a new-shape branch's
// as client, an old-shape branch's as data.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || b.data || null : null; }
// spirit/run/spirit/app/text/element/script.js
// TEXT, AN ELEMENT (goal/G43.17; the box: "Four elements: file, fstat, text and media", and "text and media take a file when
// mounted"; Andy, since: "please show the full media viewer or text editor (including the file picker) even when launched from
// files."). A text file, edited on the codeMirror element's edit mode, and saved. Its contract and its test: ./test/text.md and ./test/text.js.
//
//   spirit.required.spirit.app.text.element.create(container, { path, words, line, title }) -> { destroy() }
//     words, line: a file found by its contents opens with the words marked, at that line.
//     title({ file }): told the name of the file shown, for the title bar of whoever mounts it ("[✏️] "Text Editor:" +
//     file-name").
//
// NOT ON fstat (Andy: "separate fstat from file and text"): no name line and no facts. ONE ROW (Andy: "in text AND file, all the
// file-picker, load, save shit, in the same row. and drop the file name from that row"): rowForm's bubble, the picker in it,
// Save last; what a press did on the line below it, as rowForm's own rule says. A row is inline
// and folds when the width gets smaller (Andy: "row elements are 'inline', those are not "boxes""); the text under it is a
// fill box, scrolling inside itself (rule/16).
//
// WHAT THE NODE SAYS, AND ONLY THAT (rule/19): a refused load is no empty file, and a refused save says the node's words.
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/fs/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26). fstat for reading a file only.
  var parts = Promise.all([keepAnswer('spirit/element/fstat/script.js'), keepAnswer('spirit/element/rowForm/script.js'), keepAnswer('spirit/element/search/file/script.js'),
    keepAnswer('spirit/element/codeMirror.js'), keepAnswer('spirit/fs/script.js')]);

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var picker = null;
    var shown = null;
    var off = function () {};
    var saving = false;
    var title = typeof o.title === 'function' ? o.title : function () {};
    container.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'fill';
    // ITS BOX KEEPS WHAT IT HOLDS INSIDE IT (goal/G47.1, -browser: the box declares overflow not visible).
    box.style.overflow = 'hidden';
    container.appendChild(box);

    parts.then(function () {
      if (gone) return;
      // The row's icon is the editor's, until Andy names another.
      // Its press is set below, once the file it saves is known.
      var press = null;
      var row = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '✏️', button: 'Save', press: function () { return press ? press() : null; } });
      var status = document.createElement('div');
      status.className = 'job-manifest-note';
      status.setAttribute('data-text', 'status');
      box.appendChild(status);
      var place = document.createElement('div');
      place.className = 'text-view fill';
      place.setAttribute('data-text', 'view');
      box.appendChild(place);
      row.button.setAttribute('data-text', 'save');

      // ONE FILE: its text in the codeMirror element, under the row.
      function edit(path, words, line) {
        off();
        if (shown) shown.destroy();
        shown = null;
        place.innerHTML = '';
        status.textContent = '';
        title({ file: path.split('/').pop() });
        var mine = {};
        // WHAT IT SAVES, IT LISTENS FOR (goal/G41.27, as the old editor did): the file's row in the node's tree, as the fs
        // family's cache keeps it. Its own save is "saved" once the tree has it; any other change of the file is "changed on
        // disk".
        // Asked of the fs family's cache, which alone names its addresses: the tree's watch(path, fn) (spirit/fs/client/script.js).
        off = keptRows('spirit/fs/script.js') ? keptRows('spirit/fs/script.js').watch(path, function (r) {
          if (!r || gone || shown !== mine) return;
          status.textContent = saving ? 'saved' : 'changed on disk';
          saving = false;
        }) : function () {};
        shown = mine;
        mine.path = path;
        mine.destroy = function () { if (mine.view && typeof mine.view.destroy === 'function') mine.view.destroy(); };
        ANSWER['spirit/element/fstat/script.js'].read(path).then(function (r) {
          if (gone || shown !== mine) return null;
          if (r.status !== 200) { status.textContent = 'not loaded: ' + r.status; return null; }
          return ANSWER['spirit/element/codeMirror.js'].create(place, { mode: 'edit', text: new TextDecoder().decode(r.bytes), words: words || '', line: line || 0, path: path });
        }).then(function (v) { if (v && shown === mine) { mine.view = v; status.textContent = 'loaded'; } }, function (e) {
          status.textContent = 'not loaded: ' + ((e && e.message) || e);
        });
      }

      // SAVE IS ROWFORM'S PRESS (goal/G47.1, Q20; Andy: "mark the button busy from press until the mounter's answer comes"):
      // the save's answer is handed back, so the rowForm's busy button waits on it; a click listener of its own was never busy.
      press = function () {
        if (!shown || !shown.view) return null;
        status.textContent = 'saving…';
        saving = true;
        return Promise.resolve(ANSWER['spirit/fs/script.js'].saveFile(shown.path, shown.view.value())).then(function (r) { if (r && r.ok === false) { saving = false; status.textContent = 'save failed: ' + (r.reason || 'refused'); } },
          function (e) { saving = false; status.textContent = 'save failed: ' + ((e && e.message) || e); });
      };

      // THE PICKER in the row, the files list as a dropdown showing only text. Its field names no file: the title bar does.
      // ALWAYS WHOLE (Andy: "i changed my mind. please show the full media viewer or text editor (including the file picker) even when
      // launched from files."): the picker shows with a file handed in too, and that file is shown under it.
      var placeholder = 'open a file…';
      picker = ANSWER['spirit/element/search/file/script.js'].create(row.span, {
        face: 'dropdown',
        placeholder: placeholder,
        name: function () { return placeholder; },
        accept: ['text/', 'application/json', 'application/javascript', '.md'],
        pick: function (r, key) {
          if (!r || r.kind !== 'file') return;
          // Found by its contents: opened marked with the picker's words, at its line.
          var hit = r.line > 0;
          edit(key, hit ? picker.words() : '', hit ? r.line : 0);
        },
      });
      if (o.path) edit(String(o.path), o.words, o.line);
    }, function () { box.textContent = 'Text could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        off();
        if (shown) shown.destroy();
        if (picker) picker.destroy();
        shown = null;
        picker = null;
        container.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
}());
