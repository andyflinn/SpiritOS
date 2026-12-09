'use strict';
require('../../../script.js');
const spiritTime = spirit.requireScript('spirit/time/script.js'); // the one writer of an ISO time (goal/G49.59, dates everywhere: toISOString stands only in the doc writers)

// spirit/run/spirit/app/agent/run/script.js
// ONE RUN OF A JOB (goal/G49.49, box v7; Andy: "PUT with callback-PUT", "the use of a cognitive engine without the engine
// knowing anything about it's client"). The verb job.run (../job/script.js; its own verb since goal/G49.50):
//   run {id, values, callback}   values: the &variables of the job's text, name to text; callback: {call, args, into},
//                                the verb to call, its arguments and the argument that takes the answer. Answers {run}
//                                at once.
// The job's text is its whole instruction: the values go into it, once, and that is sent as the one message to the job's
// model the run picks (goal/G49.51: the models rated above 0, the highest first), with no history, under the job's token limit where it has one; an answer stopped there says so (box v10, point 11).
// When the model is done, or cannot be asked, the callback is made, its into argument the wrapped reply {head, reply}: the head holds the job, model and
// provider, the mode, why when not answered, the start and the time it took, and the tokens counted; reply is the answer. NOTHING HERE KNOWS WHO ASKED OR WHAT THE CALLBACK IS.
//
// NOTHING SPECIAL ABOUT WHO MAY CALL run (Andy, in the item's chat, over box v7's point 5: "why don't you JUST USE THE
// STANDARD CALL/GRANT RULES", "OWNER CHECK, THAT JUST PLAIN STUPID, YOU'RE KILLING ANY CHANCE THAT THIS CAN WORK VIA
// REMOTE"): no check of its own here. The callback is made through this node.
// NOTHING FITS THE ANSWER TO THE CALLBACK (Andy, over point 7's cut: "to-big-an answer, don't worry about that either, it's
// not part of the fundamentals"): one the callback refuses is given up.
// A VARIABLE GIVEN NO VALUE REFUSES THE RUN (point 4). A CALLBACK THAT SURELY DID NOT ARRIVE, nothing answering at all, is
// tried again for a minute; one refused, or not answered in time and so perhaps landed, is not repeated, a refused one
// followed once by a callback saying so (point 12); one given up is
// published as news of this server's job and kept nowhere else (point 3). A run is not kept across a restart.
const answers = spirit.requireScript('spirit/app/agent/answer/script.js');
const OFFER = spirit.requireScript('spirit/provider/offer/script.js');
const PROVIDER = spirit.requireScript('spirit/provider/script.js');
const CHAT = spirit.requireScript('spirit/api/openaiChat/script.js');

const FS = require('fs');
const PATH = require('path');
const LIMITS = spirit.requireScript('spirit/limits/script.js');
// The run root, the folder every file named in a run's files starts at (four up from this folder).
const RUN_ROOT = PATH.join(__dirname, '..', '..', '..', '..');
// &word is a value, @word is a file (goal/G49.58, step 3).
const VARIABLE = /([&@])([A-Za-z_][A-Za-z0-9_]*)/g;
const LIST_WAIT_MS = 5000;
const RETRY_MS = 2000;
const RETRY_FOR_MS = 60000;
const NEWLINE = String.fromCharCode(10);

function refuse(code, why) { const e = new Error(why); e.refusal = code; e.extra = { why: why }; return e; }

