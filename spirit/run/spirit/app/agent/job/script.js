'use strict';
require('../../../script.js');

// spirit/run/spirit/app/agent/job/script.js
// THE JOB TABLE (goal/G41.4). Andy, box v22: "a job table. keyed by ID same as the shadow-roll", with a codeMirror field for
// the job, that may come with a prompt. SINCE goal/G49.49 (box v7; Andy: "the job row should lose \"loop\" and persona") A JOB
// IS ITS ICON, LABEL, TEXT AND TOKEN LIMIT (goal/G49.51: no model, the run picks it): the text is the whole instruction a run sends, maxTokens the most tokens the
// model may answer with, 0 for no limit (box v10, point 11). No bundle (goal/G49.39, box v12), no
// description (goal/G41.21). The old table is not mended: it is deleted by hand, on his word.
//
// THE VERB job.run (goal/G49.49; its own verb since goal/G49.50): run {id, values, callback}, a job sent to the model the run picks, the
// answer going to the callback (../run/script.js, which checks them).
const { rowTable } = spirit.requireScript('spirit/app/agent/row/script.js');
const { runs } = spirit.requireScript('spirit/app/agent/run/script.js');

function table(ctx) {
  const table = rowTable(ctx.db, {
    name: 'job',
    fields: { job: 'text?', temperature: 'spirit/type/number/temperature/script.js?', maxTokens: 'spirit/type/number/integer/script.js?' },
    check: function (a) { return a.maxTokens !== undefined && !(a.maxTokens >= 0) ? 'maxTokens is a whole number of tokens, 0 for no limit' : ''; },
    // goal/G41.21: "# mandatory fields (server AND ui)"; "job: icon, label".
    required: ['icon', 'label'],
    // Its list shows the temperature too (goal/G49.51), which a search answers.
    listed: ['icon', 'label', 'temperature'],
  }, ctx.publish);
  const running = runs(ctx);
  table.verbs.run = {
    accepts: function (a) { return !!a && typeof a === 'object' && !Array.isArray(a); },
    handler: function (a) { return running.run(a, running.jobFile(a.job)); },
  };
  return table;
}
// What it hands out: an object holding its function (goal/G49.16; Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING OBJECT. PERIOD!").
module.exports = { table: table };
