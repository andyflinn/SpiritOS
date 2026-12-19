'use strict';
(function () {
['spirit/app/testicle/script.js'].forEach(function (p) { window.spirit.requireScript(p); });
function keptRows(p) { var b = window.spirit.requireScript(p); return b && !(b instanceof Error) && b.client ? b.client : null; }
(function () {
  if (window.spirit && typeof window.spirit.requireScript === 'function') window.spirit.requireScript('spirit/element/search/app/rowFormToggle/script.js');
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
      toggle = window.spirit.requireScript('spirit/element/search/app/rowFormToggle/script.js').create(container.querySelector('.testicle-config-form'), { on: true, words: '',
        press: function () {
          if (gone || typeof shown !== 'boolean') return;
          said.textContent = '';
          Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js').preferences({ preferences: { interactive: !shown } })).then(null, function (e) {
            if (!gone) said.textContent = String((e && e.message) || e || 'preferences failed');
          });
        } });
      toggleJson = window.spirit.requireScript('spirit/element/search/app/rowFormToggle/script.js').create(container.querySelector('.testicle-config-json'), { on: false, words: jsonWords(false),
        press: function () {
          if (gone || typeof shownJson !== 'boolean') return;
          said.textContent = '';
          Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js').preferences({ preferences: { scriptJson: !shownJson } })).then(null, function (e) {
            if (!gone) said.textContent = String((e && e.message) || e || 'preferences failed');
          });
        } });
      return Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js')).then(function () {
        if (gone) return;
        var P = keptRows('spirit/app/testicle/script.js').preferences;
        draw(P.get());
        release = P.watch(draw);
        return Promise.resolve(window.spirit.requireScript('spirit/app/testicle/script.js').preferences({})).then(function (p) { if (!gone) P.keep(p && p.preferences); });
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
