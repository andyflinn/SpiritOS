'use strict';
require('../../../script.js');

// spirit/run/spirit/app/agent/job/script.js
// THE JOB TABLE (goal/G41.4). Andy, box v22: "a job table. keyed by ID same as the shadow-roll (with Label and
// Description, boolean loop-flag (not for the model, for the agent-app), and a codeMirror-field for the job-description
// that may come with a prompt)": loop and job. SINCE goal/G41.21 (box v17) a job names its persona, and since goal/G49.48 a
// model where it named a provider (box v7: "job: id, icon, label, loop, job, persona, model"); the
// grant table, and the delete hook that dropped a job's grants, are gone. NO BUNDLE (goal/G49.39, box v12: "the agent's persona and job bundle field is dropped"; it was stored and never used).
// No description since goal/G41.21 (Andy: "ALL, drop the description for ALL tables. it does NOTHING AND IS USELESS.").
const { rowTable } = spirit.requireScript('spirit/app/agent/row/script.js');

function table(ctx) {
  return rowTable(ctx.db, {
    name: 'job',
    fields: { loop: 'bool?', job: 'text?', persona: 'key?', model: 'key?' },
    // goal/G41.21: "# mandatory fields (server AND ui)"; "job: icon, label".
    required: ['icon', 'label'],
  }, ctx.publish);
}
// What it hands out: an object holding its function (goal/G49.16; Andy: "A FUNCTION MUST ALWAYS BE INSTALLED INSIDE A CONTAINING OBJECT. PERIOD!").
module.exports = { table: table };
