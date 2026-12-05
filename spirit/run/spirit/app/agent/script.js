'use strict';
// spirit/run/spirit/app/agent/script.js: the agent server's branch interface. An app of spirit/app/ has it at its top, as a
// branch of spirit/<branch>/ does (goal/G43.27), where the node's branchDir, appServer's withAgents and every caller, by this path,
// find it.
// THE agent SERVER'S INTERFACE (goal/G41.1): every verb it serves, by name. Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"); the loader reads them, so this file names the verbs and nothing more.
// A verb added to the server is added here and as its <verb>.json, in the same commit. DEBUG is appServer's, not listed here.
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page
// (spirit.js runs this file there, with no require of its own, and waits for what it asks) and in node.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/agent/client/script.js'); else window.spirit.requireScript('spirit/app/agent/client/script.js');
module.exports = {
  verbs: ['persona.add', 'persona.set', 'persona.delete', 'persona.get', 'persona.search', 'model.add', 'model.set', 'model.delete', 'model.get', 'model.search', 'job.add', 'job.set', 'job.delete', 'job.get', 'job.search', 'model.fill', 'job.run', 'subscribe', 'unsubscribe'],
};
