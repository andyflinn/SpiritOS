'use strict';
require('../../../../../script.js');

// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/cgi/script.js
// THE FIRST COGNITIVE JOB, A CGI APP (goal/G49.58, step 5; Andy, 2026-12-08: "each cognitive jobs is it's own cgi-one-shot-job-branch", "the
// identifyDocStaleness job needs to accept either a script ... or \"\" (all)"; box v31 part B). It looks for documentation that is not up to date and true.
//
//   run {script}      answers {} at once. For the script given, or for every script with a test/script.md when none is given, ONE AGENT RUN
//                     EACH (the agent's job.run, one prompt, the job file ./cognitive/job/identifyDocStaleness.json, @script the script and @doc
//                     its test/script.md), one after the other: the agent refuses a callback verb that is active (already-running), and this waits
//                     for it to be free before it asks the next. What the run does goes out on the app's job.
//   complain {script, answer}   what the agent's job.run calls back, one answer for one script: an answered reply is filed, the model's answer text,
//                     as staleDocumentation in the script's test/script.json (made when there is none; its other fields stay; empty when the
//                     model found nothing wrong); a reply not answered changes nothing and goes out as failed, with its reason. A script.json that
//                     cannot be written goes out as failed, and the app goes on.
// The app knows nothing else: no reader, no store, no log (Andy 10:23). A cgi process is new at every call, so the two verbs share nothing.

const fs = require('fs');
const path = require('path');
const appServer = spirit.requireScript('spirit/server/app/script.js');

const APP_DIR = 'spirit/app/cognitive/job/identifyDocStaleness';
const APP = 'spirit.app.cognitive.job.identifyDocStaleness';
const JOB_FILE = APP_DIR + '/cognitive/job/identifyDocStaleness.json';
const FIELD = 'staleDocumentation';
// The run root, the folder every path of the tree starts at: this file is six folders below it.
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
// How long a run waits for the agent to take its next request: the agent's time budget and some, for one agent run before it.
const WAIT_MS = 10 * 60 * 1000 + 15 * 1000;
const RETRY_MS = 400;

function tell(state, text) { spirit.eventStream.publish({ job: { state: state, text: text } }); }
function why(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && e.message) || e); }

// Every script of testicle's script table, as testicle's script.search answers it with no words (goal/G49.58, the box "Script search cleanup"; Andy, 2026-12-09:
// "the identifyDocStaleness app of course needs to loop through the testicle-script-table"): a search is bounded, its first payload and nothing more, so "all" is
// what the table's first payload holds, and the last line says when the search had more. It keeps the scripts that have a test/script.md, the documentation
// (Andy 21:46: beside test/script.js and test/script.json). The disk is asked only whether that one file is there.
async function scripts() {
  const interface_ = await spirit.requireScript('spirit/app/testicle/script.js');
  const answer = await interface_['script.search']({ text: '' });
  const named = ((answer && answer.items) || []).map(function (i) { return String(i.key || ''); }).filter(Boolean);
  const out = named.filter(function (s) { return fs.existsSync(path.join(RUN, path.dirname(s), 'test', 'script.md')); });
  return { list: out.sort(), more: !!(answer && answer.more) };
}

// One agent run for one script, asked until the agent takes it: it refuses a callback verb that is still active, already-running.
async function ask(script, agent) {
  const doc = path.posix.join(path.posix.dirname(script), 'test', 'script.md');
  // A script with no test/script.md has no document to judge: skipped, and said so (Andy 21:46).
  if (!fs.existsSync(path.join(RUN, doc))) return { skipped: 'no test/script.md' };
  const args = { job: JOB_FILE, values: {}, files: [{ word: 'script', file: script }, { word: 'doc', file: doc }], callback: { call: APP + '.complain', args: { script: script }, into: 'answer' } };
  const until = Date.now() + WAIT_MS;
  for (;;) {
    try { await agent['job.run'](args); return null; } catch (e) {
      if (/already-running/.test(JSON.stringify(e && e.body || '') + String(e && e.message))) {
        if (Date.now() > until) return 'the agent never took it: still running another';
        await new Promise(function (r) { setTimeout(r, RETRY_MS); });
        continue;
      }
      return why(e);
    }
  }
}

async function goThrough(given) {
  let list = null;
  let more = false;
  if (given) list = [given];
  else {
    try { const t = await scripts(); list = t.list; more = t.more; } catch (e) { tell('failed', 'the script search failed: ' + why(e)); return; }
  }
  tell('running', 'judging ' + list.length + ' script' + (list.length === 1 ? '' : 's'));
  let agent = null;
  try { agent = await spirit.requireScript('spirit/app/agent/script.js'); } catch (e) { tell('failed', 'the agent app is not there: ' + why(e)); return; }
  let failed = 0;
  let skipped = 0;
  const reasons = [];
  for (let k = 0; k < list.length; k += 1) {
    tell('progress', list[k] + ' (' + (k + 1) + ' of ' + list.length + ')');
    const refused = await ask(list[k], agent);
    if (refused && refused.skipped) { skipped += 1; tell('progress', list[k] + ' skipped: ' + refused.skipped); if (reasons.indexOf(refused.skipped) === -1) reasons.push(refused.skipped); }
    else if (refused) { failed += 1; tell('progress', list[k] + ' failed: ' + refused); if (reasons.indexOf(refused) === -1) reasons.push(refused); }
  }
  // The last line says how many were asked, and the reason of whatever was skipped or failed.
  tell(failed ? 'failed' : 'done', 'asked ' + (list.length - failed - skipped) + ' of ' + list.length + (skipped ? ', ' + skipped + ' skipped' : '') + (failed ? ', ' + failed + ' failed' : '') + (reasons.length ? ': ' + reasons.join('; ') : '') + (more ? ' (the first payload of the script search; more scripts are there)' : ''));
}

// The test/script.json of a script: its object ({} when there is none).
function jsonBeside(script) {
  const file = path.join(RUN, path.dirname(script), 'test', 'script.json');
  let text = null;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { if (e && e.code === 'ENOENT') return { file: file, value: {} }; throw e; }
  const value = JSON.parse(text);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('script.json is no object');
  return { file: file, value: value };
}

function complain(args) {
  const answer = args.answer;
  if (!answer || !answer.head || answer.head.mode === 'not answered') {
    tell('progress', args.script + ' failed: ' + String((answer && answer.head && answer.head.why) || 'not answered'));
    return {};
  }
  try {
    const here = jsonBeside(args.script);
    here.value[FIELD] = String(answer.reply || '').trim();
    fs.writeFileSync(here.file, JSON.stringify(here.value, null, 2) + '\n');
    tell('progress', args.script + (here.value[FIELD] ? ': complaint filed' : ': nothing wrong'));
  } catch (e) {
    tell('progress', args.script + ' failed: ' + why(e));
  }
  return {};
}

appServer.serve({
  run: { handler: function (args) { setImmediate(function () { goThrough(String(args.script || '')).then(null, function (e) { tell('failed', why(e)); }).then(function () { setTimeout(function () { process.exit(0); }, 250); }); }); return {}; } },
  complain: { handler: complain },
});
