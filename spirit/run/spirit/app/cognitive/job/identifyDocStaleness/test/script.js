'use strict';

require('../../../../../script.js');
// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/test/script.js
// THE FIRST COGNITIVE JOB APP (goal/G49.58, step 5, box v31 part B; Andy, 2026-12-08: "each cognitive job is it's own cgi-one-shot-job-branch",
// "identifyDocStaleness accepts a script or '' (all)"): for each script it is given, one agent run, handed @script (the script) and @doc (its
// test/script.md); the model's answer text is the complaint filed in the field staleDocumentation of the script's test/script.json (the field the general
// test "cognitive: the documentation is up to date and true" reads). Its verbs: run (script, answers {} at once) and complain (script, answer;
// the one the agent's job.run calls back; answers {}).
// Part 1 judges the files on disc, no node. Part 2 starts a scratch node with the agent and this app on, a stand-in provider on this machine
// answering by marks in the prompt, and scripts and docs planted in the scratch tree under spirit/app/testicle/zz/doc/, inside the scope of testicle in debug mode, whose script table the job reads (goal/G49.58).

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
const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
const json = function (rel) { try { return JSON.parse(read(rel)); } catch (e) { return null; } };

// ── Part 1: the files ──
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
test.run('its job file, cognitive/job/identifyDocStaleness.json, is a cognitiveJob and its prompt names @script and @doc', 0.4, function () {
  const j = json(JOBFILE);
  if (!j) return false;
  const T = SPIRIT.requireScript('spirit/type/object/cognitiveJob/script.js');
  let ok = true; try { T.isValid(j); } catch (e) { ok = false; }
  return (ok && SPIRIT.checkArgs('job', T.members, j) === null && /@script\b/.test(j.prompt) && /@doc\b/.test(j.prompt)) || false;
}, test.limit.quick);

// ── Part 2: a scratch node ──
// The stand-in answers by the marks planted in the docs: MARKSTALE a complaint, MARKFINE nothing, MARKFAIL a provider error.
const STAND = { server: null, asked: [], inFlight: 0, maxInFlight: 0 };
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
    const words = said.indexOf('MARKSTALE') !== -1 ? 'complaintword: the doc says it adds, the code subtracts' : '';
    STAND.inFlight += 1;
    STAND.maxInFlight = Math.max(STAND.maxInFlight, STAND.inFlight);
    setTimeout(function () { STAND.inFlight -= 1; send(200, { choices: [{ index: 0, message: { role: 'assistant', content: words }, finish_reason: 'stop' }] }); }, 30);
  });
}
const askedAbout = function (mark) { return STAND.asked.filter(function (x) { return x.said.indexOf(mark) !== -1; }); };
const Z = 'spirit/app/testicle/zz/doc/';
const plant = function (run) {
  // TESTICLE ON IN DEBUG MODE (its scope is spirit/app/testicle/): the job's scripts come from its script table, so the planted scripts stand inside its scope.
  const on = path.join(run, 'spirit', 'state', 'app', 'testicle', 'data');
  fs.mkdirSync(on, { recursive: true });
  fs.writeFileSync(path.join(on, 'preferences.json'), JSON.stringify({ debug: true }));
  const one = function (name, md, json0, code) {
    const dir = path.join(run, 'spirit', 'app', 'testicle', 'zz', 'doc', name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'script.js'), "'use strict';\nvar marker = '" + (code || 'CODE' + name) + "'; // a comment: the run-job service strips it (goal/G49.58)\nmodule.exports = {};\n");
    // THE DOCUMENT AND THE COMPLAINT ARE IN THE TEST FOLDER (Andy, 2026-12-08 21:46: "a file test/script.json beside the existing motherfucking test/script.md").
    fs.mkdirSync(path.join(dir, 'test'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'test', 'script.md'), md);
    if (json0 === 'dir') fs.mkdirSync(path.join(dir, 'test', 'script.json'));
    else if (json0 !== null) fs.writeFileSync(path.join(dir, 'test', 'script.json'), json0);
  };
  one('stale', 'DOCstale MARKSTALE', JSON.stringify({ other: 'keepme' }));
  one('fine', 'DOCfine MARKFINE', JSON.stringify({ other: 'keepme', staleDocumentation: 'an old complaint' }));
  one('bare', 'DOCbare MARKSTALE', null);
  one('failing', 'DOCfailing MARKFAIL', JSON.stringify({ other: 'keepme', staleDocumentation: 'kept as it was' }));
  one('locked', 'DOClocked MARKSTALE', 'dir');
  one('direct', 'DOCdirect', JSON.stringify({ other: 'keepme', staleDocumentation: 'before' }));
};
const N = { node: null };
const door = async function (name, args) {
  if (!N.node || !N.node.up) return { ok: false, body: {} };
  try {
    const r = await fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: name, args: args || {} }) });
    return { ok: r.status === 200, status: r.status, body: await r.json().catch(function () { return {}; }) || {} };
  } catch (e) { return { ok: false, status: 0, body: {} }; }
};
// The node refuses a second run while the first process is still there, already-running (the run process leaves 250 ms after it has asked): a person
// pressing Run again is asked to try again, and so does this: run is asked again for up to 5 seconds while it answers already-running.
const runApp = async function (script) {
  const stop = Date.now() + 5000;
  let r = await door(APP + '.run', { script: script });
  while (!r.ok && r.body && r.body.code === 'already-running' && Date.now() < stop) { await new Promise(function (x) { setTimeout(x, 150); }); r = await door(APP + '.run', { script: script }); }
  return r;
};
const fileOf = function (name, f) { try { return fs.readFileSync(path.join(N.node.run, 'spirit', 'app', 'testicle', 'zz', 'doc', name, f || 'test/script.json'), 'utf8'); } catch (e) { return null; } };
const fieldOf = function (name) { try { return JSON.parse(fileOf(name)).staleDocumentation; } catch (e) { return undefined; } };
test.after(async function () {
  try { if (STAND.server) STAND.server.close(); } catch (e) { /* gone */ }
  try { if (N.node) await N.node.release(); } catch (e) { /* gone */ }
});

