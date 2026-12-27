'use strict';
spirit.requireScript('spirit/app/testicle/client/script.js');
spirit.requireScript('spirit/server/app/verbs/script.js');
module.exports = {
  verbs: ['script.get', 'script.set', 'script.search', 'suite.search', 'suite.set', 'suite.whole.lab', 'testicle.search', 'testicle.result', 'testicle.rename', 'script.hold', 'run.limit.get', 'run.limit.set', 'red', 'run', 'run.all', 'run.red', 'run.all.cancel', 'script.json.clear', 'exposed.set', 'exposed.get', 'lab.hand', 'lab.give', 'busy', 'preferences', 'permit', 'setup', 'gaps.run', 'gaps.due', 'gaps.reply', 'gaps.cancel'],
};
