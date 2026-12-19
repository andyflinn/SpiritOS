'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/bundle/script.js', 'spirit/bundle/entry/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  var parts = Promise.all(['spirit/element/search/branch/script.js', 'spirit/element/search/bundle/entry/script.js', 'spirit/element/rowForm/script.js', 'spirit/element/armingButton/script.js'].map(function (p) {
    return window.spirit.requireScript ? window.spirit.requireScript(p) : null;
  }).concat([window.spirit.requireScript('spirit/bundle/script.js'), window.spirit.requireScript('spirit/bundle/entry/script.js'), Promise.resolve(window.spirit.readyPromise)]));
  function readsOf(p) { var b = window.spirit.requireScript(p); return (b && b.client) || null; }

  function mount(box, o) {
    box.innerHTML = '';
    var bundle = { owner: String(o.owner || 'node'), label: String(o.label || '') };
    var key = bundle.owner + '\n' + bundle.label;
    var BUNDLES = readsOf('spirit/bundle/script.js');
    var ENTRIES = readsOf('spirit/bundle/entry/script.js');
    var offBundle = BUNDLES && typeof o.gone === 'function' ? BUNDLES.watch(function (k, v) {
      if (String(k) === key && !v) o.gone();
    }) : null;
    if (bundle.owner !== 'node') {
      var shown = window.spirit.requireScript('spirit/element/search/bundle/entry/script.js').create(box, { bundle: bundle, face: 'pane', columns: ['path'] });
      shown.className += ' fill';
      return { destroy: function () { if (typeof offBundle === 'function') offBundle(); shown.destroy(); } };
    }
    var form = window.spirit.requireScript('spirit/element/rowForm/script.js').create(box, { icon: '➕', button: 'Add', press: function () { return addEntry(); } });
    form.root.className += ' entry-editor-add';
    var picker = window.spirit.requireScript('spirit/element/search/branch/script.js').create(form.span, { placeholder: 'choose a branch…' });
    var said = document.createElement('div');
    said.className = 'job-manifest-note';
    if (said.style) said.style.overflow = 'hidden';
    box.appendChild(said);
    var entries = window.spirit.requireScript('spirit/element/search/bundle/entry/script.js').create(box, { bundle: bundle, face: 'pane', columns: ['path', 'delete'] });
    entries.className += ' fill';

    function say(text) { said.textContent = String(text || ''); }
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
      return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/bundle/entry/script.js'); }).then(function (s) { return s.add(ask); }).then(function () {
        entries.refresh();
      }, function (e) { waiting = ''; say((e && (e.message || e.refusal)) || 'not added'); });
    }
    var del = window.spirit.requireScript('spirit/element/rowForm/script.js').create(box, { icon: '❌', button: 'Delete' });
    del.root.className += ' entry-editor-delete';
    del.span.textContent = 'Delete ' + bundle.label + ' bundle and entries';
    var delSaid = document.createElement('div');
    delSaid.className = 'job-manifest-note';
    if (delSaid.style) delSaid.style.overflow = 'hidden';
    box.appendChild(delSaid);
    window.spirit.requireScript('spirit/element/armingButton/script.js').attach(del.button, { label: 'Delete', run: function () {
      delSaid.textContent = '';
      return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/bundle/script.js'); }).then(function (s) { return s.delete({ owner: bundle.owner, label: bundle.label }); }).then(null, function (e) {
        delSaid.textContent = (e && (e.message || e.refusal)) || 'not deleted';
      });
    } });
    return { destroy: function () { if (typeof off === 'function') off(); if (typeof offBundle === 'function') offBundle(); picker.destroy(); entries.destroy(); } };
  }

  function create(container, options) {
    var gone = false;
    var mounted = null;
    parts.then(function () { if (!gone) mounted = mount(container, options || {}); });
    return { destroy: function () { gone = true; if (mounted) mounted.destroy(); mounted = null; container.innerHTML = ''; } };
  }
  module.exports = { create: create };
}());
