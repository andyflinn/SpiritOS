'use strict';
// spirit/run/spirit/app/chat/: the chat server's branch interface, where 'spirit/app/chat/script.js' finds it (goal/G41.12)
// THE chat SERVER'S INTERFACE (goal/G32.3; the branch is chat, as its folder, since goal/G43.31): every verb it serves, by name.
// Each verb's request and reply are in its <verb>.json beside this file, the one place (goal/G49.42; Andy: "ONE SINGLE PLACE FOR EVERY BRANCH VERBS REQUEST AND REPLY VALIDATION"); the loader reads them, so this file names the verbs and nothing more.
// A verb added to the server is added here and as its <verb>.json, in the same commit.
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page
// (spirit.js runs this file there, with no require of its own, and waits for what it asks) and in node.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/chat/client/script.js'); else window.spirit.requireScript('spirit/app/chat/client/script.js');
module.exports = {
  verbs: ['chat.read', 'chat.search', 'chats.search', 'line.receive', 'line.write'],
};
