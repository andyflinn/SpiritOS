'use strict';
// spirit/run/spirit/app/script.js
// THE app BRANCH ON THE SPIRIT OBJECT (goal/G43.2): the node's apps. Written to spirit.js's standard: every verb the node
// mounts for this branch, by name; the spirit object makes each one a checked async call, spirit.app.<function>(args).
// Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"); the loader reads them, so this file names the verbs and nothing more.
// A verb added to the branch is added here and as its <verb>.json, in the same commit.
// It names no branch of its own: the node maps it (goal/G32.3), answering this text to api {branch}.
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page
// (spirit.js runs this file there, with no require of its own, and waits for what it asks) and in node.
if (typeof require === 'function') require('../script.js').requireScript('spirit/app/client/script.js'); else window.spirit.requireScript('spirit/app/client/script.js');
module.exports = {
  verbs: ['search', 'active', 'label', 'icon'],
  // THE PAGE'S FUNCTION IS NOT THE VERB (goal/G43.7; Andy: "spirit.required.spirit.app.api.searchApp() which IMPLEMENTS the verb search, but isn't the
  // verb itself."): the verb stays a word on the wire, and spirit.app holds no word of its own.
  functions: { search: 'searchApp', active: 'activeApp', label: 'labelApp', icon: 'iconApp' },
};
