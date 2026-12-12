'use strict';
(function () {
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/testicle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () {  }); });
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || null : null; }
(function () {
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () {  }); else ANSWER[p] = a;
    return a;
  }
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/app/rowFormToggle/script.js');
  var S = window.spirit = window.spirit || {};
  var parts = Promise.all(['spirit/element/search/app/rowFormToggle/script.js', 'spirit/app/testicle/script.js'].map(function (p) { return S.requireScript(p); }));
  parts.catch(function () {});

  function words(on) { return on ? 'interactive' : 'auto'; }
  function jsonWords(on) { return on ? 'scriptJson on: test/script.json files are written' : 'scriptJson off: no test/script.json is written'; }

  function create(container) {
    var gone = false;
    var release = null;
    var toggle = null;
    var shown = null;
    var toggleJson = null;
    var shownJson = null;
    container.innerHTML = '<div class="testicle-config" style="height:100%;overflow:auto"><div class="testicle-title">⚙ Configuration</div><div class="testicle-config-form"></div><div class="testicle-config-json"></div>' +
      '<div class="testicle-config-said"></div></div>';
    var said = container.querySelector('.testicle-config-said');
    function draw(p) {
      if (gone || !toggle || !p || typeof p.interactive !== 'boolean') return;
      shown = p.interactive;
      toggle.set(shown, words(shown));
      if (toggleJson && typeof p.scriptJson === 'boolean') { shownJson = p.scriptJson; toggleJson.set(shownJson, jsonWords(shownJson)); }
    }
    parts.then(function () {
      if (gone) return;
      toggle = ANSWER['spirit/element/search/app/rowFormToggle/script.js'].create(container.querySelector('.testicle-config-form'), { on: true, words: '',
        press: function () {
          if (gone || typeof shown !== 'boolean') return;
          said.textContent = '';
          Promise.resolve(ANSWER['spirit/app/testicle/script.js'].preferences({ preferences: { interactive: !shown } })).then(null, function (e) {
            if (!gone) said.textContent = String((e && e.message) || e || 'preferences failed');
          });
        } });
      toggleJson = ANSWER['spirit/element/search/app/rowFormToggle/script.js'].create(container.querySelector('.testicle-config-json'), { on: false, words: jsonWords(false),
        press: function () {
          if (gone || typeof shownJson !== 'boolean') return;
          said.textContent = '';
          Promise.resolve(ANSWER['spirit/app/testicle/script.js'].preferences({ preferences: { scriptJson: !shownJson } })).then(null, function (e) {
            if (!gone) said.textContent = String((e && e.message) || e || 'preferences failed');
          });
        } });
      return Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).then(function () {
        if (gone) return;
        var P = keptRows('spirit/app/testicle/script.js').preferences;
        draw(P.get());
        release = P.watch(draw);
        return Promise.resolve(ANSWER['spirit/app/testicle/script.js'].preferences({})).then(function (p) { if (!gone) P.keep(p && p.preferences); });
      });
    }).then(null, function (e) { if (!gone) said.textContent = String((e && e.message) || e || 'preferences failed'); });
    return {
      destroy: function () {
        gone = true;
        if (typeof release === 'function') release();
        release = null;
        container.innerHTML = '';
      },
    };
  }

  module.exports = { create: create };
}());
}());
