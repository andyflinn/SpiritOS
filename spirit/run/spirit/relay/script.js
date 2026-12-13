'use strict';
if (typeof require === 'function') require('../script.js').requireScript('spirit/relay/client/script.js'); else window.spirit.requireScript('spirit/relay/client/script.js');
module.exports = {
  verbs: ['post', 'reply', 'stream', 'face.answer', 'face.feed', 'face.call', 'face.events', 'face.state', 'face.login', 'face.logout', 'card', 'claim', 'join', 'join.confirm', 'face', 'search', 'rename', 'remove.peer', 'invite', 'revoke', 'config', 'debug', 'monitor', 'relay.label'],
};
