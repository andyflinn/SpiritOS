'use strict';
if (typeof require === 'function') require('../script.js').requireScript('spirit/provider/client/script.js'); else window.spirit.requireScript('spirit/provider/client/script.js');
module.exports = {
  verbs: ['search', 'get', 'add', 'set', 'delete'],
};