// The text with its values and files in, in one pass: a file's text or a value goes in as it is, and is not searched again. An @word no file
// is named for stays as written; a &word with no value refuses the run.
// A .js FILE GOES TO THE MODEL WITHOUT ITS COMMENTS, ITS CODE WHOLE (goal/G49.58; Andy, 2026-12-09: "We have the agent run-job service ALWAYS strip
// the comments out of a *.js file, NOT DELETING THEM YET, and see what happens." "the only place that holds truth in a script is the code."). A scanner, not a
// pattern: a // or a /* inside a string, a template or a regular expression is code, and a / after a value is a division, not a regular expression.
function stripComments(source) {
  const BS = String.fromCharCode(92);
  const src = String(source);
  const n = src.length;
  let out = '';
  let i = 0;
  let last = '';
  // A regular expression may start where a value cannot end: after an operator, a bracket, a comma, a keyword, or at the start.
  const KEYWORD = /(?:^|[^\w$])(?:return|typeof|case|in|of|delete|void|throw|new|else|do|yield|await)$/;
  const regexAllowed = function () { return last === '' || /[(,=:[!&|?{};+\-*%<>~^]$/.test(last) || KEYWORD.test(last); };
  while (i < n) {
    const c = src[i];
    const d = src[i + 1];
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') i += 1; continue; }
    if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; out += ' '; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < n && src[j] !== c && src[j] !== '\n') { if (src[j] === BS) j += 1; j += 1; }
      out += src.slice(i, j + 1); last = c; i = j + 1; continue;
    }
    if (c === '`') {
      let j = i + 1;
      let depth = 0;
      while (j < n) {
        if (src[j] === BS) { j += 2; continue; }
        if (src[j] === '`' && depth === 0) break;
        if (src[j] === '$' && src[j + 1] === '{') { depth += 1; j += 2; continue; }
        if (src[j] === '}' && depth > 0) depth -= 1;
        j += 1;
      }
      out += src.slice(i, j + 1); last = '`'; i = j + 1; continue;
    }
    if (c === '/' && regexAllowed()) {
      let j = i + 1;
      let inClass = false;
      while (j < n && src[j] !== '\n') {
        if (src[j] === BS) { j += 2; continue; }
        if (src[j] === '[') inClass = true; else if (src[j] === ']') inClass = false; else if (src[j] === '/' && !inClass) break;
        j += 1;
      }
      out += src.slice(i, j + 1); last = '/'; i = j + 1; continue;
    }
    out += c;
    if (!/\s/.test(c)) last = out.slice(-12).replace(/\s+$/, '');
    i += 1;
  }
  // The lines a comment left empty are dropped, and the space at the end of a line.
  return out.split('\n').map(function (l) { return l.replace(/[ \t]+$/, ''); }).filter(function (l, k, all) { return l !== '' || (k > 0 && all[k - 1] !== ''); }).join('\n');
}

function filled(text, values, files) {
  const lacking = [];
  const out = String(text).replace(VARIABLE, function (whole, mark, name) {
    if (mark === '@') {
      const named = (files || []).filter(function (f) { return f.word === name; })[0];
      if (!named) return whole;
      try { const text = FS.readFileSync(PATH.join(RUN_ROOT, named.file), 'utf8'); return /\.js$/.test(named.file) ? stripComments(text) : text; } catch (e) { throw refuse('bad-request', 'job: run: the file ' + named.file + ' for @' + name + ' cannot be read'); }
    }
    if (Object.prototype.hasOwnProperty.call(values, name)) return values[name];
    if (lacking.indexOf(whole) === -1) lacking.push(whole);
    return whole;
  });
  if (lacking.length) throw refuse('bad-request', 'job: run: no value is given for ' + lacking.join(', '));
  return out;
}

// THE JOB IS A FILE (goal/G49.58, step 4; Andy, 2026-12-08 10:08: "every <branch> may have a sub-folder set <branch>/cognitive/job/ that contains
// <name>.json files for job, primarily the prompt", "the run verb accepts filenames for that format */cognitive/job/<name>.json as a standard
// argument"): the file named, from the run folder, as a spirit.type.object.cognitiveJob; one not in a cognitive/job folder, not there, or not that type is refused.
const JOB_FILE = /^(?:[^/]+\/)*cognitive\/job\/([^/]+)\.json$/;
function jobFile(name) {
  const rel = String(name).split(PATH.sep).join('/');
  const m = JOB_FILE.exec(rel);
  if (!m || rel.split('/').indexOf('..') !== -1) throw refuse('bad-request', 'job: run: ' + rel + ' is not a job file, <branch>/cognitive/job/<name>.json');
  let value = null;
  try { value = JSON.parse(FS.readFileSync(PATH.join(RUN_ROOT, rel), 'utf8')); } catch (e) { throw refuse('bad-request', 'job: run: the job file ' + rel + ' cannot be read as JSON'); }
  const fault = spirit.checkArgs('job', { job: 'spirit/type/object/cognitiveJob/script.js' }, { job: value });
  if (fault) throw refuse('bad-request', 'job: run: ' + rel + ' is no job: ' + (fault.message || 'refused'));
  return { label: m[1], job: value.prompt, temperature: value.temperature === undefined ? -1 : value.temperature, maxTokens: value.maxTokens || 0 };
}

