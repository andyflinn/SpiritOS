'use strict';
(function () {
  const fs = require('fs');
  const path = require('path');

  const APP = 'spirit.app.testicle';
  const JOB_FILE = 'spirit/app/testicle/gaps/cognitive/job/gaps.json';
  const JOB = 'spirit.app.testicle.gaps';
  const FIELD = 'cognitive';
  const TITLE = 'its documentation says what it does and what its test checks';
  const TOP = 3;
  const STATE = 'test/script.json';
  const WAIT_MS = 10 * 60 * 1000 + 15 * 1000;

  function open(o) {
    const RUN = o.run;
    const publish = o.publish;
    const testicle = o.testicle;
    const agentOf = o.agent;
    const FACTS_DIR = path.join(RUN, 'spirit', 'state', 'app', 'testicle', 'gaps', 'facts');
    let plan = null;
    let lastEta;
    let running = false;
    let stop = false;
    let jsonOn = false;
    const waiting = {};

    function why(e) { return String((e && e.body && e.body.extra && e.body.extra.why) || (e && e.message) || e); }
    function etaNow() {
      if (!plan || !plan.took.length) return lastEta;
      const mean = plan.took.reduce(function (x, y) { return x + y; }, 0) / plan.took.length;
      const after = Math.max(0, plan.list.length - plan.k - 1);
      lastEta = Math.round(Math.max(0, mean - (Date.now() - plan.startedAt)) + mean * after);
      return lastEta;
    }
    function tell(state, text) {
      const said = { state: state, text: text };
      if (state === 'progress' || state === 'running') { const eta = etaNow(); if (eta !== undefined) said.eta = eta; } else lastEta = undefined;
      publish({ gaps: said });
    }
    function stateFile(script) { return path.join(RUN, path.dirname(script), STATE); }
    function judgementOf(value) {
      const said = value && typeof value === 'object' ? value[FIELD] : null;
      return said && typeof said === 'object' && !Array.isArray(said) ? said : null;
    }
    function fileObject(script) {
      const file = stateFile(script);
      let text = null;
      try { text = fs.readFileSync(file, 'utf8'); } catch (e) { if (e && e.code === 'ENOENT') return { file: file, value: {} }; throw e; }
      const value = JSON.parse(text);
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('script.json is no object');
      return { file: file, value: value };
    }
    function severityOf(script) {
      let said = null;
      try { said = judgementOf(fileObject(script).value); } catch (e) { return 0; }
      const top = ((said && said.gaps) || []).map(function (g) { return Number(g && g.severity) || 0; }).sort(function (a, b) { return b - a; }).slice(0, TOP);
      return top.length ? top.reduce(function (a, b) { return a + b; }, 0) / top.length : 0;
    }
    async function refreshSwitch() {
      try { const got = await testicle.preferences({}); jsonOn = !!(got && got.preferences && got.preferences.scriptJson === true); } catch (e) { jsonOn = false; }
      return jsonOn;
    }
    function keep(here) {
      spirit.requireScript('spirit/type/object/scriptJson/script.js').isValid(here.value);
      if (!jsonOn) return;
      fs.mkdirSync(path.dirname(here.file), { recursive: true });
      fs.writeFileSync(here.file, JSON.stringify(here.value, null, 2) + '\n');
    }
    function note(script, entry) {
      try {
        const here = fileObject(script);
        const said = judgementOf(here.value) || {};
        said.attempt = { script: script, at: Date.now(), state: String(entry.state), by: String(entry.by) };
        if (entry.why !== undefined) said.attempt.why = String(entry.why);
        here.value[FIELD] = said;
        keep(here);
      } catch (e) { tell('progress', script + ': the attempt could not be noted: ' + why(e)); }
    }
    function report(script, verified, ms) {
      const row = { script: script, suite: JOB_FILE, test: TITLE, verified: verified, severity: severityOf(script) };
      if (ms > 0) row.ms = Math.ceil(ms);
      return Promise.resolve(testicle['testicle.result'](row)).then(function () { return {}; }, function (e) { tell('progress', script + ': testicle could not be told: ' + why(e)); return {}; });
    }
    function sizeOf(file) { try { return fs.statSync(path.join(RUN, file)).size; } catch (e) { return 0; } }
    function weightOf(script) { const dir = path.posix.dirname(script); return sizeOf(script) + sizeOf(dir + '/test/script.js') + sizeOf(dir + '/test/script.md'); }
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
    function clearFacts() { try { fs.rmSync(FACTS_DIR, { recursive: true, force: true }); } catch (e) {  } }
    async function dueScripts() {
      const answer = await testicle['testicle.search']({ script: '', suite: JOB_FILE, test: TITLE, due: true, text: '' });
      return { list: ((answer && answer.items) || []).map(function (i) { return String(i.key || '').split('|')[0]; }).filter(Boolean).sort(), more: !!(answer && answer.more) };
    }
    function replied(script) {
      return new Promise(function (resolve) {
        const timer = setTimeout(function () { delete waiting[script]; resolve(false); }, WAIT_MS);
        waiting[script] = function (came) { clearTimeout(timer); delete waiting[script]; resolve(came !== false); };
      });
    }
    async function ask(script) {
      const P = spirit.requireScript('spirit/path/script.js');
      const doc = P.ownDocOf(script);
      const own = P.ownTestOf(script);
      if (!fs.existsSync(path.join(RUN, doc))) return { skipped: 'no ' + doc };
      const sizes = [sizeOf(script), sizeOf(own), sizeOf(doc)];
      tell('progress', script + ': asked with ' + (sizes[0] + sizes[1] + sizes[2]) + ' bytes (script ' + sizes[0] + ', test ' + sizes[1] + ', spec ' + sizes[2] + ')');
      const record = copyWithoutJudgement(script);
      const files = [{ word: 'script', file: script }, { word: 'test', file: own }, { word: 'doc', file: doc }].concat(record ? [{ word: 'facts', file: record }] : []);
      const came = replied(script);
      try { const agent = await agentOf(); if (!agent || agent instanceof Error) throw (agent || new Error('the agent app is not there')); await agent['job.run']({ job: JOB_FILE, replyType: 'spirit/type/object/gapsCallback/script.js', values: {}, files: files, callback: { call: APP + '.gaps.reply', args: { script: script }, into: 'answer' } }); } catch (e) { if (waiting[script]) waiting[script](); await came; return { refused: why(e) }; }
      return { came: came };
    }
    async function judge(list, sum) {
      sum.asked += list.length;
      const weights = list.map(weightOf);
      const total = weights.reduce(function (a, b) { return a + b; }, 0);
      let began = 0;
      let done = 0;
      plan = { list: list, k: 0, startedAt: Date.now(), took: [] };
      tell('running', 'judging ' + list.length + ' script' + (list.length === 1 ? '' : 's'));
      for (let k = 0; k < list.length; k += 1) {
        if (stop) { tell('done', 'cancelled before ' + list[k]); return false; }
        await refreshSwitch();
        plan.k = k;
        plan.startedAt = Date.now();
        if (k > 0) done += weights[k - 1];
        const estimate = list.length > 1 ? (k === 0 || done === 0 ? ', estimating' : ', about ' + spirit.formatTime((Date.now() - began) / done * (total - done)) + ' left') : '';
        tell('progress', list[k] + ' (' + (k + 1) + ' of ' + list.length + ')' + estimate);
        const askedAt = Date.now();
        const got = await ask(list[k]);
        if (k === 0) began = Date.now();
        if (got.skipped) { sum.skipped += 1; tell('progress', list[k] + ' skipped: ' + got.skipped); if (sum.reasons.indexOf(got.skipped) === -1) sum.reasons.push(got.skipped); }
        else if (got.refused) { sum.failed += 1; note(list[k], { state: 'failed', by: 'the agent app, refusing the run', why: got.refused }); tell('progress', list[k] + ' failed: ' + got.refused); if (sum.reasons.indexOf(got.refused) === -1) sum.reasons.push(got.refused); }
        else if (await got.came) plan.took.push(Date.now() - askedAt);
        else {
          const lost = stop ? 'cancelled while its answer was awaited' : 'no answer came back in ' + Math.round(WAIT_MS / 1000) + ' seconds';
          sum.failed += 1;
          note(list[k], { state: 'failed', by: 'testicle', why: lost });
          tell('progress', list[k] + ' failed: ' + lost);
          if (sum.reasons.indexOf(lost) === -1) sum.reasons.push(lost);
        }
        dropCopy(list[k]);
      }
      plan = null;
      return true;
    }
    async function goThrough(given) {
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
    function gapsOf(value) {
      const kept = {};
      const order = [];
      value.gaps.forEach(function (g) {
        const sentence = g.sentence.trim();
        const entry = { sentence: sentence, severity: g.severity, confidence: g.confidence, quote: typeof g.quote === 'string' ? g.quote.trim() : '' };
        if (!(sentence in kept)) { kept[sentence] = entry; order.push(sentence); } else if (entry.severity > kept[sentence].severity) kept[sentence] = entry;
      });
      return order.map(function (sentence, at) { return { gap: kept[sentence], at: at }; }).sort(function (x, y) { return y.gap.confidence - x.gap.confidence || x.at - y.at; }).map(function (x) { return x.gap; });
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
    function filed(script, answer) {
      if (!answer || !answer.head || !answer.answer || answer.head.mode === 'not answered') {
        const reason = String((answer && answer.head && answer.head.why) || 'not answered');
        note(script, Object.assign({ state: 'failed', by: 'the agent app', why: reason }, modelOf(answer && answer.head)));
        tell('progress', script + ' failed: ' + reason);
        return Promise.resolve({});
      }
      try {
        const gaps = gapsOf(answer.answer);
        const here = fileObject(script);
        here.value[FIELD] = { job: JOB, head: answer.head, gaps: gaps };
        keep(here);
        const head = answer.head;
        tell('progress', script + ' answered by ' + String(head.model || 'a model') + (head.tokensIn !== undefined ? ', ' + head.tokensIn + ' tokens in, ' + head.tokensOut + ' out' : ''));
        tell('progress', script + (gaps.length ? ': ' + gaps.length + ' gap' + (gaps.length === 1 ? '' : 's') + ' filed' : ': nothing wrong'));
        return report(script, !gaps.length, Number(head.executionTime) || Math.max(1, Date.now() - (Number(head.startTime) || Date.now())));
      } catch (e) {
        note(script, Object.assign({ state: 'failed', by: 'testicle, filing the answer of the model', why: why(e) }, modelOf(answer.head)));
        tell('progress', script + ' failed: ' + why(e));
      }
      return Promise.resolve({});
    }

    function start(given) {
      if (running) { const e = new Error('a gaps run is already going'); e.refusal = 'already-running'; e.extra = { why: 'a gaps run is already going' }; throw e; }
      running = true;
      lastEta = undefined;
      stop = false;
      setImmediate(function () {
        goThrough(given).then(null, function (e) { if (given) note(given, { state: 'failed', by: 'testicle', why: why(e) }); tell('failed', why(e)); }).then(function () { clearFacts(); running = false; });
      });
      return {};
    }

    return {
      run: function (a) { return start(a && a.script ? String(a.script) : ''); },
      due: function () { return start(''); },
      reply: async function (a) {
        const script = String(a.script);
        await refreshSwitch();
        try { return await filed(script, a.answer); } finally { tell('progress', script + ': its answer came back'); if (waiting[script]) waiting[script](); }
      },
      cancel: function () { const was = running; stop = running; Object.keys(waiting).forEach(function (k) { waiting[k](false); }); return { cancelled: was }; },
      running: function () { return running; },
    };
  }

  const G = { open: open, JOB_FILE: JOB_FILE };
  if (typeof module === 'object' && module && module.exports) module.exports = G;
}());
