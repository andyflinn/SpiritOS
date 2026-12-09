'use strict';
if (typeof require === 'function') require('../script.js').requireScript('spirit/job/client/script.js'); else window.spirit.requireScript('spirit/job/client/script.js');
module.exports = {
  verbs: ['search', 'get', 'create', 'cancel', 'delete'],
};