// The text cut at a whole character to fit the bytes a payload may hold, never inside a character.
function cutToFit(text, max) {
  let bytes = 0;
  let out = '';
  for (const c of Array.from(String(text))) {
    const n = Buffer.byteLength(c);
    if (bytes + n > max) break;
    bytes += n;
    out += c;
  }
  return out;
}

// A text as a line may hold it: its line breaks and tabs kept, no other invisible or control character, the two joiners
// inside an emoji kept (the rule of spirit/type/string/paragraph/script.js).
function visible(text) {
  const BAD = [[0x0, 0x8], [0xB, 0x1F], [0x7F, 0x9F], [0xAD, 0xAD], [0x200B, 0x200B], [0x200E, 0x200F], [0x2028, 0x202E], [0x2060, 0x2064], [0x2066, 0x206F], [0xFEFF, 0xFEFF]];
  return Array.from(spirit.normalizeParagraph(String(text))).filter(function (c) {
    const n = c.codePointAt(0);
    return !BAD.some(function (r) { return n >= r[0] && n <= r[1]; });
  }).join('');
}

// WHAT run TAKES IS SAID BY job.run.json AND ITS TYPES ALONE (goal/G49.52: values a textMap, callback.call a verbName, callback.args a textMap); no check of it is made here.

// The branch and verb a whole name means: the longest leading part that is a branch holding the rest as a verb.
async function verbNamed(name) {
  const parts = name.split('.');
  for (let k = parts.length - 1; k > 1; k -= 1) {
    const verb = parts.slice(k).join('.');
    let branch = null;
    // The branch's own script, as the spirit object names it (appParts of its slashed name), never a path joined here.
    const file = spirit.appParts(spirit.slashedPath(parts.slice(0, k).join('.'))).script;
    try { branch = await spirit.requireScript(file); } catch (e) { branch = null; }
    if (branch && branch.verbs && Object.prototype.hasOwnProperty.call(branch.verbs, verb) && typeof branch[verb] === 'function') return { branch: branch, verb: verb };
  }
  return null;
}
// Refused, so surely not landed: an answer with a status, or the call's own check before it left. Not one that was not
// answered in time.
function refused(e) {
  if (!e) return false;
  if (e.status) return !(e.body && (e.body.code === 'app-did-not-answer' || e.body.code === 'app-answer-too-large'));
  return ['bad-request', 'no-such-argument', 'no-such-verb'].indexOf(e.code) !== -1;
}
// Nothing answered at all: no node, a connection refused, or no app behind the node.
function surelyNotArrived(e) {
  if (!e) return false;
  if (e.code === 'no-node' || (e.cause && e.cause.code === 'ECONNREFUSED')) return true;
  return !!(e.body && e.body.code === 'app-not-running');
}

