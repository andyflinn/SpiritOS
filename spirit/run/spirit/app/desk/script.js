'use strict';
// spirit/run/spirit/app/desk/: the desk server's branch interface, at the top of the desk app's folder (goal/G43.27)
// THE desk SERVER'S INTERFACE (goal/G32.3): every verb it serves, by name.
// Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"); the loader reads them, so this file names the verbs and nothing more.
// Its <verb>.json files are WRITTEN BY HAND FROM THE HANDLERS (Andy, 2026-10-22, on the generated first cut: "request validation
// worth a damn?"). A verb added to the server is added here and as its <verb>.json, in the same commit. DEBUG is appServer's, not listed here. No rule verb is served (goal/G47.4, box v36).
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page
// (spirit.js runs this file there, with no require of its own, and waits for what it asks) and in node.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/desk/client/script.js'); else window.spirit.requireScript('spirit/app/desk/client/script.js');
module.exports = {
  verbs: ['box.write', 'chat.add', 'chat.reply', 'chat.search', 'check.add', 'check.set', 'goal.add', 'item.add', 'item.box', 'item.chat', 'item.checks', 'item.delete', 'item.get', 'item.rename', 'item.status', 'items.search', 'press.go', 'press.go-all', 'press.done', 'press.reopen', 'press.close', 'press.bring-back', 'press.abandon', 'press.start-design', 'press.end-design', 'press.design-complete', 'press.make-current', 'subscribe', 'unsubscribe'],
};
