'use strict';
require('../../../script.js');

// spirit/run/spirit/app/chat/server/script.js
// CHAT'S SERVER SCRIPT (goal/G43.31; Andy: "chat.js splits between browser and node.... the usual pattern"). The node starts this
// name: it loads ../engine/script.js, the chat server. The page loads the app's main element, ../element/script.js, itself (Andy: "the
// app-element must be spirit/app/chat/element/script.js"; goal/G43.32, rule 4). Its contract and its test: ./test/script.md and ./test/script.js.
spirit.requireScript('spirit/app/chat/engine/script.js');
