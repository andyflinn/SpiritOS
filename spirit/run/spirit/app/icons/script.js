'use strict';
// spirit/run/spirit/app/icons/script.js: the icons branch's interface, at the top of the app folder (goal/G43.19, Q5), where the
// node and a page ask it by this path. Every verb icons/engine/script.js serves, by name.
// Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"); the loader reads them, so this file names the verbs and nothing more.
// A verb added there is added here and as its <verb>.json, in the same commit. DEBUG is appServer's, not listed here.
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page
// (spirit.js runs this file there, with no require of its own, and waits for what it asks) and in node.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/icons/client/script.js'); else window.spirit.requireScript('spirit/app/icons/client/script.js');
module.exports = {
  verbs: ['icon.search', 'icon.get', 'icon.add', 'icon.set', 'icon.delete'],
};
