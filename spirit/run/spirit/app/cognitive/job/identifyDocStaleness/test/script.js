'use strict';

require('../../../../../script.js');

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const NODE = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { scratchNode, until } = NODE;
const DIR = 'spirit/app/cognitive/job/identifyDocStaleness';
const APP = 'spirit.app.cognitive.job.identifyDocStaleness';
const JOBFILE = DIR + '/cognitive/job/identifyDocStaleness.json';
const FIELD = 'documentationJudged';
const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
const json = function (rel) { try { return JSON.parse(read(rel)); } catch (e) { return null; } };
const hashOf = function (script, run) { try { return SPIRIT.requireScript(DIR + '/judgedHash/script.js').judgedHash(script, run); } catch (e) { return null; } };

test.run('its folder is a cgi app and a branch: cgi/script.js, script.js, client/script.js, manifest.json and the element beside them, no server', 0.4, function () {
  const p = SPIRIT.appParts(DIR);
  return (has(p.cgi) && has(p.script) && has(p.client) && has(p.manifest) && has(p.face) && !has(p.server) &&
    SPIRIT.isAppPath(DIR, has, read) === true && SPIRIT.isBranchPath(DIR, has) === true) || false;
}, test.limit.quick);
test.run('its script.js declares the verbs run and complain, and no other', 0.4, function () {
  let m = null; try { m = require(path.join(RUN, DIR, 'script.js')); } catch (e) { m = null; }
  return (!!m && JSON.stringify(m.verbs) === '["run","complain"]') || false;
}, test.limit.quick);
test.run('its run.json takes script, a scriptSelect (empty for all), and answers nothing', 0.4, function () {
  const j = json(DIR + '/run.json');
  return (!!j && typeof j.description === 'string' && !!j.description.trim() && JSON.stringify(j.request) === '{"script":"spirit/type/string/scriptSelect/script.js"}' &&
    JSON.stringify(j.reply || {}) === '{}') || false;
}, test.limit.quick);
test.run('its complain.json takes script, a script, and answer, an agentReply, and answers nothing', 0.4, function () {
  const j = json(DIR + '/complain.json');
  return (!!j && typeof j.description === 'string' && !!j.description.trim() &&
    JSON.stringify(j.request) === '{"script":"spirit/type/string/script/script.js","answer":"spirit/type/object/agentReply/script.js"}' && JSON.stringify(j.reply || {}) === '{}') || false;
}, test.limit.quick);
test.run('its job file, cognitive/job/identifyDocStaleness.json, is a cognitiveJob and its prompt names @script, @test and @doc', 0.4, function () {
  const j = json(JOBFILE);
  if (!j) return false;
  const T = SPIRIT.requireScript('spirit/type/object/cognitiveJob/script.js');
  let ok = true; try { T.isValid(j); } catch (e) { ok = false; }
  return (ok && SPIRIT.checkArgs('job', T.members, j) === null && /@script\b/.test(j.prompt) && /@test\b/.test(j.prompt) && /@doc\b/.test(j.prompt)) || false;
}, test.limit.quick);
test.run('its prompt asks per exported function for the test that exercises it and the spec line that asks for it, and the other way round', 0.4, function () {
  const j = json(JOBFILE);
  const p = String((j && j.prompt) || '');
  return (/export/i.test(p) && /spec/i.test(p) && /test/i.test(p)) || false;
}, test.limit.quick);
test.run('its prompt gives the five steps of severity, 0.1, 0.3, 0.5, 0.7 and 0.9, and asks for JSON with gaps, sentence and severity', 0.4, function () {
  const j = json(JOBFILE);
  const p = String((j && j.prompt) || '');
  return (['0.1', '0.3', '0.5', '0.7', '0.9'].every(function (n) { return p.indexOf(n) !== -1; }) && /JSON/.test(p) && /gaps/.test(p) && /sentence/.test(p) && /severity/.test(p)) || false;
}, test.limit.quick);
test.run('its prompt tells the model it writes no file and has no tool: it answers text', 0.4, function () {
  const j = json(JOBFILE);
  return (/no file|writes? nothing|text only|only text/i.test(String((j && j.prompt) || ''))) || false;
}, test.limit.quick);

