'use strict';
const fs = require('fs');
const path = require('path');
const appServer = spirit.requireScript('spirit/server/app/script.js');

const APP_DIR = 'spirit/app/testicle/cognitive/job/gaps';
const APP = 'spirit.app.testicle.cognitive.job.gaps';
const JOB_FILE = APP_DIR + '/cognitive/job/gaps.json';
const FIELD = 'cognitive';
const TITLE = 'its documentation says what it does and what its test checks';
const TOP = 3;
const RUN = spirit.runRoot;
const WAIT_MS = 10 * 60 * 1000 + 15 * 1000;
const LATE_MS = 2000;
const RETRY_MS = 400;

let plan = null;
let lastEta;
function etaNow() {
  if (!plan) return lastEta;
  const mine = plan.took;
  if (!mine.length) return lastEta;
  const mean = mine.reduce(function (x, y) { return x + y; }, 0) / mine.length;
  const after = Math.max(0, plan.list.length - plan.k - 1);
  lastEta = Math.round(Math.max(0, mean - (Date.now() - plan.startedAt)) + mean * after);
  return lastEta;
}
function tell(state, text, heardScript) {
  const job = { state: state, text: text };
  if (heardScript) job.heard = heardScript;
  if (state === 'progress' || state === 'running') { const eta = etaNow(); if (eta !== undefined) job.eta = eta; } else lastEta = undefined;
  spirit.requireScript('spirit/server/app/script.js').publish({ job: job });
}
function why(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && e.message) || e); }
const STATE = 'test/script.json';
function stateFile(script) { return path.join(RUN, path.dirname(script), STATE); }

function judgementOf(value) {
  const said = value && typeof value === 'object' ? value[FIELD] : null;
  return said && typeof said === 'object' && !Array.isArray(said) ? said : null;
}

async function dueScripts() {
  const testicle = await spirit.requireScript('spirit/app/testicle/script.js');
  const answer = await testicle['testicle.search']({ script: '', suite: JOB_FILE, test: TITLE, due: true, text: '' });
  return { list: ((answer && answer.items) || []).map(function (i) { return String(i.key || '').split('|')[0]; }).filter(Boolean).sort(), more: !!(answer && answer.more) };
}

function severityOf(script) {
  let said = null;
  try { said = judgementOf(fileObject(script).value); } catch (e) { return 0; }
  const top = ((said && said.gaps) || []).map(function (g) { return Number(g && g.severity) || 0; }).sort(function (a, b) { return b - a; }).slice(0, TOP);
  return top.length ? top.reduce(function (a, b) { return a + b; }, 0) / top.length : 0;
}

let jsonOn = false;
async function refreshSwitch() {
  try {
    const testicle = await spirit.requireScript('spirit/app/testicle/script.js');
    const got = await testicle.preferences({});
    jsonOn = !!(got && got.preferences && got.preferences.scriptJson === true);
  } catch (e) { jsonOn = false; }
  return jsonOn;
}

const reporting = {};

function report(script, verified, ms) {
  const row = { script: script, suite: JOB_FILE, test: TITLE, verified: verified, severity: severityOf(script) };
  if (ms > 0) row.ms = Math.ceil(ms);
  reporting[script] = Promise.resolve(spirit.requireScript('spirit/app/testicle/script.js'))
    .then(function (testicle) { return testicle['testicle.result'](row); })
    .then(function () { return {}; }, function (e) { tell('progress', script + ': testicle could not be told: ' + why(e)); return {}; });
  return reporting[script];
}

const FACTS_DIR = path.join(RUN, 'spirit', 'state', 'app', 'testicle', 'cognitive', 'job', 'gaps', 'facts');
function tempFolder() { fs.rmSync(FACTS_DIR, { recursive: true, force: true }); fs.mkdirSync(FACTS_DIR, { recursive: true }); return FACTS_DIR; }
function clearTemp() { try { fs.rmSync(FACTS_DIR, { recursive: true, force: true }); } catch (e) {  } }
function copyName(script) { return String(script).replace(/[^A-Za-z0-9._-]/g, '_') + '.json'; }
function copyWithoutJudgement(script) {
  let value = {};
  try { value = JSON.parse(fs.readFileSync(stateFile(script), 'utf8')); } catch (e) { value = {}; }
  if (!value || typeof value !== 'object' || Array.isArray(value)) value = {};
  delete value[FIELD];
  try {
    fs.mkdirSync(FACTS_DIR, { recursive: true });
    const file = path.join(FACTS_DIR, copyName(script));
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
    return path.relative(RUN, file).split(path.sep).join('/');
  } catch (e) { return ''; }
}
function dropCopy(script) { try { fs.rmSync(path.join(FACTS_DIR, copyName(script)), { force: true }); } catch (e) {  } }

