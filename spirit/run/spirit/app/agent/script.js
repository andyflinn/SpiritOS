'use strict';
spirit.requireScript('spirit/app/agent/client/script.js');
spirit.requireScript('spirit/server/app/verbs/script.js');
module.exports = {
  verbs: ['persona.add', 'persona.set', 'persona.delete', 'persona.get', 'persona.search', 'model.add', 'model.set', 'model.delete', 'model.get', 'model.search', 'model.fill', 'job.run'],
};
