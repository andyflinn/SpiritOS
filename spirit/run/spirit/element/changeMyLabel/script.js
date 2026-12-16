'use strict';
if (window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).catch(function () {}); });
(function (root) {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  var parts = root.spirit.requireScript ? Promise.all([keepAnswer('spirit/element/fieldInput/script.js'), keepAnswer('spirit/type/string/label/script.js')]) : Promise.resolve();
  if (window.spirit && typeof window.spirit.requireScript === 'function') { window.spirit.requireScript('spirit/type/string/label/script.js'); }
  if (root.spirit.requireScript) keepAnswer('spirit/element/rowForm/script.js');
  var store = root.spirit.requireScript ? Promise.resolve(Promise.resolve(window.spirit.readyPromise)) : Promise.resolve();
  function card() { return ANSWER['spirit/script.js'].client.card; }

  function label() { return ANSWER['spirit/type/string/label/script.js'] || null; }
  function esc(s) { return root.spirit.escapeHtml ? root.spirit.escapeHtml(s) : String(s); }

  function create(host, opts) {
    var o = opts || {};
    host.innerHTML =
      '<div class="stack" style="overflow:hidden"><div data-label="form"></div>' +
      '<div data-label="said" class="job-start-error"></div></div>';
    var form = ANSWER['spirit/element/rowForm/script.js'].create(host.querySelector('[data-label="form"]'), { icon: '✏️', button: 'Save', press: function () { return save(); } });
    form.span.innerHTML = 'Name' +
      '<input type="text" data-field="label" placeholder="' + esc('what people see, everywhere') + '">';
    var input = host.querySelector('[data-field="label"]');
    var said = host.querySelector('[data-label="said"]');
    var gone = false;

    function say(text, isError) {
      said.textContent = text || '';
      said.className = isError ? 'job-start-error' : 'job-manifest-note';
    }
    function save() {
      if (gone) return Promise.resolve();
      var L = label();
      var bad = '';
      if (L) { try { L.isValid(input.value); } catch (e) { bad = (e && e.message) || 'not a label'; } }
      if (bad) { say(bad, true); return Promise.resolve(); }
      return root.spirit.callOutcome(Promise.resolve(root.spirit.readyPromise).then(function () { return keepAnswer('spirit/script.js'); }).then(function (s) { return s['set.name']({ name: input.value }); })).then(function (r) {
        var body = (r && r.body) || {};
        if (!r || r.status !== 200) { say(body.error || 'could not save', true); return; }
        card().keep({ name: String(body.name == null ? '' : body.name) });
        say('saved', false);
      }, function (e) { say((e && e.message) || 'could not save', true); });
    }
    var stop = null;
    function show(card) {
      if (gone || !card) return;
      var name = String(card.name == null ? '' : card.name);
      input.defaultValue = name;
      input.value = name;
    }
    Promise.all([keepAnswer('spirit/script.js'), store]).then(function () {
      if (gone) return;
      stop = card().watch(show);
      show(card().get());
    });

    parts.then(function () {
      if (!gone && ANSWER['spirit/element/fieldInput/script.js']) ANSWER['spirit/element/fieldInput/script.js'].attach(input, 'spirit/type/string/label/script.js');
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
