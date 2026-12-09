'use strict';
// IN A FUNCTION OF ITS OWN (goal/G49.23; the browser rule "it does not pollute the window namespace"): a page may load this file by a
// plain script tag, so nothing it declares stands on the window; what it hands out goes through module.exports.
(function () {
// spirit/run/spirit/app/cognitiveJob/element/script.js
// THE COGNITIVE JOB APP'S FACE (goal/G49.59, box v21; Andy, 2026-12-09 10:46: "the app is 'cognitiveJob', its element is 'cognitiveJobEditor'"; "this app will be a
// shell only and be a simple wrapper for the new element spirit.element.cognitiveJobEditor"). The editor is the element's; this face only mounts it. Its test: ./test/script.js.
//
//   spirit.app.cognitiveJob.element.create(container, { path }) -> { destroy() }
var EDITOR = 'spirit/element/cognitiveJobEditor/script.js';
  function create(container, opts) {
    var gone = false;
    var made = null;
    Promise.resolve(window.spirit.requireScript(EDITOR)).then(function (E) {
      if (!gone) made = E.create(container, opts || {});
    }, function () { if (!gone) container.textContent = 'The job editor could not be loaded.'; });
    return {
      destroy: function () {
        gone = true;
        if (made && typeof made.destroy === 'function') made.destroy();
        made = null;
        container.innerHTML = '';
      },
    };
  }
  module.exports = { create: create };
}());
