'use strict';
if (typeof require === 'function') require('../script.js').requireScript('spirit/relay/client/script.js'); else window.spirit.requireScript('spirit/relay/client/script.js');
module.exports = {
  verbs: ['post', 'reply', 'stream', 'faceAnswer', 'faceFeed', 'faceCall', 'faceEvents', 'faceState', 'faceLogin', 'faceLogout', 'card', 'claim', 'join', 'joinConfirm', 'face', 'search', 'rename', 'removePeer', 'invite', 'revoke', 'config', 'debug', 'monitor', 'relayLabel'],
};
