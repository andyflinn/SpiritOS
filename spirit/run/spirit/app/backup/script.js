'use strict';
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/backup/client/script.js'); else window.spirit.requireScript('spirit/app/backup/client/script.js');
if (typeof require === 'function') require('../../script.js').requireScript('spirit/server/app/verbs/script.js'); else window.spirit.requireScript('spirit/server/app/verbs/script.js');
module.exports = {
  verbs: ['run'],
};
