'use strict';
// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/element/script.js
// THE APP DETAIL'S FACE OF THE JOB (goal/G49.58, step 5; Andy: "the jobs element only needs to fill that template"): it is built on the common
// element of every one-shot job, spirit.element.oneShotJobElement, and fills it with this app and nothing else: the form, the run button and the
// status line are the template's, and the argument's face is the one its type names (scriptSelect: the script selector).
(function () {
  var COMMON = window.spirit.requireScript('spirit/element/oneShotJobElement/script.js');
  function create(host) {
    var inner = null;
    var gone = false;
    Promise.resolve(COMMON).then(function (common) {
      if (gone) return;
      inner = common.create(host, { app: 'spirit/app/cognitive/job/identifyDocStaleness/script.js' });
    });
    return { destroy: function () { gone = true; if (inner && typeof inner.destroy === 'function') inner.destroy(); inner = null; } };
  }
  module.exports = { create: create };
}());
