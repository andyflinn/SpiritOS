'use strict';
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/chat/client/script.js'); else window.spirit.requireScript('spirit/app/chat/client/script.js');
if (typeof require === 'function') require('../../script.js').requireScript('spirit/server/app/verbs/script.js'); else window.spirit.requireScript('spirit/server/app/verbs/script.js');
module.exports = {
  verbs: ['chat.read', 'chat.search', 'chats.search', 'line.receive', 'line.write'],
};
