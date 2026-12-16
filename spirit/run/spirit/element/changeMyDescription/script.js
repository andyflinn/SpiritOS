'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function (root) {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var parts = root.spirit.requireScript ? Promise.all([keepAnswer('spirit/element/fieldInput/script.js'), keepAnswer('spirit/type/string/description/script.js')]) : Promise.resolve();
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/description/script.js'); }
  if (root.spirit.requireScript) keepAnswer('spirit/element/rowForm/script.js');
  var store = root.spirit.requireScript ? Promise.resolve(Promise.resolve(window.spirit.readyPromise)) : Promise.resolve();
  function card() { return ANSWER['spirit/script.js'].client.card; }

  function description() { return ANSWER['spirit/type/string/description/script.js'] || null; }
  function esc(s) { return root.spirit.escapeHtml ? root.spirit.escapeHtml(s) : String(s); }

  function create(host, opts) {
    var o = opts || {};
    host.innerHTML =
      '<div class="stack" style="overflow:hidden"><div data-description="form"></div>' +
      '<div data-description="said" class="job-start-error"></div></div>';
    var form = ANSWER['spirit/element/rowForm/script.js'].create(host.querySelector('[data-description="form"]'), { icon: '✏️', button: 'Save', press: function () { return save(); } });
    form.span.innerHTML = '<input type="text" data-field="description" placeholder="' + esc('a sentence somebody who has just found you would want to read') + '">';
    var input = host.querySelector('[data-field="description"]');
    var said = host.querySelector('[data-description="said"]');
    var gone = false;

    function say(text, isError) {
      said.textContent = text || '';
      said.className = isError ? 'job-start-error' : 'job-manifest-note';
    }
    function save() {
      if (gone) return Promise.resolve();
      var D = description();
      var bad = '';
      if (D) { try { D.isValid(input.value); } catch (e) { bad = (e && e.message) || 'not a description'; } }
      if (bad) { say(bad, true); return Promise.resolve(); }
      return root.spirit.callOutcome(Promise.resolve(root.spirit.readyPromise).then(function () { return keepAnswer('spirit/script.js'); }).then(function (s) { return s['set.description']({ description: input.value }); })).then(function (r) {
        var body = (r && r.body) || {};
        if (!r || r.status !== 200) { say(body.error || 'could not save', true); return; }
        card().keep({ description: String(body.description == null ? '' : body.description) });
        say('saved', false);
      }, function (e) { say((e && e.message) || 'could not save', true); });
    }
    var stop = null;
    function show(card) {
      if (gone || !card) return;
      var text = String(card.description == null ? '' : card.description);
      input.defaultValue = text;
      input.value = text;
    }
    Promise.all([keepAnswer('spirit/script.js'), store]).then(function () {
      if (gone) return;
      stop = card().watch(show);
      show(card().get());
    });

    parts.then(function () {
      if (!gone && ANSWER['spirit/element/fieldInput/script.js']) ANSWER['spirit/element/fieldInput/script.js'].attach(input, 'spirit/type/string/description/script.js');
    }, function () {  });
    input.addEventListener('keydown', function (e) {
      if (!e || e.key !== 'Enter') return;
      if (typeof e.preventDefault === 'function') e.preventDefault();
      if (typeof form.button.click === 'function') form.button.click(); else save();
    });

    return {
      set: function (value) { input.value = String(value == null ? '' : value); },
      destroy: function () { gone = true; if (stop) stop(); stop = null; host.innerHTML = ''; },
    };
  }

  module.exports = { create: create };
}(typeof window !== 'undefined' ? window : globalThis));
