'use strict';
if (typeof require === 'function') require('../../script.js').requireScript('spirit/app/desk/client/script.js'); else window.spirit.requireScript('spirit/app/desk/client/script.js');
if (typeof require === 'function') require('../../script.js').requireScript('spirit/server/app/verbs/script.js'); else window.spirit.requireScript('spirit/server/app/verbs/script.js');
module.exports = {
  verbs: ['box.write', 'chat.add', 'chat.reply', 'chat.search', 'check.add', 'check.set', 'goal.add', 'item.add', 'item.box', 'item.chat', 'item.checks', 'item.delete', 'item.get', 'item.rename', 'item.status', 'items.search', 'press.go', 'press.go-all', 'press.done', 'press.reopen', 'press.close', 'press.bring-back', 'press.abandon', 'press.start-design', 'press.end-design', 'press.design-complete', 'press.make-current'],
};
