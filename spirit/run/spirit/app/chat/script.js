'use strict';
// spirit/run/spirit/app/chat/: the chat server's branch interface, where 'spirit/app/chat/script.js' finds it (goal/G41.12)
// THE chat SERVER'S INTERFACE (goal/G32.3; the branch is chat, as its folder, since goal/G43.31): every verb it serves, each argument with its rule (spirit.js's
// standard, '?' optional). The node answers this text to api {branch} without the server hearing of it, and maps it
// to its name: it names no branch of its own. The rules are written by hand from the handlers in chat/engine/script.js, not
// from the request shapes: an argument a handler cannot do without is required, and each carries the tightest rule
// every value the handler takes still passes. The server checks everything again. A verb added to the server is added
// here, in the same commit.
// ITS COMPANION client/script.js, REQUIRED HERE AND NOWHERE ELSE (goal/G47.1; Andy's rule: "every api.js requires it's companion
// data.js, and is the only script to require that data.js"): whoever requires this branch has its data with it, on a page
// (spirit.js runs this file there, with no require of its own, and waits for what it asks) and in node.
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/chat/client/script.js'); else window.spirit.requireScript('spirit/app/chat/client/script.js');
module.exports = {
  verbs: {
    // One chat, by the peer's key; before and after are the writer's times, UTC milliseconds since 1970 (0 for none), after wins.
    'chat.read': { peer: 'spirit/type/string/IDNew/script.js', before: 'spirit/app/chat/type/number/UTC/script.js?', after: 'spirit/app/chat/type/number/UTC/script.js?' },
    // One chat searched: text ('' matches every line), who 'me', 'them', 'both' or ''.
    'chat.search': { peer: 'spirit/type/string/IDNew/script.js', text: 'spirit/type/string/descriptionSelect/script.js?', who: 'spirit/app/chat/type/string/chatWho/script.js?' },
    'chats.search': {},
    // A peer's line, posted by its chat server: the writer is the sealed caller, so no key travels. seq above 0;
    // re {writer, seq} names the line answered, none when left out.
    'line.receive': { seq: 'spirit/type/number/integer/script.js', at: 'spirit/app/chat/type/number/UTC/script.js', text: 'spirit/type/string/paragraph/script.js', re: 'spirit/type/object/payload/script.js?' },
    // The owner writes to a peer, named by its key (the chat server matches no label); re as above.
    'line.write': { to: 'spirit/type/string/IDNew/script.js', text: 'spirit/type/string/paragraph/script.js', re: 'spirit/type/object/payload/script.js?' },
  },
};
