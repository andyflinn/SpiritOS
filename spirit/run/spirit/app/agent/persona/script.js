'use strict';
require('../../../script.js');

const { rowTable } = spirit.requireScript('spirit/app/agent/row/script.js');

function table(ctx) {
  return rowTable(ctx.db, {
    name: 'persona', fields: { persona: 'text?', model: 'key?', temperature: 'spirit/type/number/temperature/script.js?' },
    required: ['icon', 'label'],
    listed: ['icon', 'label', 'temperature'],
  }, ctx.publish);
}
module.exports = { table: table };
