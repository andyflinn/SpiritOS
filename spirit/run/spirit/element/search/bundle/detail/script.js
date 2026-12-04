'use strict';
// spirit/run/spirit/element/search/bundle/detail/script.js
// ONE BUNDLE'S ENTRIES, EDITED: what a closable tab holds (goal/G41.32; goal/G41.14). Andy, box: "the branchEditor page is always
// configured with a bundle key", "second row, add form" (a rowForm since goal/G41.27, ➕ for "new"), and the bundle's rows below
// with an armingButton 'Delete' each.
// NO NUMBER, A PATH (goal/G49.39, box v12: "a bundle is known by owner and label", "an entry is known by bundle and one path";
// "branch picker = file selector filtered to branch folders + verb dropdown"): the add form's picker is the branch picker
// (spirit/element/search/branch/script.js), and what it adds is spirit.bundle.entry's.
//
// THE BUNDLE SEARCH'S DETAIL since goal/G43.32 (Andy: "uniformity, in the search elements and their folders, contain list,
// row an detail elements."); the bundle selector (../script.js) opens it in a pane's tab. Its contract and its test:
// ./test/script.md and ./test/script.js.
//
//   create(container, { owner, label, gone }) -> { destroy() }
//     owner, label   the bundle's (its Delete is an armingButton, which hears a click elsewhere itself)
//     gone           called when this bundle's deletion is heard (Andy: "a bundle that hears its deletion, closes its branchEditor tab.")
// A BUNDLE NOT THE NODE'S IS SHOWN ONLY (Andy: "A user can only create, change and delete node-owned bundles and branches, and
// sees the others read-only"): its entries, no add form, no Delete. The node refuses them as well.
// An Add left at All Verbs is the branch alone, all of it. The node checks the path against its api tree, refuses a path the
// bundle covers already, and takes out the narrower ones a wider path covers; a refusal is said in the page in the node's words.
// THE INTERFACES IT CALLS, IT REQUIRES ITSELF, AS IT RUNS (goal/G47.1; Andy: "EVERY FUCKING ELEMENT REQUIRES THE FUCKING
// INTERFACES IT FUCKING NEEDS"): a require made while this file runs is part of its tree, so whoever requires it waits for them.
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/bundle/script.js', 'spirit/bundle/entry/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its place on the spirit object).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): through spirit.requireScript.
  var parts = Promise.all(['spirit/element/search/branch/script.js', 'spirit/element/search/bundle/entry/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js'].map(function (p) {
    return window.spirit.requireScript ? keepAnswer(p) : null;
  }).concat([keepAnswer('spirit/bundle/script.js'), keepAnswer('spirit/bundle/entry/script.js'), Promise.resolve(window.spirit.readyPromise)]));
  // goal/G49.23, box v22 Part 1 (Andy: "no spirit.dataStore"): bundles and entries are the reads of their branches, as
  // spirit.requireScript handed them back, at their clients.
  function readsOf(p) { var b = ANSWER[p]; return (b && b.client) || null; }

  function mount(box, o) {
    box.innerHTML = '';
    var bundle = { owner: String(o.owner || 'node'), label: String(o.label || '') };
    var key = bundle.owner + '\n' + bundle.label;
    var BUNDLES = readsOf('spirit/bundle/script.js');
    var ENTRIES = readsOf('spirit/bundle/entry/script.js');
    // ITS DELETION HEARD, FROM THIS SCREEN OR ANY OTHER: the mounter closes it.
    var offBundle = BUNDLES && typeof o.gone === 'function' ? BUNDLES.watch(function (k, v) {
      if (String(k) === key && !v) o.gone();
    }) : null;
    if (bundle.owner !== 'node') {
      var shown = ANSWER['spirit/element/search/bundle/entry/script.js'].create(box, { bundle: bundle, face: 'pane', columns: ['path'] });
      shown.className += ' fill';
      return { destroy: function () { if (typeof offBundle === 'function') offBundle(); shown.destroy(); } };
    }
    // THE ADD FORM, A ROWFORM (goal/G41.27): ➕, the branch picker in its span, its verb half with it, Add its button.
    // ITS ADD IS THE ROWFORM'S TO HEAR (goal/G47.1, Q20; Andy: "mark the button busy from press until the mounter's answer
    // comes"): handed as press, so Add is busy until the node answers.
    var form = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '➕', button: 'Add', press: function () { return addEntry(); } });
    form.root.className += ' entry-editor-add';
    var picker = ANSWER['spirit/element/search/branch/script.js'].create(form.span, { placeholder: 'choose a branch…' });
    var said = document.createElement('div');
    said.className = 'job-manifest-note';
    // Each note keeps its words inside (spirit/testicle/test/browser/pageRules/script.js: overflow not visible).
    if (said.style) said.style.overflow = 'hidden';
    box.appendChild(said);
    // THE BUNDLE'S ENTRIES, filling the rest (shell.css fill).
    var entries = ANSWER['spirit/element/search/bundle/entry/script.js'].create(box, { bundle: bundle, face: 'pane', columns: ['path', 'delete'] });
    entries.className += ' fill';

    function say(text) { said.textContent = String(text || ''); }
    // WHAT IT ADDS, IT FOLLOWS ON THE STREAM (goal/G41.28; Andy: "EVERY FUCKING ELEMENT is verified to make sure when it changes
    // shit it listens to fucking update via the spirit object"): the entry asked for, once its row is there, is said added.
    var waiting = '';
    var off = ENTRIES ? ENTRIES.watch(function (k, v) {
      if (!waiting || !v) return;
      if (String(k) === waiting) { waiting = ''; say('added'); }
    }) : null;
    function addEntry() {
      if (!picker.value) { say('choose a branch first'); return null; }
      say('');
      var ask = { owner: bundle.owner, label: bundle.label, path: picker.value };
      waiting = key + '\n' + ask.path;
      return spirit.readyPromise.then(function () { return keepAnswer('spirit/bundle/entry/script.js'); }).then(function (s) { return s.add(ask); }).then(function () {
        entries.refresh();
      }, function (e) { waiting = ''; say((e && (e.message || e.refusal)) || 'not added'); });
    }
    // AT THE BOTTOM, THE BUNDLE'S DELETE (goal/G41.32; Andy: "i need the branchEditor to have a rowForm at the bottom: [❌]
    // "Delete <bundle-name> bundle and branches " [Delete (armingButton)]."): the bundle and every entry of it, in one transaction
    // at the node, and what closes this is hearing it. A refusal is said below it, in the node's words.
    var del = ANSWER['spirit/element/rowForm/script.js'].create(box, { icon: '❌', button: 'Delete' });
    del.root.className += ' entry-editor-delete';
    del.span.textContent = 'Delete ' + bundle.label + ' bundle and entries';
    var delSaid = document.createElement('div');
    delSaid.className = 'job-manifest-note';
    if (delSaid.style) delSaid.style.overflow = 'hidden';
    box.appendChild(delSaid);
    ANSWER['spirit/element/armingButton/script.js'].attach(del.button, { label: 'Delete', run: function () {
      delSaid.textContent = '';
      return spirit.readyPromise.then(function () { return keepAnswer('spirit/bundle/script.js'); }).then(function (s) { return s.delete({ owner: bundle.owner, label: bundle.label }); }).then(null, function (e) {
        delSaid.textContent = (e && (e.message || e.refusal)) || 'not deleted';
      });
    } });
    // Everything it made, and its watches, let go with it (rule/8).
    return { destroy: function () { if (typeof off === 'function') off(); if (typeof offBundle === 'function') offBundle(); picker.destroy(); entries.destroy(); } };
  }

  // And the shell's element shape (goal/G41.19, box v23): create(container, options) draws the editor into the container, once
  // its parts are in.
  function create(container, options) {
    var gone = false;
    var mounted = null;
    parts.then(function () { if (!gone) mounted = mount(container, options || {}); });
    return { destroy: function () { gone = true; if (mounted) mounted.destroy(); mounted = null; container.innerHTML = ''; } };
  }
  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