async function ask(script, agent) {
  const P = spirit.requireScript('spirit/path/script.js');
  const doc = P.ownDocOf(script);
  const own = P.ownTestOf(script);
  if (!fs.existsSync(path.join(RUN, doc))) return { skipped: 'no ' + doc };
  const sizes = [sizeOf(script), sizeOf(own), sizeOf(doc)];
  tell('progress', script + ': asked with ' + (sizes[0] + sizes[1] + sizes[2]) + ' bytes (script ' + sizes[0] + ', test ' + sizes[1] + ', spec ' + sizes[2] + ')');
  const record = copyWithoutJudgement(script);
  const args = { job: JOB_FILE, json: true, values: {}, files: [{ word: 'script', file: script }, { word: 'test', file: own }, { word: 'doc', file: doc }].concat(record ? [{ word: 'facts', file: record }] : []), callback: { call: APP + '.complain', args: { script: script }, into: 'answer' } };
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

const heard = {};

let gaveUp = '';
const wakers = [];
function wake() { wakers.splice(0).forEach(function (w) { w(); }); }
function nap(ms) { return new Promise(function (r) { const t = setTimeout(r, ms); wakers.push(function () { clearTimeout(t); r(); }); }); }
function hearAgent() {
  spirit.eventStream.subscribe({ onUpdate: function (job) {
    const said = job && job.app && job.app.agentGaveUp;
    if (said && said.call === APP + '.complain') { gaveUp = String(said.why || 'the callback was refused'); wake(); }
    const own = job && job.id === APP && job.app && job.app.job;
    if (own && typeof own.heard === 'string' && own.heard) { heard[own.heard] = Date.now(); wake(); }
  } });
}

function arrived(script, since) {
  if (heard[script] >= since) return true;
  try {
    const value = fileObject(script).value;
    const said = judgementOf(value);
    const attempt = said && said.attempt;
    return !!(said && said.head && said.head.startTime >= since) || !!(attempt && typeof attempt.at === 'number' && attempt.at >= since);
  } catch (e) { return false; }
}

const BEGAN = Date.now();
const ENDED = ['cancelled', 'stopped', 'failed', 'completed'];
async function cancelled() {
  try {
    const jobs = await spirit.requireScript('spirit/job/script.js');
    const got = await spirit.callOutcome(jobs.get({ key: APP }));
    const job = got && got.body && got.body.job;
    if (!job) return false;
    if (ENDED.indexOf(String(job.status)) !== -1) return true;
    return (Array.isArray(job.log) ? job.log : []).some(function (l) { return l && l.message === 'cancelled' && Number(l.timestamp) >= BEGAN; });
  } catch (e) { return false; }
}

async function waitedFor(script, since) {
  try { fileObject(script); } catch (e) { return true; }
  const began = Date.now();
  const until = began + WAIT_MS;
  for (let n = 1; Date.now() < until;) {
    if (arrived(script, since)) return true;
    await nap(began + n * 1000 - Date.now());
    if (arrived(script, since)) return true;
    if (await cancelled()) return true;
    if (gaveUp) {
      const late = Date.now() + LATE_MS;
      while (!arrived(script, since) && Date.now() < late) await nap(late - Date.now());
      if (arrived(script, since)) return true;
      note(script, { state: 'failed', by: 'the agent app, its callback refused', why: gaveUp });
      tell('progress', script + ' failed: the answer was refused: ' + gaveUp);
      return false;
    }
    if (Date.now() < began + n * 1000) continue;
    tell('progress', script + ': waiting for the model, ' + n + ' second' + (n === 1 ? '' : 's'));
    n += 1;
  }
  note(script, { state: 'failed', by: 'the job', why: 'no answer came back in ' + Math.round(WAIT_MS / 1000) + ' seconds' });
  tell('progress', script + ' failed: no answer came back in ' + Math.round(WAIT_MS / 1000) + ' seconds');
  return false;
}

function sizeOf(file) {
  try { return fs.statSync(path.join(RUN, file)).size; } catch (e) { return 0; }
}

function weightOf(script) {
  const dir = path.posix.dirname(script);
  return sizeOf(script) + sizeOf(dir + '/test/script.js') + sizeOf(dir + '/test/script.md');
}

async function goThrough(given) {
  try { tempFolder(); } catch (e) {  }
  try { return await goThroughRun(given); } finally { clearTemp(); }
}

async function goThroughRun(given) {
  hearAgent();
  await refreshSwitch();
  const tried = {};
  const sum = { asked: 0, failed: 0, skipped: 0, reasons: [] };
  for (;;) {
    let list = [given];
    let more = false;
    if (!given) {
      try { const d = await dueScripts(); list = d.list.filter(function (s) { return !tried[s]; }); more = d.more; } catch (e) { tell('failed', 'the testicle search failed: ' + why(e)); return; }
    }
    list.forEach(function (s) { tried[s] = true; });
    if (!(await judge(list, sum))) return;
    if (given || !more || !list.length) break;
  }
  tell(sum.failed ? 'failed' : 'done', 'asked ' + (sum.asked - sum.failed - sum.skipped) + ' of ' + sum.asked + (sum.skipped ? ', ' + sum.skipped + ' skipped' : '') + (sum.failed ? ', ' + sum.failed + ' failed' : '') + (sum.reasons.length ? ': ' + sum.reasons.join('; ') : ''));
}

async function judge(list, sum) {
  const agent = await spirit.requireScript('spirit/app/agent/script.js');
  if (agent instanceof Error) { list.forEach(function (one) { note(one, { state: 'failed', by: 'the job', why: 'the agent app is not there: ' + why(agent) }); }); tell('failed', 'the agent app is not there: ' + why(agent)); return false; }
  const reasons = sum.reasons;
  sum.asked += list.length;
  let began = 0;
  const weights = list.map(weightOf);
  plan = { list: list, k: 0, startedAt: Date.now(), took: [] };
  tell('running', 'judging ' + list.length + ' script' + (list.length === 1 ? '' : 's'));
  const total = weights.reduce(function (a, b) { return a + b; }, 0);
  let done = 0;
  for (let k = 0; k < list.length; k += 1) {
    if (await cancelled()) { tell('done', 'cancelled before ' + list[k]); break; }
    await refreshSwitch();
    plan.k = k;
    plan.startedAt = Date.now();
    let estimate = '';
    if (k > 0) done += weights[k - 1];
    if (list.length > 1) estimate = k === 0 || done === 0 ? ', estimating' : ', about ' + spirit.formatTime((Date.now() - began) / done * (total - done)) + ' left';
    tell('progress', list[k] + ' (' + (k + 1) + ' of ' + list.length + ')' + estimate);
    gaveUp = '';
    const askedAt = Date.now();
    const refused = await ask(list[k], agent);
    if (k === 0) began = Date.now();
    if (refused && refused.skipped) { sum.skipped += 1; tell('progress', list[k] + ' skipped: ' + refused.skipped); if (reasons.indexOf(refused.skipped) === -1) reasons.push(refused.skipped); }
    else if (refused) { sum.failed += 1; note(list[k], { state: 'failed', by: 'the agent app, refusing the run', why: refused }); tell('progress', list[k] + ' failed: ' + refused); if (reasons.indexOf(refused) === -1) reasons.push(refused); }
    else if (await waitedFor(list[k], askedAt)) plan.took.push(Date.now() - askedAt);
    else { sum.failed += 1; const lost = gaveUp || 'no answer in time'; if (reasons.indexOf(lost) === -1) reasons.push(lost); }
    dropCopy(list[k]);
    await reporting[list[k]];
  }
  plan = null;
  return true;
}

function fileObject(script) {
  const file = stateFile(script);
  let text = null;
  try { text = fs.readFileSync(file, 'utf8'); } catch (e) { if (e && e.code === 'ENOENT') return { file: file, value: {} }; throw e; }
  const value = JSON.parse(text);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('script.json is no object');
  return { file: file, value: value };
}

function modelOf(head) {
  const h = head && typeof head === 'object' ? head : {};
  const out = {};
  if (h.model) out.model = String(h.model);
  if (h.provider) out.provider = String(h.provider);
  if (typeof h.tokensIn === 'number') out.tokensIn = h.tokensIn;
  if (typeof h.tokensOut === 'number') out.tokensOut = h.tokensOut;
  if (typeof h.executionTime === 'number') out.executionTime = h.executionTime;
  return out;
}

function keep(here) {
  spirit.requireScript('spirit/type/object/scriptJson/script.js').isValid(here.value);
  if (jsonOn) {
    fs.mkdirSync(path.dirname(here.file), { recursive: true });
    fs.writeFileSync(here.file, JSON.stringify(here.value, null, 2) + '\n');
  }
}

function note(script, entry) {
  try {
    const here = fileObject(script);
    const said = judgementOf(here.value) || {};
    if (entry) { said.attempt = { script: script, at: Date.now(), state: String(entry.state), by: String(entry.by) }; if (entry.why !== undefined) said.attempt.why = String(entry.why); } else delete said.attempt;
    if (Object.keys(said).length) here.value[FIELD] = said; else delete here.value[FIELD];
    keep(here);
  } catch (e) { tell('progress', script + ': the attempt could not be noted: ' + why(e)); }
}

function inRange(n) { return typeof n === 'number' && isFinite(n) && n >= 0 && n <= 1; }

function gapsOf(text) {
  const body = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  let value = null;
  try { value = JSON.parse(body); } catch (e) { throw new Error('the answer is no JSON'); }
  if (!value || typeof value !== 'object' || !Array.isArray(value.gaps)) throw new Error('the answer has no gaps list');
  const kept = {};
  const order = [];
  value.gaps.forEach(function (g) {
    const sentence = g && typeof g.sentence === 'string' ? g.sentence.trim() : '';
    if (!sentence) throw new Error('a gap has no sentence');
    if (!inRange(g.severity)) throw new Error('a gap has no severity from 0 to 1');
    if (!inRange(g.confidence)) throw new Error('a gap has no confidence from 0 to 1');
    const entry = { sentence: sentence, severity: g.severity, confidence: g.confidence, quote: typeof g.quote === 'string' ? g.quote.trim() : '' };
    if (!(sentence in kept)) { kept[sentence] = entry; order.push(sentence); } else if (entry.severity > kept[sentence].severity) kept[sentence] = entry;
  });
  return order.map(function (sentence, at) { return { gap: kept[sentence], at: at }; }).sort(function (x, y) { return y.gap.confidence - x.gap.confidence || x.at - y.at; }).map(function (x) { return x.gap; });
}

async function complain(args) {
  await refreshSwitch();
  try { return complained(args); } finally { heard[String(args && args.script)] = Date.now(); tell('progress', String(args && args.script) + ': its answer came back', String(args && args.script)); }
}

function complained(args) {
  const answer = args.answer;
  if (!answer || !answer.head || answer.head.mode === 'not answered') {
    const reason = String((answer && answer.head && answer.head.why) || 'not answered');
    note(args.script, Object.assign({ state: 'failed', by: 'the agent app', why: reason }, modelOf(answer && answer.head)));
    tell('progress', args.script + ' failed: ' + reason);
    return {};
  }
  try {
    const gaps = gapsOf(answer.reply);
    const here = fileObject(args.script);
    here.value[FIELD] = { job: APP, head: answer.head, gaps: gaps };
    keep(here);
    const head = answer.head || {};
    tell('progress', args.script + ' answered by ' + String(head.model || 'a model') + (head.tokensIn !== undefined ? ', ' + head.tokensIn + ' tokens in, ' + head.tokensOut + ' out' : ''));
    tell('progress', args.script + (gaps.length ? ': ' + gaps.length + ' gap' + (gaps.length === 1 ? '' : 's') + ' filed' : ': nothing wrong'));
    return report(args.script, !gaps.length, Number(answer.head.executionTime) || Math.max(1, Date.now() - (Number(answer.head.startTime) || Date.now())));
  } catch (e) {
    note(args.script, Object.assign({ state: 'failed', by: 'the job, reading the answer of the model', why: why(e), reply: String(answer.reply === undefined ? '' : answer.reply).slice(0, 4000) }, modelOf(answer.head)));
    tell('progress', args.script + ' failed: ' + why(e));
  }
  return {};
}

appServer.serve(module.exports = {
  run: { handler: function (args) { setImmediate(function () { goThrough(String(args.script || '')).then(null, function (e) { if (args.script) note(String(args.script), { state: 'failed', by: 'the job', why: why(e) }); tell('failed', why(e)); }).then(function () { tell('end', ''); appServer.leave(0); }); }); return {}; } },
  complain: { handler: complain },
});
