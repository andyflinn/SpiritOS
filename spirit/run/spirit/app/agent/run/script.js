'use strict';
const spiritTime = spirit.requireScript('spirit/time/script.js');

const answers = spirit.requireScript('spirit/app/agent/answer/script.js');
const OFFER = spirit.requireScript('spirit/provider/offer/script.js');
const PROVIDER = spirit.requireScript('spirit/provider/script.js');
const CHAT = spirit.requireScript('spirit/api/openaichat/script.js');

const FS = require('fs');
const PATH = require('path');
const LIMITS = spirit.requireScript('spirit/limits/script.js');
const { createProbabilityBucket } = spirit.requireScript('spirit/listLimiter/script.js');
const RUN_ROOT = spirit.runRoot;
const VARIABLE = /([&@])([A-Za-z_][A-Za-z0-9_]*)/g;
const LIST_WAIT_MS = 5000;
const RETRY_MS = 2000;
const RETRY_FOR_MS = 60000;
const NEWLINE = String.fromCharCode(10);

function refuse(code, why) { const e = new Error(why); e.refusal = code; e.extra = { why: why }; return e; }

function stripComments(source) {
  const BS = String.fromCharCode(92);
  const src = String(source);
  const n = src.length;
  let out = '';
  let i = 0;
  let last = '';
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

const PLAIN = 'spirit/type/object/plainText/script.js';
const CALLBACK = 'spirit/type/object/callback/script.js';
const TYPE_PATH = /^spirit\/(?:[A-Za-z0-9]+\/)*type\/(?:[A-Za-z0-9]+\/)*script\.js$/;
function replyTypeOf(at) {
  const rel = String(at === undefined ? '' : at);
  const base = spirit.requireScript(CALLBACK).members;
  let T = null;
  if (TYPE_PATH.test(rel)) { try { T = spirit.requireScript(rel); } catch (e) { T = null; } }
  const m = T && T.members && typeof T.members === 'object' ? T.members : null;
  const answer = m && typeof m.answer === 'string' ? m.answer.replace(/\?$/, '') : '';
  const derived = !!m && JSON.stringify(Object.keys(m).sort()) === JSON.stringify(Object.keys(base).sort()) && m.head === base.head && TYPE_PATH.test(answer);
  if (!derived) throw refuse('bad-request', 'job: run: replyType ' + rel + ' is no callback type: the agent\'s callback with its answer named');
  return { callback: rel, answer: answer };
}
function callbackFault(type, value) {
  try {
    spirit.requireScript(CALLBACK).isValid(value);
    spirit.requireScript(type).isValid(value);
    spirit.requireScript(spirit.requireScript(CALLBACK).members.head).isValid(value.head);
    return null;
  } catch (e) { return e; }
}

function readsAsJson(text) {
  const body = String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { const v = JSON.parse(body); return !!v && typeof v === 'object'; } catch (e) { return false; }
}

function answerOf(text, replyType) {
  const body = String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try {
    const v = JSON.parse(body);
    if (replyType) spirit.requireScript(replyType).isValid(v);
    return { answer: v };
  } catch (e) { return { why: String((e && e.message) || e) }; }
}

function escapedBytes(v) { return Buffer.byteLength(JSON.stringify(JSON.stringify(v))) - 2; }

function trimmedJson(text, room) {
  let value = null;
  const body = String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { value = JSON.parse(body); } catch (e) { return null; }
  if (!value || typeof value !== 'object') return null;
  for (let guard = 0; guard < 16 && escapedBytes(value) > room; guard += 1) {
    const total = escapedBytes(value);
    const lists = Array.isArray(value) ? [null] : Object.keys(value).filter(function (k) { return Array.isArray(value[k]); });
    let biggest = null;
    let big = -1;
    lists.forEach(function (k) { const n = escapedBytes(k === null ? value : value[k]); if (n > big) { big = n; biggest = k; } });
    if (!lists.length || big <= 2) return null;
    const list = biggest === null ? value : value[biggest];
    const bucket = createProbabilityBucket(Infinity);
    list.forEach(function (item, at) { bucket.seatFor(1 - at / (list.length + 1), item); });
    const budget = Math.max(2, Math.floor(Math.max(2, room - (total - big)) * Buffer.byteLength(JSON.stringify(list)) / big));
    const kept = bucket.serialize(null, budget).items;
    if (biggest === null) value = kept; else value[biggest] = kept;
  }
  return escapedBytes(value) <= room ? JSON.stringify(value) : null;
}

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

function visible(text) {
  const BAD = [[0x0, 0x8], [0xB, 0x1F], [0x7F, 0x9F], [0xAD, 0xAD], [0x200B, 0x200B], [0x200E, 0x200F], [0x2028, 0x202E], [0x2060, 0x2064], [0x2066, 0x206F], [0xFEFF, 0xFEFF]];
  return Array.from(spirit.normalizeParagraph(String(text))).filter(function (c) {
    const n = c.codePointAt(0);
    return !BAD.some(function (r) { return n >= r[0] && n <= r[1]; });
  }).join('');
}


async function verbNamed(name) {
  const parts = name.split('.');
  for (let k = parts.length - 1; k > 1; k -= 1) {
    const verb = parts.slice(k).join('.');
    let branch = null;
    const file = spirit.appParts(spirit.slashedPath(parts.slice(0, k).join('.'))).script;
    try { branch = await spirit.requireScript(file); } catch (e) { branch = null; }
    if (branch && branch.verbs && Object.prototype.hasOwnProperty.call(branch.verbs, verb) && typeof branch[verb] === 'function') return { branch: branch, verb: verb };
  }
  return null;
}
function refused(e) {
  if (!e) return false;
  if (e.status) return !(e.body && (e.body.code === 'app-did-not-answer' || e.body.code === 'app-answer-too-large'));
  return ['bad-request', 'no-such-argument', 'no-such-verb'].indexOf(e.code) !== -1;
}
function surelyNotArrived(e) {
  if (!e) return false;
  if (e.code === 'no-node' || (e.cause && e.cause.code === 'ECONNREFUSED')) return true;
  return !!(e.body && (e.body.code === 'app-not-running' || e.body.code === 'app-not-served'));
}

const backWaiters = [];
let hearingApps = false;
function hearApps() {
  if (hearingApps) return;
  hearingApps = true;
  try { spirit.eventStream.subscribe({ onUpdate: function (job) { if (job && job.kind === 'server' && job.status === 'running') backWaiters.splice(0).forEach(function (w) { w(); }); } }); } catch (e) {  }
}
function appBack(ms) {
  hearApps();
  return new Promise(function (resolve) {
    const done = function () { clearTimeout(timer); const at = backWaiters.indexOf(done); if (at !== -1) backWaiters.splice(at, 1); resolve(); };
    const timer = setTimeout(done, ms);
    backWaiters.push(done);
  });
}

function runs(ctx) {
  let made = 0;
  function gaveUp(callback, why) { ctx.publish({ agentGaveUp: { call: callback.call, why: why } }); }
  function callBack(callback, head, text, answer) {
    function made(sent) {
      const args = Object.assign({}, callback.args);
      args[callback.into] = sent.answer && sent.head.mode !== 'not answered' ? { head: sent.head, answer: sent.answer } : { head: sent.head };
      return verbNamed(callback.call).then(function (found) {
        if (!found) throw new Error('there is no verb ' + callback.call);
        return found.branch[found.verb](args);
      });
    }
    function whyOf(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && e.message) || e); }
    const until = Date.now() + RETRY_FOR_MS;
    function once() {
      return made({ head: head, reply: text, answer: answer }).then(function () {}, function (e) {
        if (surelyNotArrived(e) && Date.now() < until) return appBack(RETRY_MS).then(once);
        gaveUp(callback, whyOf(e));
        if (refused(e) && !surelyNotArrived(e)) return made({ head: Object.assign({}, head, { mode: 'not answered', why: 'Not delivered: ' + whyOf(e) }), reply: '' }).then(function () {}, function (again) { gaveUp(callback, whyOf(again)); });
      });
    }
    return once();
  }

  async function askedOf(model, job, prompt, json) {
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
      if (job.temperature >= 0) body.temperature = job.temperature;
      if (json === true) body.response_format = { type: 'json_object' };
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

  async function asked(job, prompt, spare, json) {
    const got = plainOf(await askedOnce(job, prompt, json));
    const room = LIMITS.PAYLOAD_MAX - Buffer.byteLength(JSON.stringify(got.head)) - spare;
    if (got.typed || got.head.mode === 'not answered' || Buffer.byteLength(got.reply) <= room) return got;
    const trimmed = trimmedJson(got.reply, room);
    if (trimmed !== null) return plainOf({ head: got.head, reply: trimmed });
    if (got.first) {
      const capped = await askedOf(got.first, {}, 'Shorten the text below to under ' + Math.floor(room / 2) + ' characters, keeping what matters most. Answer with the shortened text alone.' + NEWLINE + NEWLINE + got.reply);
      if (capped.answered && capped.answered.text && Buffer.byteLength(capped.answered.text) <= room) return plainOf({ head: got.head, reply: capped.answered.text });
    }
    return plainOf({ head: got.head, reply: cutToFit(got.reply, room) });
  }
  function plainOf(got) {
    if (got.answer || got.head.mode === 'not answered') return got;
    return Object.assign({}, got, { answer: { text: visible(got.reply) } });
  }

  async function askedOnce(job, prompt, json) {
    const start = Date.now();
    const head = { job: job.label, model: '', provider: '', mode: 'not answered', startTime: start, executionTime: 0 };
    let rated = [];
    try { rated = ctx.db.prepare('SELECT id, label, offer FROM "model" WHERE useProbability > 0 ORDER BY useProbability DESC, label ASC, id ASC').all(); } catch (e) { head.why = 'the models could not be read: ' + String((e && e.message) || e); }
    const tried = [];
    let reply = '';
    let answer;
    if (!rated.length && head.why === undefined) head.why = 'no model is rated above 0';
    for (let k = 0; k < rated.length; k += 1) {
      const got = await askedOf(rated[k], job, prompt, json);
      if (got.answered && json === true && !readsAsJson(got.answered.text)) {
        tried.push(got.answered.model + ': its reply is no JSON object or array');
        continue;
      }
      let typed = null;
      if (got.answered && json === true) {
        typed = answerOf(got.answered.text, job.replyType);
        if (typed.why !== undefined) {
          tried.push(got.answered.model + ': its answer is not a ' + job.replyType + ': ' + typed.why);
          continue;
        }
      }
      if (got.answered) {
        const value = typed ? typed.answer : { text: visible(got.answered.text) };
        const sent = Object.assign({}, head, { model: got.answered.model, provider: got.answered.provider, mode: got.answered.mode, executionTime: Date.now() - start });
        if (got.answered.tokensIn !== undefined) { sent.tokensIn = got.answered.tokensIn; sent.tokensOut = got.answered.tokensOut; }
        const fault = callbackFault(job.callbackType, { head: sent, answer: value });
        if (fault) {
          tried.push(got.answered.model + ': its callback is not a ' + job.callbackType + ': ' + String(fault.message || fault));
          continue;
        }
        head.model = got.answered.model;
        head.provider = got.answered.provider;
        head.mode = got.answered.mode;
        if (got.answered.tokensIn !== undefined) { head.tokensIn = got.answered.tokensIn; head.tokensOut = got.answered.tokensOut; }
        reply = got.answered.text;
        answer = typed ? value : undefined;
        break;
      }
      if (got.busy) { head.model = got.busy.model; head.provider = got.busy.provider; head.why = 'busy'; break; }
      tried.push(got.failed.model + ': ' + got.failed.why);
    }
    if (head.mode === 'not answered' && head.why === undefined) head.why = 'no rated model answered; ' + tried.join('; ');
    head.executionTime = Date.now() - start;
    return { head: head, reply: reply, answer: answer, typed: answer !== undefined, first: rated[0] || null };
  }

  const active = {};
  const BUDGET_SECONDS = 600;
  function run(a, file) {
    const types = replyTypeOf(a.replyType);
    const job = Object.assign({}, file, { replyType: types.answer, callbackType: types.callback });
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
      const head = { job: job.label, model: '', provider: '', mode: 'not answered', why: 'too slow', startTime: start, executionTime: Date.now() - start };
      callBack(a.callback, head, '').then(free, free);
    }, budget);
    let pending = null;
    try { pending = asked(job, prompt, Buffer.byteLength(JSON.stringify(a.callback.args || {})) + 64, job.replyType !== PLAIN); } catch (e) { clearTimeout(timer); free(); throw e; }
    pending.then(function (got) {
      if (over) return null;
      clearTimeout(timer);
      return callBack(a.callback, got.head, got.reply, got.answer).then(free, free);
    }).catch(function (e) {
      const why = String((e && e.message) || e);
      gaveUp(a.callback, why);
      if (over) return null;
      clearTimeout(timer);
      const head = { job: job.label, model: '', provider: '', mode: 'not answered', why: why, startTime: start, executionTime: Date.now() - start };
      return callBack(a.callback, head, '').then(free, free);
    });
    return { run: id };
  }

  return { run: run, jobFile: jobFile };
}

module.exports = { runs: runs };
