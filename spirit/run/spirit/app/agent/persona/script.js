'use strict';
require('../../../script.js');

// spirit/run/spirit/app/agent/persona/script.js
// THE PERSONA TABLE (goal/G41.4). Andy, box v22: "a persona table. keyed by ID same as the shadow-roll (with Label and
// Description, and a codeMirror-field for the persona-description i give it with every prompt)": persona is that text.
// SINCE goal/G49.48 a persona names a model, a row of the model table, where it named a provider (box v7: "persona: id, icon,
// label, persona, model"); not mandatory. NO BUNDLE (goal/G49.39, box v12: "the agent's persona and job bundle field is dropped"; it was stored and never used).
// No description since goal/G41.21 (Andy: "ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS.").
const { rowTable } = spirit.requireScript('spirit/app/agent/row/script.js');

function table(ctx) {
  return rowTable(ctx.db, {
    name: 'persona', fields: { persona: 'text?', model: 'key?', temperature: 'spirit/app/agent/type/number/temperature/script.js?' },
    // goal/G41.21: "# mandatory fields (server AND ui)"; "persona: icon, label".
    required: ['icon', 'label'],
    // Its list shows the temperature too (goal/G49.51), which a search answers.
    listed: ['icon', 'label', 'temperature'],
  }, ctx.publish);
}
// What it hands out: an object holding its function (goal/G49.16; Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING OBJECT. PERIOD!").
module.exports = { table: table };
