'use strict';
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/icons/client/script.js'); else window.spirit.requireScript('spirit/app/icons/client/script.js');
if (typeof require === 'function') require('../../script.js').requireScript('spirit/server/app/verbs/script.js'); else window.spirit.requireScript('spirit/server/app/verbs/script.js');
module.exports = {
  verbs: ['icon.search', 'icon.get', 'icon.add', 'icon.set', 'icon.delete'],
};
