'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// THE BRANCHES IT READS, AS spirit.requireScript HANDS THEM BACK (goal/G49.23, box v22 Part 1: "an element reads a branch's rows from
// the branch spirit.requireScript hands back; it asks for no client"): each kept once loaded, its rows on it, a new-shape branch's
// as client, an old-shape branch's as data.
var KEPT_BRANCHES = {};
if (typeof window !== 'undefined' && window.spirit && typeof window.spirit.requireScript === 'function') ['spirit/app/testicle/script.js'].forEach(function (p) { Promise.resolve(window.spirit.requireScript(p)).then(function (b) { KEPT_BRANCHES[p] = b || null; }, function () { /* not there: no rows */ }); });
// A new-shape branch carries its rows as client, an old-shape one as data.
function keptRows(p) { var b = KEPT_BRANCHES[p]; return b ? b.client || b.data || null : null; }
// spirit/run/spirit/element/settingsPanel/script.js
// THE ⚙ SETTINGS PANEL, AN ELEMENT OF ITS OWN (goal/G47.1, box v134-135: "every part of testicle's face is an element of its
// own, just spirit/app/testicle/element/<element-name>.js", "element/settingsPanel.js (the ⚙ settings panel)"). It was
// configPanel in ../element.js. Its test: ./test/settingsPanel.js.
//
//   spirit.required.spirit.app.testicle.element.settingsPanel.create(container) -> { destroy() }
//
// THE CONFIGURATION PANEL (goal/G47.1, box v79, 2): "this icon will open a panel in the left workbech pane, titled: \"⚙
// Configuration\"", "the one switch it maintains in a rowForm is: interactive | auto where the default will be
// \"interactive\"". The switch is the preference interactive (box v79, 4): asked of the preferences verb once, then followed in
// testicle's branch, which the stream keeps; a press sends the other mode, and what a press did, a refusal, is said below the
// form. NO SAVE (box v80, 2: "the switch is the same style form the app uses for toggles (rowFormToggle); a change is sent to
// the server at once, and the server streams it back, which sets the switch"): on is interactive, off auto.
(function () {
  // WHAT IT ASKS FOR, KEPT AS spirit.requireScript HANDS IT BACK (goal/G49.9: never read at its spirit.required place).
  var ANSWER = {};
  function keepAnswer(p) {
    var a = window.spirit.requireScript(p);
    if (a && typeof a.then === 'function') a.then(function (m) { ANSWER[p] = m; }, function () { /* not loaded: no answer */ }); else ANSWER[p] = a;
    return a;
  }
  // What it reads, it asks for itself, as it runs (goal/G49.9; rule/26).
  if (window.spirit && typeof window.spirit.requireScript === 'function') keepAnswer('spirit/element/search/app/rowFormToggle/script.js');
  var S = window.spirit = window.spirit || {};
  // WHAT IT DRAWS WITH, IT LOADS ITSELF (rule/26): the toggle row and testicle's interface.
  var parts = Promise.all(['spirit/element/search/app/rowFormToggle/script.js', 'spirit/app/testicle/script.js'].map(function (p) { return S.requireScript(p); }));
  // A NODE WITH NO TESTICLE refuses its interface: the panel says so; the refusal is never left unhandled.
  parts.catch(function () {});

  function words(on) { return on ? 'interactive' : 'auto'; }

  function create(container) {
    var gone = false;
    var release = null;
    var toggle = null;
    var shown = null;
    // Its box keeps what it holds inside (overflow not visible).
    container.innerHTML = '<div class="testicle-config" style="height:100%;overflow:auto"><div class="testicle-title">⚙ Configuration</div><div class="testicle-config-form"></div>' +
      '<div class="testicle-config-said"></div></div>';
    var said = container.querySelector('.testicle-config-said');
    function draw(p) {
      if (gone || !toggle || !p || typeof p.interactive !== 'boolean') return;
      shown = p.interactive;
      toggle.set(shown, words(shown));
    }
    parts.then(function () {
      if (gone) return;
      toggle = ANSWER['spirit/element/search/app/rowFormToggle/script.js'].create(container.querySelector('.testicle-config-form'), { on: true, words: '',
        press: function () {
          if (gone || typeof shown !== 'boolean') return;
          said.textContent = '';
          Promise.resolve(ANSWER['spirit/app/testicle/script.js'].preferences({ interactive: !shown })).then(null, function (e) {
            if (!gone) said.textContent = String((e && e.message) || e || 'preferences failed');
          });
        } });
      return Promise.resolve(keepAnswer('spirit/app/testicle/script.js')).then(function () {
        if (gone) return;
        var P = keptRows('spirit/app/testicle/script.js').preferences;
        draw(P.get());
        release = P.watch(draw);
        // What it stands at before anything streamed: asked once, kept in the branch the switch follows.
        return Promise.resolve(ANSWER['spirit/app/testicle/script.js'].preferences({})).then(function (p) { if (!gone) P.keep(p); });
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

  // What it hands out, as the loader places it (goal/G49.9: module.exports, on the node and on a page alike).
  module.exports = { create: create };
}());
}());