function runs(ctx) {
  let made = 0;
  // The given-up callback, as news of this server's job.
  function gaveUp(callback, why) { ctx.publish({ agentGaveUp: { call: callback.call, why: why } }); }
  // The callback made with the text; one refused is followed, once, by the head and why (box v11, point 12; Andy: "can a
  // failure please post the failure in the chat?").
  function callBack(callback, head, text) {
    function made(sent) {
      const args = Object.assign({}, callback.args);
      args[callback.into] = { head: sent.head, reply: visible(sent.reply) };
      return verbNamed(callback.call).then(function (found) {
        if (!found) throw new Error('there is no verb ' + callback.call);
        return found.branch[found.verb](args);
      });
    }
    function whyOf(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && e.message) || e); }
    const until = Date.now() + RETRY_FOR_MS;
    function once() {
      return made({ head: head, reply: text }).then(function () {}, function (e) {
        if (surelyNotArrived(e) && Date.now() < until) return new Promise(function (r) { setTimeout(r, RETRY_MS); }).then(once);
        gaveUp(callback, whyOf(e));
        if (refused(e) && !surelyNotArrived(e)) return made({ head: Object.assign({}, head, { mode: 'not answered', why: 'Not delivered: ' + whyOf(e) }), reply: '' }).then(function () {}, function (again) { gaveUp(callback, whyOf(again)); });
      });
    }
    return once();
  }

  // ONE MODEL ASKED (goal/G49.51): { answered: {model, provider, text, mode, tokensIn?, tokensOut?} } when it answered,
  // { busy: {model, provider} } when its provider takes one request at a time and is at one, else { failed: {model, provider, why} }.
  async function askedOf(model, job, prompt) {
    const out = { model: model.label, provider: '' };
    try {
      const pairing = await answers.onNode(OFFER, function (offer) { return offer.get({ id: model.offer }); });
      if (pairing.status !== 200) throw new Error(pairing.body && pairing.body.code === 'no-such-offer' ? 'the pairing ' + model.label + ' came from is gone from Providers' : answers.whyOf(pairing));
      const provider = await answers.onNode(PROVIDER, function (p) { return p.get({ id: pairing.body.provider }); });
      if (provider.status === 200) out.provider = String(provider.body.label || '');
      const list = await answers.within(LIST_WAIT_MS, answers.onNode(CHAT, function (chat) { return chat.models({ offer: model.offer }); }));
      const found = list.status === 200 ? answers.loadedIn(list.body, model.label) : null;
      if (found && found.wait) throw new Error(model.label + ' is not loaded; ' + found.wait);
      const body = { model: model.label, messages: [{ role: 'user', content: prompt }] };
      if (job.maxTokens > 0) body.max_tokens = job.maxTokens;
      // goal/G49.51, point 11: a temperature set is sent, -1 (none) is left out and the model's own holds.
      if (job.temperature >= 0) body.temperature = job.temperature;
      const done = await answers.onNode(CHAT, function (chat) { return chat.complete({ offer: model.offer, body: body }); });
      if (done.status === 409 && done.body && done.body.code === 'provider-busy') return { busy: out };
      if (done.status !== 200) throw new Error(answers.whyOf(done));
      const text = answers.wordsOf(done.body);
      const cut = answers.atTokenLimit(done.body) || done.body.finished !== true;
      return { answered: Object.assign(out, answers.usageOf(done.body), { text: text, mode: cut ? 'cut short' : 'answered' }) };
    } catch (e) {
      return { failed: Object.assign(out, { why: String((e && e.message) || e) }) };
    }
  }

  // THE MODEL IS THE RUN'S TO PICK (goal/G49.51, box v15, points 3 to 7): the models rated above 0, the highest first, those
  // of one number by label; the first to answer is the one. A busy one ends the run, "busy". The reply: { head, reply }, the head
  // the job, the model and its provider, the mode, why when it was not answered, when the run began and how long it took, and the tokens
  // where the provider counted them (point 10).
  async function asked(job, prompt, spare) {
    const got = await askedOnce(job, prompt);
    // THE ROOM THE ANSWER HAS (goal/G49.58, step 3; Andy 10:57, Q2 a): PAYLOAD_MAX less the head and the callback's other arguments, so the whole message fits.
    const room = LIMITS.PAYLOAD_MAX - Buffer.byteLength(JSON.stringify(got.head)) - spare;
    if (got.head.mode === 'not answered' || Buffer.byteLength(got.reply) <= room) return got;
    // TOO LONG (Andy 09:55; Q1 b, 10:56): the answer goes to the first model of the rated list for a cap, whether it was the one that answered or not; if that
    // one cannot answer, or its answer is still too long, the ORIGINAL is cut at a whole character.
    if (got.first) {
      const capped = await askedOf(got.first, {}, 'Shorten the text below to under ' + Math.floor(room / 2) + ' characters, keeping what matters most. Answer with the shortened text alone.' + NEWLINE + NEWLINE + got.reply);
      if (capped.answered && capped.answered.text && Buffer.byteLength(capped.answered.text) <= room) return { head: got.head, reply: capped.answered.text };
    }
    return { head: got.head, reply: cutToFit(got.reply, room) };
  }

  async function askedOnce(job, prompt) {
    const start = Date.now();
    const head = { job: job.label, model: '', provider: '', mode: 'not answered', startTime: spiritTime.iso(start), executionTime: 0 };
    let rated = [];
    try { rated = ctx.db.prepare('SELECT id, label, offer FROM "model" WHERE useProbability > 0 ORDER BY useProbability DESC, label ASC, id ASC').all(); } catch (e) { head.why = 'the models could not be read: ' + String((e && e.message) || e); }
    const tried = [];
    let reply = '';
    if (!rated.length && head.why === undefined) head.why = 'no model is rated above 0';
    for (let k = 0; k < rated.length; k += 1) {
      const got = await askedOf(rated[k], job, prompt);
      if (got.answered) {
        head.model = got.answered.model;
        head.provider = got.answered.provider;
        head.mode = got.answered.mode;
        if (got.answered.tokensIn !== undefined) { head.tokensIn = got.answered.tokensIn; head.tokensOut = got.answered.tokensOut; }
        reply = got.answered.text;
        break;
      }
      if (got.busy) { head.model = got.busy.model; head.provider = got.busy.provider; head.why = 'busy'; break; }
      tried.push(got.failed.model + ': ' + got.failed.why);
    }
    if (head.mode === 'not answered' && head.why === undefined) head.why = 'no rated model answered; ' + tried.join('; ');
    head.executionTime = Date.now() - start;
    return { head: head, reply: reply, first: rated[0] || null };
  }

  // ONE AGENT RUN AT A TIME FOR A CALLBACK VERB, AND A TIME BUDGET (goal/G49.58, step 5; Andy 12:55 "the agent app should instantly refuse any run
  // request for a callback address that's already active", 12:56 "the args don't matter, the address is the callback verb", 13:01 the time budget
  // part of the call, 10 minutes): the callback verb stays taken until its callback is made; when the budget runs out the callback is made as
  // not answered, too slow, with an empty reply, and the verb is free again; an answer that comes later is dropped.
  const active = {};
  const BUDGET_SECONDS = 600;
  // The op run on a job's row.
  function run(a, job) {
    const prompt = filled(job.job, a.values || {}, a.files);
    if (!prompt.trim()) throw refuse('bad-request', 'job: run: this job has no text');
    const verb = String(a.callback.call);
    if (active[verb]) throw refuse('already-running', 'job: run: ' + verb + ' is already active: one agent run at a time for a callback verb');
    active[verb] = true;
    made += 1;
    const id = String(made);
    const start = Date.now();
    let over = false;
    const free = function () { delete active[verb]; };
    const budget = (a.timeBudget > 0 ? a.timeBudget : BUDGET_SECONDS) * 1000;
    const timer = setTimeout(function () {
      over = true;
      const head = { job: job.label, model: '', provider: '', mode: 'not answered', why: 'too slow', startTime: spiritTime.iso(start), executionTime: Date.now() - start };
      callBack(a.callback, head, '').then(free, free);
    }, budget);
    let pending = null;
    try { pending = asked(job, prompt, Buffer.byteLength(JSON.stringify(a.callback.args || {})) + 64); } catch (e) { clearTimeout(timer); free(); throw e; }
    pending.then(function (got) {
      if (over) return null;
      clearTimeout(timer);
      return callBack(a.callback, got.head, got.reply).then(free, free);
    }).catch(function (e) { if (!over) { clearTimeout(timer); free(); } gaveUp(a.callback, String((e && e.message) || e)); });
    return { run: id };
  }

  return { run: run, jobFile: jobFile };
}

module.exports = { runs: runs };
