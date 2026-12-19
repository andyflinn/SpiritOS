'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/bundle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/type/string/label/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/rowForm/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/fieldInput/script.js');
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/label/script.js'); }
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/bundle/script.js');
  var parts = Promise.all(['spirit/element/fieldInput/script.js', 'spirit/element/search/bundle/script.js', 'spirit/element/rowForm/script.js'].map(function (p) {
    return window.spirit.requireScript ? window.spirit.requireScript(p) : null;
  }).concat([window.spirit.requireScript('spirit/bundle/script.js'),
    Promise.resolve(window.spirit.readyPromise)]));
  function labelOf(text) {
    var T = window.spirit.requireScript('spirit/type/string/label/script.js');
    if (T instanceof Error || typeof (T && T.then) === 'function') T = null;
    var v = window.spirit.normalizeString(String(text == null ? '' : text));
    var bad = '';
    if (!v) bad = 'a bundle needs a label';
    else if (T) { try { T.isValid(v); } catch (e) { bad = (e && e.message) || 'not a label'; } }
    return { value: v, why: bad };
  }

  function create(box, options) {
    var o = options || {};
    var gone = false;
    var stop = null;
    var bundles = null;
    parts.then(function () {
      if (gone) return;
      box.innerHTML = '';
      var own = document.createElement('div');
      own.className = 'fill';
      own.style.overflow = 'hidden';
      box.appendChild(own);
      var form = window.spirit.requireScript('spirit/element/rowForm/script.js').create(own, { icon: '➕', button: 'Add', press: function () { return addBundle(); } });
      form.root.className += ' bundle-editor-add';
      var input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'label';
      window.spirit.requireScript('spirit/element/fieldInput/script.js').attach(input, 'spirit/type/string/label/script.js');
      form.span.appendChild(input);
      var said = document.createElement('div');
      said.className = 'job-manifest-note';
      own.appendChild(said);
      bundles = window.spirit.requireScript('spirit/element/search/bundle/script.js').create(own, { face: 'pane', columns: ['label', 'owner'], tabs: o.tabs, tabLabel: o.tabLabel });
      bundles.className += ' fill';

      function say(text) { said.textContent = String(text || ''); }
      var waitingFor = '';
      stop = window.spirit.requireScript('spirit/bundle/script.js').client.watch(function (key, v) {
        if (!waitingFor || !v || String(v.label || '') !== waitingFor) return;
        waitingFor = '';
        input.value = '';
        say('added');
      });
      function addBundle() {
        var got = labelOf(input.value);
        if (got.why) { say(got.why); return null; }
        say('');
        waitingFor = got.value;
        return spirit.readyPromise.then(function () { return window.spirit.requireScript('spirit/bundle/script.js'); }).then(function (s) { return s.add({ label: got.value }); }).then(null, function (e) {
          waitingFor = '';
          say((e && (e.message || e.refusal)) || 'not added');
        });
      }
    });
    return {
      destroy: function () { gone = true; if (stop) stop(); stop = null; if (bundles) bundles.destroy(); bundles = null; box.innerHTML = ''; },
    };
  }

  module.exports = { create: create };
}());