test.run('its complain.json describes the new field documentationJudged and no longer names staleDocumentation', 0.4, function () {
  const j = json(DIR + '/complain.json');
  const d = String((j && j.description) || '');
  return (d.indexOf(FIELD) !== -1 && d.indexOf('staleDocumentation') === -1) || false;
}, test.limit.quick);

const STAND = { server: null, asked: [], inFlight: 0, maxInFlight: 0 };
const ANSWERS = {
  MARKGAPS: { gaps: [{ sentence: 'gapword: the doc says it adds, the code subtracts', severity: 0.9 }, { sentence: 'gapword: no test tries the empty case', severity: 0.1 }] },
  MARKFINE: { gaps: [] },
  MARKREPEAT: { gaps: [{ sentence: 'gapword: said twice', severity: 0.3 }, { sentence: 'gapword: said twice', severity: 0.8 }] },
  MARKRANGE: { gaps: [{ sentence: 'gapword: out of range', severity: 1.5 }] },
};
function standIn(q, s) {
  let raw = '';
  q.setEncoding('utf8');
  q.on('data', function (d) { raw += d; });
  q.on('end', function () {
    let b = {}; try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
    const send = function (status, o) { s.writeHead(status, { 'content-type': 'application/json' }); s.end(JSON.stringify(o)); };
    if (/models$/.test(q.url)) return send(200, { object: 'list', data: [{ id: 'm-doc' }] });
    const said = Array.isArray(b.messages) && b.messages.length ? String(b.messages[b.messages.length - 1].content) : '';
    STAND.asked.push({ url: q.url, said: said });
    if (said.indexOf('MARKFAIL') !== -1) return send(500, { error: { message: 'boomword broke' } });
    const mark = Object.keys(ANSWERS).filter(function (m) { return said.indexOf(m) !== -1; })[0];
    const words = mark ? JSON.stringify(ANSWERS[mark]) : (said.indexOf('MARKBAD') !== -1 ? 'this is no json at all' : JSON.stringify({ gaps: [] }));
    STAND.inFlight += 1;
    STAND.maxInFlight = Math.max(STAND.maxInFlight, STAND.inFlight);
    setTimeout(function () { STAND.inFlight -= 1; send(200, { choices: [{ index: 0, message: { role: 'assistant', content: words }, finish_reason: 'stop' }] }); }, 30);
  });
}
const askedAbout = function (mark) { return STAND.asked.filter(function (x) { return x.said.indexOf(mark) !== -1; }); };
const Z = 'spirit/app/testicle/zz/doc/';
const ZRUN = function (run) { return path.join(run, 'spirit', 'app', 'testicle', 'zz', 'doc'); };
const plant = function (run) {
  const on = path.join(run, 'spirit', 'state', 'app', 'testicle', 'data');
  fs.mkdirSync(on, { recursive: true });
  fs.writeFileSync(path.join(on, 'preferences.json'), JSON.stringify({ debug: true }));
  const one = function (name, md, json0, code) {
    const dir = path.join(ZRUN(run), name);
    fs.mkdirSync(path.join(dir, 'test'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nvar marker = '" + (code || 'CODE' + name) + "';\nmodule.exports = {};\n");
    fs.writeFileSync(path.join(dir, 'test', 'script.js'), "'use strict';\nvar marker = 'TEST" + name + "';\n");
    fs.writeFileSync(path.join(dir, 'test', 'script.md'), md);
    if (json0 === 'dir') fs.mkdirSync(path.join(dir, 'test', 'script.json'));
    else if (json0 !== null) fs.writeFileSync(path.join(dir, 'test', 'script.json'), json0);
  };
  one('stale', 'DOCstale MARKGAPS', JSON.stringify({ other: 'keepme' }));
  one('fine', 'DOCfine MARKFINE', JSON.stringify({ other: 'keepme', staleDocumentation: 'an old complaint' }));
  one('bare', 'DOCbare MARKGAPS', null);
  one('failing', 'DOCfailing MARKFAIL', JSON.stringify({ other: 'keepme', [FIELD]: { hash: 'h', gaps: [] } }));
  one('locked', 'DOClocked MARKGAPS', 'dir');
  one('direct', 'DOCdirect', JSON.stringify({ other: 'keepme' }));
  one('badjson', 'DOCbadjson MARKBAD', JSON.stringify({ other: 'keepme' }));
  one('badrange', 'DOCbadrange MARKRANGE', JSON.stringify({ other: 'keepme' }));
  one('repeat', 'DOCrepeat MARKREPEAT', null);
  one('judged', 'DOCjudged MARKGAPS', null);
  one('changed', 'DOCchanged MARKGAPS', null);
  const judged = hashOf(Z + 'judged/script.js', run);
  fs.writeFileSync(path.join(ZRUN(run), 'judged', 'test', 'script.json'), JSON.stringify({ [FIELD]: { hash: judged, gaps: [] } }));
  fs.writeFileSync(path.join(ZRUN(run), 'changed', 'test', 'script.json'), JSON.stringify({ [FIELD]: { hash: 'e'.repeat(64), gaps: [{ sentence: 'an old gap', severity: 0.5 }] } }));
};
const N = { node: null };
const door = async function (name, args) {
  if (!N.node || !N.node.up) return { ok: false, body: {} };
  try {
    const r = await fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    return { ok: r.status === 200, status: r.status, body: await r.json().catch(function () { return {}; }) || {} };
  } catch (e) { return { ok: false, status: 0, body: {} }; }
};
const runApp = async function (script) {
  const stop = Date.now() + 5000;
  let r = await door(APP + '.run', { script: script });
  while (!r.ok && r.body && r.body.code === 'already-running' && Date.now() < stop) { await new Promise(function (x) { setTimeout(x, 150); }); r = await door(APP + '.run', { script: script }); }
  return r;
};
const fileOf = function (name, f) { try { return fs.readFileSync(path.join(ZRUN(N.node.run), name, f || 'test/script.json'), 'utf8'); } catch (e) { return null; } };
const fieldOf = function (name) { try { return JSON.parse(fileOf(name))[FIELD]; } catch (e) { return undefined; } };
const jsonOf = function (name) { try { return JSON.parse(fileOf(name)); } catch (e) { return null; } };
const settle = function () { return new Promise(function (r) { setTimeout(r, 1500); }); };
test.after(async function () {
  try { if (STAND.server) STAND.server.close(); } catch (e) {  }
  try { if (N.node) await N.node.release(); } catch (e) {  }
});

test.run('a scratch node comes up with the agent and the app on, a stand-in model rated, and scripts with their tests and docs planted', 0.2, async function () {
  if (!has(DIR + '/cgi/script.js')) return false;
  STAND.server = require('http').createServer(standIn);
  await new Promise(function (r) { STAND.server.listen(0, '127.0.0.1', r); });
  N.node = await scratchNode({ servers: ['spirit.app.agent', 'spirit.app.testicle', APP], before: plant });
  if (!N.node || !N.node.up) return false;
  await until(async function () { return (await door('spirit.app.agent.model.search', {})).ok; }, 30000);
  const p = await door('spirit.provider.add', { icon: '🦙', label: 'doc-run', url: 'http://127.0.0.1:' + STAND.server.address().port + '/v1', refuseMultipleRequests: false });
  const o = await door('spirit.provider.offer.add', { api: 'spirit/api/openaiChat', provider: p.body.id, icon: '🅰', label: 'doc-run', default: true });
  const m = await door('spirit.app.agent.model.add', { label: 'm-doc', offer: o.body.id, useProbability: 1 });
  return (!!m.ok && !!m.body.id) || false;
}, test.limit.long, { why: 'a node and two app servers are started' });

const filedGaps = function (name, n) { return until(function () { const f = fieldOf(name); return !!f && Array.isArray(f.gaps) && f.gaps.length === n; }, 30000); };
test.run('run on a script answers {} at once', 0.4, async function () {
  const r = await runApp(Z + 'stale/script.js');
  return (r.ok && JSON.stringify(r.body) === '{}') || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('a script is judged: documentationJudged holds the hash of its three files and the model\'s two gaps with their severities, and the other fields stay', 0.4, async function () {
  const got = await filedGaps('stale', 2);
  const f = fieldOf('stale');
  const j = jsonOf('stale');
  return (!!got && !!f && !!j && j.other === 'keepme' && f.hash === hashOf(Z + 'stale/script.js', N.node.run) && /^[0-9a-f]{64}$/.test(f.hash) &&
    f.gaps[0].sentence === 'gapword: the doc says it adds, the code subtracts' && f.gaps[0].severity === 0.9 && f.gaps[1].severity === 0.1) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('the model is handed the three files whole in one prompt: @script, @test and @doc are the script\'s text, its test\'s text and its spec\'s text', 0.4, function () {
  const a = askedAbout('DOCstale');
  return (a.length === 1 && a[0].said.indexOf('CODEstale') !== -1 && a[0].said.indexOf('TESTstale') !== -1) || false;
}, test.limit.quick);
test.run('the three files go out whole: the script\'s own text is in the prompt as it is on disc', 0.4, function () {
  const a = askedAbout('DOCstale');
  return (a.length === 1 && a[0].said.indexOf("var marker = 'CODEstale';") !== -1 && a[0].said.indexOf("var marker = 'TESTstale';") !== -1) || false;
}, test.limit.quick);
test.run('a script the model finds nothing wrong with is filed with gaps [] and its hash, and its other fields and the old staleDocumentation text stay as they were', 0.4, async function () {
  await runApp(Z + 'fine/script.js');
  const got = await filedGaps('fine', 0);
  const f = fieldOf('fine');
  const j = jsonOf('fine');
  return (!!got && !!f && f.hash === hashOf(Z + 'fine/script.js', N.node.run) && !!j && j.other === 'keepme' && j.staleDocumentation === 'an old complaint') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script with no test/script.json gets one holding only the field documentationJudged', 0.4, async function () {
  await runApp(Z + 'bare/script.js');
  const got = await filedGaps('bare', 2);
  const j = jsonOf('bare');
  return (!!got && !!j && JSON.stringify(Object.keys(j)) === '["documentationJudged"]') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a sentence the model repeats is filed once, at the higher severity', 0.4, async function () {
  await runApp(Z + 'repeat/script.js');
  const got = await filedGaps('repeat', 1);
  const f = fieldOf('repeat');
  return (!!got && !!f && f.gaps[0].sentence === 'gapword: said twice' && f.gaps[0].severity === 0.8) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('an answer that is no JSON files nothing: the test/script.json stays byte for byte', 0.4, async function () {
  const before = fileOf('badjson');
  await runApp(Z + 'badjson/script.js');
  const asked = await until(function () { return askedAbout('DOCbadjson').length >= 1; }, 30000);
  await settle();
  return (!!asked && !!before && fileOf('badjson') === before) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('an answer whose severity is outside 0 to 1 is no valid JSON of the type: nothing filed, byte for byte', 0.4, async function () {
  const before = fileOf('badrange');
  await runApp(Z + 'badrange/script.js');
  const asked = await until(function () { return askedAbout('DOCbadrange').length >= 1; }, 30000);
  await settle();
  return (!!asked && !!before && fileOf('badrange') === before) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script whose agent run fails keeps its test/script.json byte for byte', 0.4, async function () {
  const before = fileOf('failing');
  await runApp(Z + 'failing/script.js');
  const asked = await until(function () { return askedAbout('DOCfailing').length >= 1; }, 30000);
  await settle();
  return (!!asked && !!before && fileOf('failing') === before) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script whose test/script.json cannot be written does not stop the app: a script run after it is still filed', 0.4, async function () {
  await runApp(Z + 'locked/script.js');
  await until(function () { return askedAbout('DOClocked').length >= 1; }, 30000);
  await settle();
  fs.writeFileSync(path.join(ZRUN(N.node.run), 'stale', 'test', 'script.json'), JSON.stringify({ other: 'keepme' }));
  await runApp(Z + 'stale/script.js');
  return !!(await filedGaps('stale', 2)) || false;
}, test.limit.slow, { why: 'two agent runs are waited for' });

const REPLY = function (mode, text) { return { head: { job: JOBFILE, model: 'm-doc', provider: 'p', mode: mode, why: mode === 'answered' ? '' : 'busy', startTime: Date.UTC(2026, 11, 8, 10, 0, 0), executionTime: 5, tokensIn: 1, tokensOut: 1 }, reply: text }; };
test.run('complain with an answered reply of valid JSON files the gaps with the hash', 0.4, async function () {
  const r = await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('answered', JSON.stringify({ gaps: [{ sentence: 'directword', severity: 0.5 }] })) });
  const f = fieldOf('direct');
  return (r.ok && !!f && f.gaps.length === 1 && f.gaps[0].sentence === 'directword' && f.gaps[0].severity === 0.5 && f.hash === hashOf(Z + 'direct/script.js', N.node.run)) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('complain with an old-style answer, plain words and no JSON, files nothing', 0.4, async function () {
  const before = fileOf('direct');
  await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('answered', 'the doc says three rows') });
  return (!!before && fileOf('direct') === before) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('complain with a not answered reply leaves test/script.json as it was, byte for byte', 0.4, async function () {
  const before = fileOf('direct');
  const r = await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('not answered', '') });
  return (r.ok && !!before && fileOf('direct') === before) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('complain refuses a script that is no script, naming nothing written', 0.4, async function () {
  const r = await door(APP + '.complain', { script: Z + 'direct/script.md', answer: REPLY('answered', JSON.stringify({ gaps: [] })) });
  return (!r.ok && fileOf('direct', 'test/script.md') === 'DOCdirect') || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('run with an empty script judges the scripts whose field is absent or whose hash is stale, one agent run at a time, never two together', 0.4, async function () {
  STAND.maxInFlight = 0;
  const before = STAND.asked.length;
  await runApp('');
  const several = await until(function () { return askedAbout('DOCchanged').length >= 1 && askedAbout('DOClocked').length >= 2; }, 60000);
  await settle();
  return (!!several && STAND.maxInFlight === 1) || false;
}, test.limit.slow, { why: 'the app runs over the scripts of the tree' });
test.run('run with an empty script asks the model nothing for a script judged and unchanged: its hash is the hash of the three files', 0.4, function () {
  return (askedAbout('DOClocked').length >= 2 && askedAbout('DOCjudged').length === 0) || false;
}, test.limit.quick);
test.run('run with an empty script judges again a script whose hash is stale, and its old gaps are replaced', 0.4, async function () {
  const got = await filedGaps('changed', 2);
  const f = fieldOf('changed');
  return (!!got && !!f && f.hash === hashOf(Z + 'changed/script.js', N.node.run) && f.gaps[0].sentence !== 'an old gap') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
function listen() {
  const ctl = new AbortController();
  const got = { text: '', stop: function () { try { ctl.abort(); } catch (e) { } } };
  fetch(N.node.base + '/spirit', { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json', 'x-spirit-reader': 'server' }, body: JSON.stringify({ call: 'spirit.subscribe', args: {} }) })
    .then(async function (r) { const rd = r.body.getReader(); const dec = new TextDecoder(); for (;;) { const c = await rd.read(); if (c.done) return; got.text += dec.decode(c.value, { stream: true }); } })
    .catch(function () { });
  return got;
}
test.run('the job\'s progress for a script says how many bytes its three files were, the sum of the script, its test and its spec as they are on disc', 0.4, async function () {
  const heard = listen();
  await new Promise(function (r) { setTimeout(r, 500); });
  const size = function (f) { try { return fs.statSync(path.join(ZRUN(N.node.run), 'repeat', f)).size; } catch (e) { return -1; } };
  const total = size('script.js') + size('test/script.js') + size('test/script.md');
  fs.writeFileSync(path.join(ZRUN(N.node.run), 'repeat', 'test', 'script.json'), JSON.stringify({ other: 'again' }));
  await runApp(Z + 'repeat/script.js');
  const said = await until(function () { return new RegExp('\\b' + total + ' bytes').test(heard.text); }, 30000);
  heard.stop();
  return (total > 0 && !!said) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a batch of several scripts says "estimating" before its first script is finished, and after each finished script says about how long the whole batch has left, as a number with its unit', 0.4, async function () {
  const heard = listen();
  await new Promise(function (r) { setTimeout(r, 500); });
  await runApp('');
  const left = await until(function () { return /\d+ ?(s|sec|min|h)\b[^"]{0,40}left/.test(heard.text); }, 90000);
  const early = /estimating/.test(heard.text);
  heard.stop();
  return (!!left && early) || false;
}, test.limit.slow, { why: 'the app runs over the scripts of the tree' });
