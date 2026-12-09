'use strict';
if (typeof require === 'function') require('../script.js').requireScript('spirit/bundle/client/script.js'); else window.spirit.requireScript('spirit/bundle/client/script.js');
module.exports = {
  verbs: ['search', 'get', 'add', 'delete'],
};
