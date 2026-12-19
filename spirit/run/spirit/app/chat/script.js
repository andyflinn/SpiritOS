'use strict';
spirit.requireScript('spirit/app/chat/client/script.js');
spirit.requireScript('spirit/server/app/verbs/script.js');
module.exports = {
  verbs: ['chat.read', 'chat.search', 'chats.search', 'line.receive', 'line.write'],
};