test.run('a scratch node comes up with the agent and the app on, a stand-in model rated, and scripts with docs planted', 0.2, async function () {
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

const filed = function (name, want) { return until(function () { return fieldOf(name) === want; }, 30000); };
test.run('run on a script answers {} at once', 0.4, async function () {
  const r = await runApp(Z + 'stale/script.js');
  return (r.ok && JSON.stringify(r.body) === '{}') || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('a script whose doc is stale gets the model\'s answer text as its staleDocumentation, and its other fields stay', 0.4, async function () {
  const got = await filed('stale', 'complaintword: the doc says it adds, the code subtracts');
  let j = null; try { j = JSON.parse(fileOf('stale')); } catch (e) { j = null; }
  return (!!got && !!j && j.other === 'keepme') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('the model is handed the script and its doc in one prompt: @script and @doc are the files\' text', 0.4, function () {
  const a = askedAbout('DOCstale');
  return (a.length === 1 && a[0].said.indexOf('CODEstale') !== -1) || false;
}, test.limit.quick);
test.run('a doc the model finds nothing wrong with empties the field and keeps the other fields', 0.4, async function () {
  await runApp(Z + 'fine/script.js');
  const got = await filed('fine', '');
  let j = null; try { j = JSON.parse(fileOf('fine')); } catch (e) { j = null; }
  return (!!got && !!j && j.other === 'keepme') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script with no test/script.json gets one holding only the field', 0.4, async function () {
  await runApp(Z + 'bare/script.js');
  const got = await filed('bare', 'complaintword: the doc says it adds, the code subtracts');
  let j = null; try { j = JSON.parse(fileOf('bare')); } catch (e) { j = null; }
  return (!!got && !!j && JSON.stringify(Object.keys(j)) === '["staleDocumentation"]') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script whose agent run fails keeps its test/script.json byte for byte', 0.4, async function () {
  const before = fileOf('failing');
  await runApp(Z + 'failing/script.js');
  const asked = await until(function () { return askedAbout('DOCfailing').length >= 1; }, 30000);
  await new Promise(function (r) { setTimeout(r, 1500); });
  return (!!asked && !!before && fileOf('failing') === before) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script whose test/script.json cannot be written does not stop the app: a script run after it is still filed', 0.4, async function () {
  await runApp(Z + 'locked/script.js');
  await until(function () { return askedAbout('DOClocked').length >= 1; }, 30000);
  await new Promise(function (r) { setTimeout(r, 1500); });
  await runApp(Z + 'stale/script.js');
  // the stale one was filed before; empty it by hand so the second filing is seen
  fs.writeFileSync(path.join(N.node.run, 'spirit', 'app', 'testicle', 'zz', 'doc', 'stale', 'test', 'script.json'), JSON.stringify({ other: 'keepme' }));
  return !!(await filed('stale', 'complaintword: the doc says it adds, the code subtracts')) || false;
}, test.limit.slow, { why: 'two agent runs are waited for' });

const REPLY = function (mode, text) { return { head: { job: JOBFILE, model: 'm-doc', provider: 'p', mode: mode, why: mode === 'answered' ? '' : 'busy', startTime: Date.UTC(2026, 11, 8, 10, 0, 0), executionTime: 5, tokensIn: 1, tokensOut: 1 }, reply: text }; };
test.run('complain with an answered reply replaces the complaint, with the text of the answer', 0.4, async function () {
  const r = await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('answered', 'directword') });
  return (r.ok && fieldOf('direct') === 'directword') || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('complain with a not answered reply leaves test/script.json as it was, byte for byte', 0.4, async function () {
  const before = fileOf('direct');
  const r = await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('not answered', '') });
  return (r.ok && !!before && fileOf('direct') === before) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('complain refuses a script that is no script, naming nothing written', 0.4, async function () {
  const r = await door(APP + '.complain', { script: Z + 'direct/script.md', answer: REPLY('answered', 'x') });
  return (!r.ok && fileOf('direct', 'test/script.md') === 'DOCdirect') || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('run with an empty script goes through the scripts with one agent run at a time, never two together', 0.4, async function () {
  STAND.maxInFlight = 0;
  const before = STAND.asked.length;
  await runApp('');
  const several = await until(function () { return STAND.asked.length >= before + 5; }, 30000);
  return (!!several && STAND.maxInFlight === 1) || false;
}, test.limit.slow, { why: 'the app runs over the scripts of the tree' });
