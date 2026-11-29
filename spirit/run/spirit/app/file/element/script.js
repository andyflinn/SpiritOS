'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it, a new-shape branch's
// as client, an old-shape branch's as data.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || b.data || null : null; }
// spirit/run/spirit/app/file/element/script.js
// FILES, AN ELEMENT (goal/G43.17; Andy: "file should be the same as files is. i don't want to loose all the nice stuff files
// has..."). The old shell's Files app, moved. Its contract and its test: ./test/file.md and ./test/file.js.
//
//   spirit.required.spirit.app.file.element.create(container, { open }) -> { destroy() }
//     open(key, spec): the stack file was opened in, handed by its mounter, so a file covers ALL of file, its bar too (Andy:
//     "when a file is clicked on on "file", then the file viewer pops up overtop of ALL the "file" app...."). Without one,
//     file keeps a stack over its own list.
//
// The list of files as a pane, where every app shares it (Q8): its Name, Size and Changed columns, search in names or in
// contents, the folder tree, and the list or tiles switch. A press opens the file over the list, through panel (Q2): text for text,
// media for video, image and audio, fstat alone for anything else (Q1: "file really just has two "openers", text and media").
// A contents match opens text at its line, the words marked. Its ✕ hides the file, so pressing it again shows it as it was.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26).
  var parts = Promise.all([keepAnswer('spirit/element/search/file/script.js'), keepAnswer('spirit/element/search/file/detail/script.js'), keepAnswer('spirit/element/fstat/script.js'), keepAnswer('spirit/element/panel/script.js'), keepAnswer('spirit/app/script.js')]);
  // Each opener by its app's folder (goal/G49.19: an app is known by its path, never by a name).
  var OPENERS = { code: 'spirit/app/text', image: 'spirit/app/media', audio: 'spirit/app/media', video: 'spirit/app/media' };

  function create(container, opts) {
    var o = opts || {};
    var gone = false;
    var mine = [];   // the layers file opened, let go with it
    var list = null;
    var stack = null;
    container.innerHTML = '';
    var box = document.createElement('div');
    box.className = 'fill';
    // ITS BOX KEEPS WHAT IT HOLDS INSIDE IT (goal/G47.1, -browser: the box declares overflow not visible); the list scrolls itself.
    box.style.overflow = 'hidden';
    var listBox = document.createElement('div');
    listBox.className = 'fill';
    box.appendChild(listBox);
    container.appendChild(box);

    // THE BAR OF AN OPENED FILE (Andy: "title row: [✏️] "Text Editor:" + file-name", and for media "the medias own icon"): the
    // opener app's icon, its label, a colon and the file's name, from what the node says of that app; a ❔ file, which only
    // fstat shows, its icon and its name.
    function barOf(opener, name, t) {
      var app = (keptRows('spirit/app/script.js') ? keptRows('spirit/app/script.js').rows()[S.dottedPath(opener)] : null) || {};
      return { icon: (t && t.icon) || app.icon || '', label: (app.label ? app.label + ': ' : '') + name };
    }
    function open(key, words, line) {
      var FS = ANSWER['spirit/element/fstat/script.js'];
      var name = String(key).split('/').pop();
      var opener = OPENERS[FS.kindOf(FS.mimeOf(key))];
      var layer = null;
      var told = null;
      function title(t) { told = t; if (layer) layer.set(barOf(opener, name, told)); }
      var look = opener ? barOf(opener, name, null) : { icon: FS.iconOf(key), label: name };
      var into = typeof o.open === 'function' ? o.open : function (k, spec) { return stack.open(k, spec); };
      Promise.resolve(into(key, { icon: look.icon, label: look.label, fill: function (pane, closed) {
        // fstat only for a file neither opener takes (Andy: "let fstat pop up for unknows file types (❔) only"), through the
        // file search's detail, which draws it (goal/G43.32).
        if (!opener) return ANSWER['spirit/element/search/file/detail/script.js'].create(pane, { path: key });
        // A NEW OPENER APP BY ITS element/script.js (goal/G49.29, box v15: "the file app opens a new opener app the same way"): one
        // whose folder the fs cache holds a manifest.json for; an old one by its element.js.
        var parts = S.appParts(opener);
        return Promise.resolve(S.requireScript('spirit/fs/script.js')).then(function (b) {
          var F = b && b.client;
          return F && typeof F.file === 'function' && F.file(parts.manifest) ? parts.face : opener + '/element.js';
        }, function () { return opener + '/element.js'; }).then(function (face) { return S.requireScript(face); }).then(function (made) {
          if (closed()) return null;
          // The opener's main element at the place of the file just loaded (goal/G43.32, rule 4).
          return made.create(pane, { path: key, words: words, line: line, title: title });
        });
      } })).then(function (l) {
        layer = l;
        if (!layer) return;
        if (mine.indexOf(layer) === -1) mine.push(layer);
        if (opener) layer.set(barOf(opener, name, told));
      });
    }

    parts.then(function () {
      if (gone) return;
      stack = ANSWER['spirit/element/panel/script.js'].create(box, listBox);
      list = ANSWER['spirit/element/search/file/script.js'].create(listBox, {
        face: 'pane',
        pick: function (row, key) {
          if (!row || row.kind !== 'file') return;
          var hit = row.line > 0;
          open(key, hit ? list.words() : '', hit ? row.line : 0);
        },
      });
    }, function () { listBox.textContent = 'Files could not be loaded.'; });

    return {
      destroy: function () {
        gone = true;
        mine.forEach(function (l) { l.destroy(); });
        mine = [];
        if (stack) stack.destroy();
        if (list) list.destroy();
        stack = null;
        list = null;
        container.innerHTML = '';
      },
    };
  }

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
}());
