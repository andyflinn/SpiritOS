'use strict';
require('../../../../../script.js');
const fs = require('fs');
const path = require('path');
const appServer = spirit.requireScript('spirit/server/app/script.js');

const APP_DIR = 'spirit/app/cognitive/job/identifyDocStaleness';
const APP = 'spirit.app.cognitive.job.identifyDocStaleness';
const JOB_FILE = APP_DIR + '/cognitive/job/identifyDocStaleness.json';
const FIELD = 'documentationJudged';
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const WAIT_MS = 10 * 60 * 1000 + 15 * 1000;
const RETRY_MS = 400;

function tell(state, text) { spirit.eventStream.publish({ job: { state: state, text: text } }); }
function why(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && e.message) || e); }
function hashOf(script) { return spirit.requireScript(APP_DIR + '/judgedHash/script.js').judgedHash(script, RUN); }
function jsonFile(script) { return path.join(RUN, path.dirname(script), 'test', 'script.json'); }

function filedHash(script) {
  try {
    const value = JSON.parse(fs.readFileSync(jsonFile(script), 'utf8'));
    const said = value && typeof value === 'object' ? value[FIELD] : null;
    return said && typeof said === 'object' && !Array.isArray(said) ? String(said.hash || '') : '';
  } catch (e) { return ''; }
}

function due(script) {
  const filed = filedHash(script);
  return !filed || filed !== hashOf(script);
}

async function scripts() {
  const interface_ = await spirit.requireScript('spirit/app/testicle/script.js');
  const answer = await interface_['script.search']({ text: '' });
  const named = ((answer && answer.items) || []).map(function (i) { return String(i.key || ''); }).filter(Boolean);
  const out = named.filter(function (s) { return fs.existsSync(path.join(RUN, path.dirname(s), 'test', 'script.md')); });
  return { list: out.sort(), more: !!(answer && answer.more) };
}

