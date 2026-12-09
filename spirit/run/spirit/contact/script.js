'use strict';
if (typeof require === 'function') require('../script.js').requireScript('spirit/contact/client/script.js'); else window.spirit.requireScript('spirit/contact/client/script.js');
module.exports = {
  verbs: ['search', 'get', 'block', 'unblock', 'accept', 'label', 'forget', 'faceable', 'add', 'claim', 'face', 'join', 'leave'],
};
