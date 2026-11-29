'use strict';
require('../../../script.js');

// spirit/run/spirit/app/pushOrigin/cgi/script.js
// PUSHORIGIN, A CGI APP (goal/G49.32, box v7: the one-shot jobs "become cgi apps with a verb run", as backup is since
// goal/G49.31): the node starts this for each call. run answers started at once and works on the clone this app stands in; the
// process lets go of the app's pipe once it has answered (spirit/server/app/script.js), tells the app's job what it did, and exits.
const appServer = spirit.requireScript('spirit/server/app/script.js');
const { pushOrigin, ownClone } = spirit.requireScript('spirit/app/pushOrigin/engine/script.js');
function tell(state, text) { spirit.eventStream.publish({ job: { state: state, text: text } }); }
function once() {
  tell('running', 'pushing');
  return Promise.resolve().then(function () { return pushOrigin({ repo: ownClone() }); }).then(function (r) {
    const text = r && r.ok ? 'pushOrigin: ok' : 'pushOrigin: ' + ((r && r.reason) || 'failed');
    console.log(text);
    tell(r && r.ok ? 'done' : 'failed', text);
  }, function (e) {
    const text = 'pushOrigin: ' + ((e && e.message) || e);
    console.log(text);
    tell('failed', text);
  // Its last word is a post to the node, sent as it was told: a moment for it to leave before the process ends.
  }).then(function () { setTimeout(function () { process.exit(0); }, 1000); });
}
appServer.serve({
  run: {
    request: {}, reply: { started: true },
    handler: function () { setImmediate(once); return { started: true }; },
  },
// No peer user: this is the owner's housekeeping (apiAuth/G1.10).
});