async function ask(script, agent) {
  const dir = path.posix.dirname(script);
  const doc = dir + '/test/script.md';
  const own = dir + '/test/script.js';
  if (!fs.existsSync(path.join(RUN, doc))) return { skipped: 'no test/script.md' };
  const sizes = [sizeOf(script), sizeOf(own), sizeOf(doc)];
  tell('progress', script + ': asked with ' + (sizes[0] + sizes[1] + sizes[2]) + ' bytes (script ' + sizes[0] + ', test ' + sizes[1] + ', spec ' + sizes[2] + ')');
  const args = { job: JOB_FILE, values: {}, files: [{ word: 'script', file: script }, { word: 'test', file: own }, { word: 'doc', file: doc }], callback: { call: APP + '.complain', args: { script: script }, into: 'answer' } };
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

function sizeOf(file) {
  try { return fs.statSync(path.join(RUN, file)).size; } catch (e) { return 0; }
}

function weightOf(script) {
  const dir = path.posix.dirname(script);
  return sizeOf(script) + sizeOf(dir + '/test/script.js') + sizeOf(dir + '/test/script.md');
}

function lasting(ms) {
  const seconds = Math.max(1, Math.round(ms / 1000));
  if (seconds < 90) return seconds + ' s';
  const minutes = Math.round(seconds / 60);
  if (minutes < 90) return minutes + ' min';
  return Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min';
}

async function goThrough(given) {
  let list = null;
  let more = false;
  if (given) list = [given];
  else {
    try { const t = await scripts(); list = t.list.filter(due); more = t.more; } catch (e) { tell('failed', 'the script search failed: ' + why(e)); return; }
  }
  tell('running', 'judging ' + list.length + ' script' + (list.length === 1 ? '' : 's'));
  let agent = null;
  try { agent = await spirit.requireScript('spirit/app/agent/script.js'); } catch (e) { tell('failed', 'the agent app is not there: ' + why(e)); return; }
  let failed = 0;
  let skipped = 0;
  const reasons = [];
  let began = 0;
  const weights = list.map(weightOf);
  const total = weights.reduce(function (a, b) { return a + b; }, 0);
  let done = 0;
  for (let k = 0; k < list.length; k += 1) {
    let estimate = '';
    if (k > 0) done += weights[k - 1];
    if (list.length > 1) estimate = k === 0 || done === 0 ? ', estimating' : ', about ' + lasting((Date.now() - began) / done * (total - done)) + ' left';
    tell('progress', list[k] + ' (' + (k + 1) + ' of ' + list.length + ')' + estimate);
    const refused = await ask(list[k], agent);
    if (k === 0) began = Date.now();
    if (refused && refused.skipped) { skipped += 1; tell('progress', list[k] + ' skipped: ' + refused.skipped); if (reasons.indexOf(refused.skipped) === -1) reasons.push(refused.skipped); }
    else if (refused) { failed += 1; tell('progress', list[k] + ' failed: ' + refused); if (reasons.indexOf(refused) === -1) reasons.push(refused); }
  }
  tell(failed ? 'failed' : 'done', 'asked ' + (list.length - failed - skipped) + ' of ' + list.length + (skipped ? ', ' + skipped + ' skipped' : '') + (failed ? ', ' + failed + ' failed' : '') + (reasons.length ? ': ' + reasons.join('; ') : '') + (more ? ' (the first payload of the script search; more scripts than it holds)' : ''));
}

function fileObject(script) {
  const file = jsonFile(script);
  let text = null;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { if (e && e.code === 'ENOENT') return { file: file, value: {} }; throw e; }
  const value = JSON.parse(text);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('script.json is no object');
  return { file: file, value: value };
}

function gapsOf(text) {
  const body = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  let value = null;
  try { value = JSON.parse(body); } catch (e) { throw new Error('the answer is no JSON'); }
  if (!value || typeof value !== 'object' || !Array.isArray(value.gaps)) throw new Error('the answer has no gaps list');
  const kept = {};
  const order = [];
  value.gaps.forEach(function (g) {
    const sentence = g && typeof g.sentence === 'string' ? g.sentence.trim() : '';
    const severity = g ? g.severity : undefined;
    if (!sentence) throw new Error('a gap has no sentence');
    if (typeof severity !== 'number' || !isFinite(severity) || severity < 0 || severity > 1) throw new Error('a gap has no severity from 0 to 1');
    if (!(sentence in kept)) { kept[sentence] = severity; order.push(sentence); } else if (severity > kept[sentence]) kept[sentence] = severity;
  });
  return order.map(function (sentence) { return { sentence: sentence, severity: kept[sentence] }; });
}

function complain(args) {
  const answer = args.answer;
  if (!answer || !answer.head || answer.head.mode === 'not answered') {
    tell('progress', args.script + ' failed: ' + String((answer && answer.head && answer.head.why) || 'not answered'));
    return {};
  }
  try {
    const gaps = gapsOf(answer.reply);
    const here = fileObject(args.script);
    here.value[FIELD] = { hash: hashOf(args.script), gaps: gaps };
    fs.writeFileSync(here.file, JSON.stringify(here.value, null, 2) + '\n');
    const head = answer.head || {};
    tell('progress', args.script + ' answered by ' + String(head.model || 'a model') + (head.tokensIn !== undefined ? ', ' + head.tokensIn + ' tokens in, ' + head.tokensOut + ' out' : ''));
    tell('progress', args.script + (gaps.length ? ': ' + gaps.length + ' gap' + (gaps.length === 1 ? '' : 's') + ' filed' : ': nothing wrong'));
  } catch (e) {
    tell('progress', args.script + ' failed: ' + why(e));
  }
  return {};
}

appServer.serve({
  run: { handler: function (args) { setImmediate(function () { goThrough(String(args.script || '')).then(null, function (e) { tell('failed', why(e)); }).then(function () { setTimeout(function () { process.exit(0); }, 250); }); }); return {}; } },
  complain: { handler: complain },
});
