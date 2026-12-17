'use strict';

require('../../../../../../script.js');

const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const VENDORED_FOLDERS = SPIRIT.requireScript('spirit/fs/fileSystem/script.js').VENDORED_FOLDERS;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const NODE = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const { providedNode, until } = NODE;
const { planter } = SPIRIT.requireScript('spirit/testicle/planter/script.js');
const DIR = 'spirit/app/testicle/cognitive/job/gaps';
const APP = 'spirit.app.testicle.cognitive.job.gaps';
const JOBFILE = DIR + '/cognitive/job/gaps.json';
const HEADOK = { job: JOBFILE, model: 'm', provider: 'p', mode: 'answered', startTime: 1, executionTime: 1 };
const FIELD = 'cognitive';
const OLDFIELD = 'documentationJudged';
const STATE = 'test/script.json';
const has = function (rel) { try { return fs.statSync(path.join(RUN, rel)).isFile(); } catch (e) { return false; } };
const read = function (rel) { try { return fs.readFileSync(path.join(RUN, rel), 'utf8'); } catch (e) { return null; } };
const json = function (rel) { try { return SPIRIT.requireScript('spirit/testicle/verbRequest/script.js').shaped(JSON.parse(read(rel))); } catch (e) { return null; } };
const hashOf = function (script, run) { try { return SPIRIT.requireScript(DIR + '/judgedHash/script.js').judgedHash(script, run); } catch (e) { return null; } };

test.run('its folder is a cgi app and a branch: cgi/script.js, script.js, client/script.js, manifest.json and the element beside them, no server', 0.4, function () {
  const p = SPIRIT.appParts(DIR);
  return (has(p.cgi) && has(p.script) && has(p.client) && has(p.manifest) && has(p.face) && !has(p.server) &&
    SPIRIT.isAppPath(DIR, has, read) === true && SPIRIT.isBranchPath(DIR, has) === true) || false;
}, test.limit.quick);
test.run('its manifest names the job Gaps, as Andy says it: the Run panel shows Gaps, never Doc staleness', 0.6, function () {
  const j = json(DIR + '/manifest.json');
  return (!!j && j.label === 'Gaps') || false;
}, test.limit.quick);
test.run('its script.js declares the verbs run and complain, and no other', 0.4, function () {
  let m = null; try { m = require(path.join(RUN, DIR, 'script.js')); } catch (e) { m = null; }
  return (!!m && JSON.stringify(m.verbs) === '["run","complain"]') || false;
}, test.limit.quick);
test.run('its run.json takes script, an optional scriptSelect (the ? ends its type, so the Run panel draws a button and no dropdown), and answers nothing', 0.4, function () {
  const j = json(DIR + '/run.json');
  return (!!j && typeof j.description === 'string' && !!j.description.trim() && JSON.stringify(j.request) === '{"script":"spirit/type/string/file/scriptSelect/script.js?"}' &&
    JSON.stringify(j.reply || {}) === '{}') || false;
}, test.limit.quick);
test.run('its complain.json takes script, a script, and answer, an agentReply, and answers nothing', 0.4, function () {
  const j = json(DIR + '/complain.json');
  return (!!j && typeof j.description === 'string' && !!j.description.trim() &&
    JSON.stringify(j.request) === '{"script":"spirit/type/string/file/script/script.js","answer":"spirit/type/object/agentReply/script.js"}' && JSON.stringify(j.reply || {}) === '{}') || false;
}, test.limit.quick);
test.run('its job file, cognitive/job/gaps.json, is a cognitiveJob and its prompt names @script, @test and @doc', 0.4, function () {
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
test.run('its prompt asks for a severity from 0 to 1 for each gap and for JSON with gaps, sentence and severity (Andy\'s own prompt edit replaced the five fixed steps with a relative ranking)', 0.4, function () {
  const j = json(JOBFILE);
  const p = String((j && j.prompt) || '');
  return (/JSON/i.test(p) && /gaps/.test(p) && /sentence/.test(p) && /severity/i.test(p) && /\b0 to 1\b/.test(p)) || false;
}, test.limit.quick);
test.run('its prompt asks every gap for a confidence from 0 to 1, spread so the surest gap is near 1, the least sure near 0 and none the same, and for a quote of the script line and the spec or test words the gap rests on', 0.4, function () {
  const p = String((json(JOBFILE) || {}).prompt || '');
  return (/confidence/.test(p) && /quote/.test(p) && /\b1\b/.test(p) && /\b0\b/.test(p) && /(spread|different|none the same|no two)/i.test(p)) || false;
}, test.limit.quick);
test.run('its prompt tells the model it writes no file and has no tool: it answers text', 0.4, function () {
  const j = json(JOBFILE);
  return (/no file|writes? nothing|text only|only text/i.test(String((j && j.prompt) || ''))) || false;
}, test.limit.quick);

test.run('its complain.json describes the cognitive object with its job, hash, head, gaps, confidence and quote, names the file test/script.json, and names neither documentationJudged, runs nor staleDocumentation', 0.4, function () {
  const j = json(DIR + '/complain.json');
  const d = String((j && j.description) || '');
  return (d.indexOf(FIELD) !== -1 && ['job', 'hash', 'head', 'gaps', 'confidence', 'quote'].every(function (w) { return d.indexOf(w) !== -1; }) && d.indexOf('test/script.json') !== -1 && d.indexOf('staleDocumentation') === -1 && d.indexOf(OLDFIELD) === -1 && !/\bruns\b/.test(d)) || false;
}, test.limit.quick);

const STAND = { server: null, asked: [], inFlight: 0, maxInFlight: 0, hold: false, held: [], release: function () { const h = STAND.held.splice(0); h.forEach(function (f) { f(); }); return h.length; } };
const G1 = 'gapword: the doc says it adds, the code subtracts';
const G2 = 'gapword: no test tries the empty case';
const ANSWERS = {
  MARKGAPS: { gaps: [{ sentence: G1, severity: 0.9, confidence: 0.8, quote: 'var marker' }, { sentence: G2, severity: 0.1, confidence: 0.4, quote: 'DOC' }] },
  MARKFINE: { gaps: [] },
  MARKREPEAT: { gaps: [{ sentence: 'gapword: said twice', severity: 0.3, confidence: 0.9, quote: 'var marker' }, { sentence: 'gapword: said twice', severity: 0.8, confidence: 0.2, quote: 'DOC' }] },
  MARKTIE: { gaps: [{ sentence: 'gapword: tied', severity: 0.5, confidence: 0.3, quote: 'var marker' }, { sentence: 'gapword: tied', severity: 0.5, confidence: 0.7, quote: 'DOC' }] },
  MARKRANGE: { gaps: [{ sentence: 'gapword: out of range', severity: 1.5, confidence: 0.5, quote: 'DOC' }] },
  MARKCONFRANGE: { gaps: [{ sentence: 'gapword: confident beyond one', severity: 0.5, confidence: 1.5, quote: 'DOC' }] },
  MARKNOCONF: { gaps: [{ sentence: 'gapword: no confidence', severity: 0.5, quote: 'DOC' }] },
  MARKNOQUOTE: { gaps: [{ sentence: 'gapword: kept with its quote', severity: 0.5, confidence: 0.5, quote: 'DOC' }, { sentence: 'gapword: empty quote', severity: 0.5, confidence: 0.6, quote: '' }, { sentence: 'gapword: missing quote', severity: 0.5, confidence: 0.7 }] },
  MARKINVENT: { gaps: [{ sentence: 'gapword: kept, quote is there', severity: 0.5, confidence: 0.5, quote: 'var marker' }, { sentence: 'gapword: invented evidence', severity: 0.5, confidence: 0.6, quote: 'zzqqxx found in no file' }] },
  MARKSORT: { gaps: [{ sentence: 'gapword: low', severity: 0.5, confidence: 0.3, quote: 'DOC' }, { sentence: 'gapword: high first', severity: 0.5, confidence: 0.9, quote: 'DOC' }, { sentence: 'gapword: middle', severity: 0.5, confidence: 0.5, quote: 'DOC' }, { sentence: 'gapword: high second', severity: 0.5, confidence: 0.9, quote: 'DOC' }] },
  MARKBATCH: { gaps: [0.9, 0.6, 0.3, 0.1].map(function (v, k) { return { sentence: 'gapword: now ' + v, severity: v, confidence: 0.2 + 0.2 * k, quote: 'DOC' }; }) },
  MARKSAMECONF: { gaps: [{ sentence: 'gapword: first even', severity: 0.5, confidence: 0.5, quote: 'DOC' }, { sentence: 'gapword: second even', severity: 0.3, confidence: 0.5, quote: 'DOC' }] },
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
    const answer = function () { STAND.inFlight -= 1; send(200, { choices: [{ index: 0, message: { role: 'assistant', content: words }, finish_reason: 'stop' }], usage: { prompt_tokens: 7, completion_tokens: 3 } }); };
    if (STAND.hold && said.indexOf('MARKSLOW') !== -1) STAND.held.push(answer); else setTimeout(answer, 30);
  });
}
const askedAbout = function (mark) { return STAND.asked.filter(function (x) { return x.said.indexOf(mark) !== -1; }); };
const Z = 'spirit/app/testicle/zz/doc/';
const ZRUN = function (run) { return path.join(run, 'spirit', 'app', 'testicle', 'zz', 'doc'); };
let P = null;
const filesIn = function (dir, keep) {
  const out = [];
  (function walk(d) {
    let l = [];
    try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    l.forEach(function (e) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!VENDORED_FOLDERS.holds(f) && e.name !== '.git') walk(f); } else if (!keep || keep(f)) out.push(f); });
  }(dir));
  return out;
};
const ZREL = function (name, f) { return Z + name + '/' + f; };
const plantAt = function (run, abs, text) { P.plant(path.relative(run, abs), text); };
const plant = function (run) {
  filesIn(path.join(run, 'spirit'), function (f) { return path.basename(f) === 'script.md' && path.basename(path.dirname(f)) === 'test'; }).forEach(function (f) { P.remove(path.relative(run, f)); });
  filesIn(path.join(run, 'spirit', 'state', 'app', 'testicle')).forEach(function (f) { P.remove(path.relative(run, f)); });
  const picky = path.join(run, 'spirit', 'type', 'string', 'zzPicky');
  plantAt(run, path.join(picky, 'script.js'), "'use strict';\nmodule.exports = { defaultValue: function () { return ''; }, ruleDescription: function () { return 'a script, not the refused one'; }, isValid: function (v) { if (typeof v !== 'string' || !/\\.js$/.test(v) || v.indexOf('/refused/') !== -1) throw new Error('this path is refused'); return true; } };\n");
  const verb = path.join(run, 'spirit', 'app', 'testicle', 'cognitive', 'job', 'gaps', 'complain.json');
  const said = JSON.parse(fs.readFileSync(verb, 'utf8'));
  const asked = Object.assign({}, SPIRIT.requireScript('spirit/testicle/verbRequest/script.js').shapeOf(said.request), { script: 'spirit/type/string/zzPicky/script.js' });
  plantAt(run, path.join(run, 'spirit', 'type', 'object', 'zzPickyAsk', 'script.js'), "'use strict';\n(function (root) {\n  var MEMBERS = " + JSON.stringify(asked) + ";\n  module.exports = { members: MEMBERS, defaultValue: function () { return {}; }, ruleDescription: function () { return 'a complain asking for a picky script'; }, isValid: function (v) { var f = root.spirit.checkArgs('zzPickyAsk', MEMBERS, v); if (f) throw new Error(f.message); return true; } };\n}(typeof window !== 'undefined' ? window : globalThis));\n");
  said.request = 'spirit/type/object/zzPickyAsk/script.js';
  plantAt(run, verb, JSON.stringify(said, null, 2) + '\n');
  const on = path.join(run, 'spirit', 'state', 'app', 'testicle', 'data');
  plantAt(run, path.join(on, 'preferences.json'), JSON.stringify({ debug: true, scriptJson: true }));
  const one = function (name, md, json0, code) {
    const dir = path.join(ZRUN(run), name);
    plantAt(run, path.join(dir, 'script.js'), "'use strict';\nvar marker = '" + (code || 'CODE' + name) + "';\nmodule.exports = {};\n");
    plantAt(run, path.join(dir, 'test', 'script.js'), "'use strict';\nvar marker = 'TEST" + name + "';\n");
    plantAt(run, path.join(dir, 'test', 'script.md'), md);
    const state = path.join(dir, 'test', 'script.json');
    if (json0 === 'dir') plantAt(run, path.join(state, 'zzlock'), '');
    else if (json0 !== null) plantAt(run, state, json0);
  };
  one('stale', 'DOCstale MARKGAPS', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  one('fine', 'DOCfine MARKFINE', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  one('bare', 'DOCbare MARKGAPS', null);
  one('failing', 'DOCfailing MARKFAIL', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' }, [FIELD]: { job: APP, hash: 'h', head: HEADOK, gaps: [] } }));
  one('locked', 'DOClocked MARKGAPS', 'dir');
  one('direct', 'DOCdirect', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  one('badjson', 'DOCbadjson MARKBAD', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  one('badrange', 'DOCbadrange MARKRANGE', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  one('badconf', 'DOCbadconf MARKCONFRANGE', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  one('noconf', 'DOCnoconf MARKNOCONF', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  one('noquote', 'DOCnoquote MARKNOQUOTE', null);
  one('invent', 'DOCinvent MARKINVENT', null);
  one('tie', 'DOCtie MARKTIE', null);
  one('sameconf', 'DOCsameconf MARKSAMECONF', null);
  one('oldshape', 'DOColdshape MARKGAPS', JSON.stringify({ gaps: { [OLDFIELD]: { hash: 'old', gaps: [{ sentence: 'an old-shape gap', severity: 0.5 }] } } }));
  one('repeat', 'DOCrepeat MARKREPEAT', null);
  one('slow', 'DOCslow MARKSLOW', JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  one('sorted', 'DOCsorted MARKSORT', null);
  one('judged', 'DOCjudged MARKGAPS', null);
  one('changed', 'DOCchanged MARKGAPS', null);
  for (let k = 0; k < 60; k += 1) {
    const name = 'y' + String(k).padStart(2, '0');
    one(name, 'DOC' + name + ' MARKFINE', null);
    plantAt(run, path.join(ZRUN(run), name, 'test', 'script.json'), JSON.stringify({ [FIELD]: { job: APP, hash: hashOf(Z + name + '/script.js', run), head: HEADOK, gaps: [] } }));
  }
  one('batches', 'DOCbatches MARKBATCH', JSON.stringify({ [FIELD]: { job: APP, hash: 'h', head: HEADOK, gaps: [0.5, 0.4, 0.3].map(function (v) { return { sentence: 'gapword: earlier ' + v, severity: v, confidence: 0.5, quote: 'DOC' }; }) } }));
  one('filed', 'DOCfiled MARKFINE', null);
  plantAt(run, path.join(ZRUN(run), 'filed', 'test', 'script.json'), JSON.stringify({ [FIELD]: { job: APP, hash: hashOf(Z + 'filed/script.js', run), head: HEADOK, gaps: [] } }));
  one('zzlast', 'DOCzzlast MARKFINE', null);
  const judged = hashOf(Z + 'judged/script.js', run);
  const put = function (name, value) { plantAt(run, path.join(ZRUN(run), name, 'test', 'script.json'), JSON.stringify(value)); };
  put('judged', { [FIELD]: { job: APP, hash: judged, head: HEADOK, gaps: [] } });
  put('changed', { [FIELD]: { job: APP, hash: 'e'.repeat(64), head: HEADOK, gaps: [{ sentence: 'an old gap', severity: 0.5, confidence: 0.5, quote: 'DOC' }] } });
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
  const stop = Date.now() + 30000;
  let r = await door(APP + '.run', { script: script });
  while (!r.ok && r.body && r.body.code === 'already-running' && Date.now() < stop) { await until(function () { return Promise.resolve(STAND.inFlight === 0); }, 200); r = await door(APP + '.run', { script: script }); }
  return r;
};
const fileOf = function (name, f) { try { return fs.readFileSync(path.join(ZRUN(N.node.run), name, f || STATE), 'utf8'); } catch (e) { return null; } };
const fieldOf = function (name) { try { const c = JSON.parse(fileOf(name))[FIELD]; return c && typeof c === 'object' && !Array.isArray(c) ? c : undefined; } catch (e) { return undefined; } };
const jsonOf = function (name) { try { return JSON.parse(fileOf(name)); } catch (e) { return null; } };
const runsText = function (name) { const j = jsonOf(name); if (!j) return null; const c = j[FIELD]; if (!c || typeof c !== 'object') return JSON.stringify(c); const k = Object.assign({}, c); delete k.attempt; return Object.keys(k).length ? JSON.stringify(k) : JSON.stringify(undefined); };
const failedWith = function (name, script) { const j = jsonOf(name); const a = j && j[FIELD] && j[FIELD].attempt; return !!a && a.script === script && a.state === 'failed' && typeof a.why === 'string' && a.why !== '' && typeof a.at === 'number'; };
const attemptOf = function (name) { const j = jsonOf(name); return JSON.stringify((j && j[FIELD] && j[FIELD].attempt) || null); };
const served = function (rel, words) { return until(function () { return door('spirit.fs.load', { path: rel }).then(function (r) { return r.ok && String(r.body.text || '').indexOf(words) !== -1; }); }, 10000); };
const quiet = function (ms) { return until(function () { return Promise.resolve(STAND.inFlight === 0 && STAND.held.length === 0); }, ms || 30000); };
const ROWS = { oldDefault: '', offer: '', provider: '', model: '' };
test.after(async function () {
  STAND.hold = false;
  try { STAND.release(); } catch (e) {  }
  if (N.node && N.node.up) {
    if (ROWS.model) await door('spirit.app.agent.model.delete', { id: ROWS.model });
    if (ROWS.oldDefault) await door('spirit.provider.offer.set', { id: ROWS.oldDefault, default: true });
    if (ROWS.offer) await door('spirit.provider.offer.delete', { id: ROWS.offer });
    if (ROWS.provider) await door('spirit.provider.delete', { id: ROWS.provider });
  }
  try { if (STAND.server) STAND.server.close(); } catch (e) {  }
  if (!P || !N.node || !N.node.stop) return;
  await N.node.stop();
  P.restore();
  await N.node.start();
});

test.run('the provided node comes up again over planted scripts with their tests and docs, the agent and the app on, a stand-in model rated', 0.2, async function () {
  if (!has(DIR + '/cgi/script.js')) return false;
  STAND.server = require('http').createServer(standIn);
  await new Promise(function (r) { STAND.server.listen(0, '127.0.0.1', r); });
  const n = await providedNode({});
  if (!n.up || !n.run || !(await n.stop())) return false;
  P = planter(n.run, test);
  plant(n.run);
  if (!(await n.start())) return false;
  N.node = n;
  await providedNode({ servers: ['spirit.app.agent', 'spirit.app.testicle', APP] });
  await until(async function () { return (await door('spirit.app.agent.model.search', {})).ok; }, 30000);
  const offers = await door('spirit.provider.offer.search', { text: '', api: 'spirit/api/openaichat' });
  ROWS.oldDefault = (((offers.body && offers.body.items) || []).map(function (i) { try { return Object.assign({ id: i.key }, JSON.parse(i.label)); } catch (e) { return null; } }).filter(function (x) { return x && x.default; })[0] || {}).id || '';
  const p = await door('spirit.provider.add', { icon: '🦙', label: 'doc-run', url: 'http://127.0.0.1:' + STAND.server.address().port + '/v1', refuseMultipleRequests: false });
  const o = await door('spirit.provider.offer.add', { api: 'spirit/api/openaichat', provider: p.body.id, icon: '🅰', label: 'doc-run', default: true });
  ROWS.provider = (p.body && p.body.id) || '';
  ROWS.offer = (o.body && o.body.id) || '';
  const m = await door('spirit.app.agent.model.add', { label: 'm-doc', offer: o.body.id, useProbability: 1 });
  ROWS.model = (m.body && m.body.id) || '';
  return (!!m.ok && !!m.body.id) || false;
}, test.limit.long, { why: 'a node and two app servers are started' });

const filedGaps = function (name, n) { return until(function () { const f = fieldOf(name); return !!f && Array.isArray(f.gaps) && f.gaps.length === n; }, 30000); };
test.run('run on a script answers {} at once', 0.4, async function () {
  const r = await runApp(Z + 'stale/script.js');
  return (r.ok && JSON.stringify(r.body) === '{}') || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('a script is judged: its test/script.json holds cognitive, one object with the job id, the hash of its three files and the model\'s two gaps, each with sentence, severity, confidence and quote, and what else the file holds stays', 0.4, async function () {
  const got = await filedGaps('stale', 2);
  const f = fieldOf('stale');
  return (!!got && !!f && f.job === APP && f.hash === hashOf(Z + 'stale/script.js', N.node.run) && /^[0-9a-f]{64}$/.test(f.hash) &&
    JSON.stringify(f.gaps[0]) === JSON.stringify({ sentence: G1, severity: 0.9, confidence: 0.8, quote: 'var marker' }) &&
    JSON.stringify(f.gaps[1]) === JSON.stringify({ sentence: G2, severity: 0.1, confidence: 0.4, quote: 'DOC' }) &&
    jsonOf('stale').spec.title === 'keepme') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('the cognitive object holds no prompt field: the prompt is the job file\'s, not repeated in the file', 0.4, function () {
  const f = fieldOf('stale');
  return (!!f && typeof f.hash === 'string' && !('prompt' in f)) || false;
}, test.limit.quick);
test.run('the cognitive object names the job that filed it by its job id, spirit.app.testicle.cognitive.job.gaps, and holds job, hash, head and gaps, in that order and nothing else', 0.4, function () {
  const a = fieldOf('stale');
  return (!!a && a.job === 'spirit.app.testicle.cognitive.job.gaps' && JSON.stringify(Object.keys(a)) === '["job","hash","head","gaps"]') || false;
}, test.limit.quick);
test.run('the cognitive object keeps the callback\'s own head as it came: the model that answered, the mode, the times and the tokens', 0.4, function () {
  const f = fieldOf('stale');
  const h = f && f.head;
  return (!!h && h.model === 'm-doc' && h.mode === 'answered' && typeof h.startTime === 'number' && typeof h.executionTime === 'number' && h.tokensIn === 7 && h.tokensOut === 3) || false;
}, test.limit.quick);
test.run('the model is handed the three files whole in one prompt: @script, @test and @doc are the script\'s text, its test\'s text and its spec\'s text', 0.4, function () {
  const a = askedAbout('DOCstale');
  return (a.length === 1 && a[0].said.indexOf('CODEstale') !== -1 && a[0].said.indexOf('TESTstale') !== -1) || false;
}, test.limit.quick);
test.run('the three files go out whole: the script\'s own text is in the prompt as it is on disc', 0.4, function () {
  const a = askedAbout('DOCstale');
  return (a.length === 1 && a[0].said.indexOf("var marker = 'CODEstale';") !== -1 && a[0].said.indexOf("var marker = 'TESTstale';") !== -1) || false;
}, test.limit.quick);
test.run('a script the model finds nothing wrong with is filed as the cognitive object with gaps [] and its hash, and the old staleDocumentation text and the other fields of its state stay as they were', 0.4, async function () {
  await runApp(Z + 'fine/script.js');
  const got = await filedGaps('fine', 0);
  const f = fieldOf('fine');
  const j = jsonOf('fine');
  return (!!got && !!f && f.hash === hashOf(Z + 'fine/script.js', N.node.run) && !!j && j.spec.title === 'keepme') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script with no test/script.json gets one holding only cognitive', 0.4, async function () {
  await runApp(Z + 'bare/script.js');
  const got = await filedGaps('bare', 2);
  const j = jsonOf('bare');
  return (!!got && !!j && JSON.stringify(Object.keys(j)) === '["cognitive"]') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
const rowsFor = async function (name) {
  const of = { script: Z + name + '/script.js', suite: JOBFILE, text: '' };
  const r = await door('spirit.app.testicle.testicle.search', of);
  const out = [];
  for (const i of ((r.body && r.body.items) || [])) {
    const h = await door('spirit.app.testicle.testicle.search', Object.assign({ test: String(i.key).split('|')[2] }, of));
    ((h.body && h.body.items) || []).forEach(function (x) { let row = null; try { row = JSON.parse(x.label); } catch (e) { row = null; } if (row && row.current) out.push(row); });
  }
  return out;
};
const reported = async function (name) {
  await until(async function () { return (await rowsFor(name)).length > 0; }, 15000);
  return rowsFor(name);
};
let TITLE = '';
test.run('a judged script is reported to testicle: one current row with the job file as its suite and a test title, failed when gaps were found', 0.8, async function () {
  const rows = await reported('stale');
  if (rows.length !== 1) return false;
  TITLE = String(rows[0].test || '');
  return (TITLE !== '' && rows[0].verified === false) || false;
}, test.limit.slow, { why: 'the report is waited for' });
test.run('a script with no gaps is reported passed, under the same test title, with the time the examination took', 0.8, async function () {
  const rows = await reported('fine');
  return (TITLE !== '' && rows.length === 1 && rows[0].test === TITLE && rows[0].verified === true && Number(rows[0].ms) > 0) || false;
}, test.limit.slow, { why: 'the report is waited for' });
test.run('the severity reported is the average of the top 3 severities of the cognitive object\'s gaps: 0.9, 0.6 and 0.3 of the newest judgement is 0.6, whatever the object held before', 0.8, async function () {
  await runApp(Z + 'batches/script.js');
  const got = await filedGaps('batches', 4);
  const rows = await reported('batches');
  return (!!got && rows.length === 1 && Math.abs(Number(rows[0].severity) - 0.6) < 0.001) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a sentence the model repeats is filed once, with the severity, confidence and quote of its higher-severity entry', 0.4, async function () {
  await runApp(Z + 'repeat/script.js');
  const got = await filedGaps('repeat', 1);
  const f = fieldOf('repeat');
  return (!!got && !!f && JSON.stringify(f.gaps[0]) === JSON.stringify({ sentence: 'gapword: said twice', severity: 0.8, confidence: 0.2, quote: 'DOC' })) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a sentence the model repeats at the same severity keeps the first entry\'s confidence and quote', 0.4, async function () {
  await runApp(Z + 'tie/script.js');
  const got = await filedGaps('tie', 1);
  const f = fieldOf('tie');
  return (!!got && !!f && f.gaps[0].confidence === 0.3 && f.gaps[0].quote === 'var marker') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a gap whose quote is empty or missing is still filed: the quote is a reference the model is asked for, and no gap is dropped for it (Andy: validating a gap always takes cognition)', 0.4, async function () {
  await runApp(Z + 'noquote/script.js');
  const got = await filedGaps('noquote', 3);
  return !!got || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('the gaps are filed sorted by confidence, the surest first, and gaps of the same confidence keep the order the model gave', 0.4, async function () {
  await runApp(Z + 'sorted/script.js');
  const got = await filedGaps('sorted', 4);
  const f = fieldOf('sorted');
  const said = f ? f.gaps.map(function (g) { return g.sentence; }) : [];
  return (!!got && JSON.stringify(said) === JSON.stringify(['gapword: high first', 'gapword: high second', 'gapword: middle', 'gapword: low'])) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a run filed by complain has its gaps sorted by confidence as well', 0.4, async function () {
  const answer = REPLY('answered', JSON.stringify({ gaps: [{ sentence: 'gapword: weak', severity: 0.5, confidence: 0.2, quote: 'q' }, { sentence: 'gapword: sure', severity: 0.5, confidence: 0.8, quote: 'q' }] }));
  const r = await door(APP + '.complain', { script: Z + 'direct/script.js', answer: answer });
  const f = fieldOf('direct');
  return (r.ok && !!f && f.gaps.length === 2 && f.gaps[0].sentence === 'gapword: sure' && f.gaps[1].sentence === 'gapword: weak') || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('a gap whose quote is found in none of the script, its test and its spec is still filed: the job does not match quotes', 0.4, async function () {
  await runApp(Z + 'invent/script.js');
  const got = await filedGaps('invent', 2);
  const f = fieldOf('invent');
  return (!!got && !!f && f.gaps.some(function (g) { return g.quote === 'zzqqxx found in no file'; })) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('two gaps with the same confidence are both filed: only the range 0 to 1 is checked of a confidence', 0.4, async function () {
  await runApp(Z + 'sameconf/script.js');
  const got = await filedGaps('sameconf', 2);
  return !!got || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('an answer with a confidence outside 0 to 1 files no judgement: the cognitive object stays as it was and holds the failure beside it, attempt with the script, the time, state failed and the reason', 0.4, async function () {
  const before = runsText('badconf');
  await runApp(Z + 'badconf/script.js');
  const asked = await until(function () { return askedAbout('DOCbadconf').length >= 1; }, 30000);
  await until(function () { return Promise.resolve(failedWith('badconf', Z + 'badconf/script.js')); }, 30000);
  return (!!asked && before !== null && runsText('badconf') === before && failedWith('badconf', Z + 'badconf/script.js')) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('an answer with a gap that has no confidence files no judgement: the cognitive object stays as it was and its attempt holds the failure with its reason', 0.4, async function () {
  const before = runsText('noconf');
  await runApp(Z + 'noconf/script.js');
  const asked = await until(function () { return askedAbout('DOCnoconf').length >= 1; }, 30000);
  await until(function () { return Promise.resolve(failedWith('noconf', Z + 'noconf/script.js')); }, 30000);
  return (!!asked && before !== null && runsText('noconf') === before && failedWith('noconf', Z + 'noconf/script.js')) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('an answer that is no JSON files no judgement: the cognitive object stays as it was and its attempt holds the failure with its reason', 0.4, async function () {
  const before = runsText('badjson');
  await runApp(Z + 'badjson/script.js');
  const asked = await until(function () { return askedAbout('DOCbadjson').length >= 1; }, 30000);
  await until(function () { return Promise.resolve(failedWith('badjson', Z + 'badjson/script.js')); }, 30000);
  return (!!asked && before !== null && runsText('badjson') === before && failedWith('badjson', Z + 'badjson/script.js')) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('an answer whose severity is outside 0 to 1 files no judgement: the cognitive object stays as it was and its attempt holds the failure with its reason', 0.4, async function () {
  const before = runsText('badrange');
  await runApp(Z + 'badrange/script.js');
  const asked = await until(function () { return askedAbout('DOCbadrange').length >= 1; }, 30000);
  await until(function () { return Promise.resolve(failedWith('badrange', Z + 'badrange/script.js')); }, 30000);
  return (!!asked && before !== null && runsText('badrange') === before && failedWith('badrange', Z + 'badrange/script.js')) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script whose agent run fails keeps its cognitive object as it was and its attempt holds the failure with its reason', 0.4, async function () {
  const before = runsText('failing');
  await runApp(Z + 'failing/script.js');
  const asked = await until(function () { return askedAbout('DOCfailing').length >= 1; }, 30000);
  await until(function () { return Promise.resolve(failedWith('failing', Z + 'failing/script.js')); }, 30000);
  return (!!asked && before !== null && runsText('failing') === before && failedWith('failing', Z + 'failing/script.js')) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('while the model has not answered, nothing is in the test/script.json: no note that it was asked, the file is as it was; the answer then files the run', 0.4, async function () {
  const before = fileOf('slow');
  STAND.hold = true;
  await runApp(Z + 'slow/script.js');
  const asked = await until(function () { return askedAbout('DOCslow').length >= 1; }, 30000);
  const waiting = fileOf('slow');
  STAND.hold = false;
  STAND.release();
  const filed = await filedGaps('slow', 0);
  return (!!asked && before !== null && waiting === before && !!filed && (jsonOf('slow')[FIELD] || {}).attempt === undefined) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a script whose test/script.json cannot be written does not stop the app: a script run after it is still filed', 0.4, async function () {
  await runApp(Z + 'locked/script.js');
  await until(function () { return askedAbout('DOClocked').length >= 1; }, 30000);
  await quiet();
  P.plant(ZREL('stale', STATE), JSON.stringify({ spec: { segment: 'keepme', title: 'keepme', paragraph: 'p' } }));
  await runApp(Z + 'stale/script.js');
  return !!(await filedGaps('stale', 2)) || false;
}, test.limit.slow, { why: 'two agent runs are waited for' });

const REPLY = function (mode, text) { return { head: { job: JOBFILE, model: 'm-doc', provider: 'p', mode: mode, why: mode === 'answered' ? '' : 'busy', startTime: Date.UTC(2026, 11, 8, 10, 0, 0), executionTime: 5, tokensIn: 1, tokensOut: 1 }, reply: text }; };
test.run('complain with an answered reply of valid JSON files the cognitive object: the job id, the hash, the reply\'s head as it came, and the gaps with their confidence and quote', 0.4, async function () {
  const reply = REPLY('answered', JSON.stringify({ gaps: [{ sentence: 'directword', severity: 0.5, confidence: 0.6, quote: 'DOCdirect' }] }));
  const r = await door(APP + '.complain', { script: Z + 'direct/script.js', answer: reply });
  const f = fieldOf('direct');
  return (r.ok && !!f && f.gaps.length === 1 && JSON.stringify(f.gaps[0]) === JSON.stringify({ sentence: 'directword', severity: 0.5, confidence: 0.6, quote: 'DOCdirect' }) &&
    f.hash === hashOf(Z + 'direct/script.js', N.node.run) && JSON.stringify(f.head) === JSON.stringify(reply.head)) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('a cognitive object filed by complain holds no prompt field either', 0.4, function () {
  const f = fieldOf('direct');
  return (!!f && typeof f.hash === 'string' && !('prompt' in f)) || false;
}, test.limit.quick);
test.run('a cognitive object filed by complain holds the job id, hash, head and gaps, in that order and nothing else', 0.4, function () {
  const b = fieldOf('direct');
  return (!!b && b.job === APP && JSON.stringify(Object.keys(b)) === '["job","hash","head","gaps"]') || false;
}, test.limit.quick);
test.run('complain with an old-style answer, plain words and no JSON, files no judgement and notes the failure', 0.4, async function () {
  const before = runsText('direct');
  await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('answered', 'the doc says three rows') });
  return (before !== null && runsText('direct') === before && failedWith('direct', Z + 'direct/script.js')) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('complain with a not answered reply files no judgement and notes the failure: the cognitive object stays as it was', 0.4, async function () {
  const before = runsText('direct');
  const r = await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('not answered', '') });
  return (r.ok && before !== null && runsText('direct') === before && failedWith('direct', Z + 'direct/script.js')) || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('complain refuses a script that is no script, naming nothing written', 0.4, async function () {
  const r = await door(APP + '.complain', { script: Z + 'direct/script.md', answer: REPLY('answered', JSON.stringify({ gaps: [] })) });
  return (!r.ok && fileOf('direct', 'test/script.md') === 'DOCdirect') || false;
}, test.limit.long, { why: 'a node is asked' });
test.run('complain files nothing into a script.json that is no scriptJson, a fact with reds as a word: the file stays as it was', 0.4, async function () {
  const file = path.join(ZRUN(N.node.run), 'direct', STATE);
  const was = fs.readFileSync(file, 'utf8');
  const held = JSON.parse(was);
  held.fact = { reds: 'many' };
  const planted = JSON.stringify(held, null, 2) + '\n';
  P.plant(ZREL('direct', STATE), planted);
  await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('answered', JSON.stringify({ gaps: [{ sentence: 'plantedword', severity: 0.5, confidence: 0.5, quote: 'DOCdirect' }] })) });
  const after = fs.readFileSync(file, 'utf8');
  P.plant(ZREL('direct', STATE), was);
  return after === planted;
}, test.limit.long, { why: 'a node is asked' });
test.run('a script holds only its newest judgement: after more of them the older ones are gone, one object (Andy: ONE object cognitive)', 0.4, async function () {
  const spec = path.join(ZRUN(N.node.run), 'direct', 'test', 'script.md');
  for (let k = 1; k <= 5; k += 1) {
    P.plant(ZREL('direct', 'test/script.md'), 'DOCdirect text ' + k);
    await door(APP + '.complain', { script: Z + 'direct/script.js', answer: REPLY('answered', JSON.stringify({ gaps: [{ sentence: 'capword' + k, severity: 0.5, confidence: 0.5, quote: 'DOCdirect' }] })) });
  }
  P.plant(ZREL('direct', 'test/script.md'), 'DOCdirect');
  const f = fieldOf('direct');
  return (!!f && f.gaps.length === 1 && f.gaps[0].sentence === 'capword5') || false;
}, test.limit.long, { why: 'a node is asked five times' });
test.run('a failed judging leaves no row in testicle, so the script stays due', 0.8, async function () {
  const before = askedAbout('DOCfailing').length;
  const tried = attemptOf('failing');
  await runApp(Z + 'failing/script.js');
  const asked = await until(function () { return askedAbout('DOCfailing').length > before; }, 30000);
  await until(function () { return Promise.resolve(attemptOf('failing') !== tried); }, 30000);
  return (!!asked && TITLE !== '' && (await rowsFor('failing')).length === 0) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
const productionScripts = function (dir) {
  let out = [];
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (d) {
    const full = path.join(dir, d.name);
    if (d.isDirectory()) { if (d.name !== 'test') out = out.concat(productionScripts(full)); }
    else if (d.name === 'script.js') out.push(path.relative(N.node.run, full).split(path.sep).join('/'));
  });
  return out;
};
const OWED = ['changed', 'oldshape', 'filed', 'zzlast'].map(function (n) { return Z + n + '/script.js'; });
test.run('run with an empty script judges the scripts testicle has no current row of the job for, one agent run at a time, never two together', 0.6, async function () {
  if (!TITLE) return false;
  const others = productionScripts(path.join(N.node.run, 'spirit', 'app', 'testicle')).filter(function (s) { return OWED.indexOf(s) === -1; });
  for (const s of others) await door('spirit.app.testicle.testicle.result', { script: s, suite: JOBFILE, test: TITLE, verified: true, severity: 0 });
  STAND.maxInFlight = 0;
  await runApp('');
  const several = await until(function () { return askedAbout('DOCchanged').length >= 1; }, 60000);
  await until(function () { return Promise.resolve(askedAbout('DOCzzlast').length >= 1 && STAND.inFlight === 0); }, 60000);
  return (!!several && STAND.maxInFlight === 1) || false;
}, test.limit.slow, { why: 'the app runs over the scripts of the tree' });
test.run('run with an empty script asks the model nothing for a script testicle holds a current row of the job for', 0.6, function () {
  return (askedAbout('DOCchanged').length >= 1 && askedAbout('DOCjudged').length === 0 && askedAbout('DOCy00').length === 0) || false;
}, test.limit.quick);
test.run('run with an empty script takes its scripts from testicle, not from the files: one whose test/script.json is up to date but has no row in testicle is judged', 0.6, async function () {
  return !!(await until(function () { return askedAbout('DOCfiled').length >= 1; }, 60000)) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('run with an empty script judges again a script whose hash is stale: the new judgement replaces the object and the old gap is gone', 0.4, async function () {
  const got = await filedGaps('changed', 2);
  const f = fieldOf('changed');
  return (!!got && !!f && f.hash === hashOf(Z + 'changed/script.js', N.node.run) && f.gaps[0].sentence !== 'an old gap') || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('run with an empty script files nothing into a script.json holding an old gaps root, which scriptJson does not hold: the file stays as it was, for the user to clear', 0.4, async function () {
  await until(function () { return Promise.resolve(askedAbout('DOCzzlast').length >= 1 && STAND.inFlight === 0); }, 60000);
  const j = jsonOf('oldshape');
  return (!!j && !!j.gaps && Object.keys(j).length === 1 && fieldOf('oldshape') === undefined && JSON.stringify(j.gaps[OLDFIELD].gaps) === JSON.stringify([{ sentence: 'an old-shape gap', severity: 0.5 }])) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('scripts already judged do not use up the search answer: one that sorts after sixty judged ones is asked in the same run', 0.6, async function () {
  return !!(await until(function () { return askedAbout('DOCzzlast').length >= 1; }, 60000)) || false;
}, test.limit.slow, { why: 'the app runs over the scripts of the tree' });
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
  await until(function () { return Promise.resolve(heard.text.length > 0); }, 5000);
  const size = function (f) { try { return fs.statSync(path.join(ZRUN(N.node.run), 'repeat', f)).size; } catch (e) { return -1; } };
  const total = size('script.js') + size('test/script.js') + size('test/script.md');
  await runApp(Z + 'repeat/script.js');
  const said = await until(function () { return new RegExp('\\b' + total + ' bytes').test(heard.text); }, 30000);
  heard.stop();
  return (total > 0 && !!said) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a batch of several scripts says "estimating" before its first script is finished, and after each finished script says about how long the whole batch has left, as a number with its unit', 0.4, async function () {
  const stamp = 'var changed = ' + Date.now() + ';\n';
  ['y00', 'y01', 'y02'].forEach(function (n) { P.plant(ZREL(n, 'script.js'), fs.readFileSync(path.join(ZRUN(N.node.run), n, 'script.js'), 'utf8') + stamp); });
  for (const n of ['y00', 'y01', 'y02']) await served(ZREL(n, 'script.js'), stamp);
  const heard = listen();
  await until(function () { return Promise.resolve(heard.text.length > 0); }, 5000);
  await runApp('');
  const left = await until(function () { return /\d+ ?(s|sec|min|h)\b[^"]{0,40}left/.test(heard.text); }, 90000);
  const early = /estimating/.test(heard.text);
  heard.stop();
  return (!!left && early) || false;
}, test.limit.slow, { why: 'the app runs over the scripts of the tree' });
test.run('an answer the app\'s own callback refuses reaches the job all the same: within seconds, not its ten minute wait, the test/script.json holds the failure with its reason', 0.8, async function () {
  P.plant(ZREL('refused', 'script.js'), "'use strict';\nmodule.exports = {};\n");
  P.plant(ZREL('refused', 'test/script.js'), "'use strict';\n");
  P.plant(ZREL('refused', 'test/script.md'), 'DOCrefused MARKGAPS');
  await runApp(Z + 'refused/script.js');
  const noted = await until(function () { return failedWith('refused', Z + 'refused/script.js'); }, 30000);
  return (!!noted && askedAbout('DOCrefused').length === 1 && !(fieldOf('refused') && fieldOf('refused').hash) && (await rowsFor('refused')).length === 0) || false;
}, test.limit.long, { why: 'the agent run and its refused callback are waited for' });
test.run('the general test of the cognitive rows is gone: the job reports its own findings', 0.6, function () {
  return !has('spirit/testicle/test/any/cognitiveRules/script.js');
}, test.limit.quick);
test.run('spirit.job.cancel of the job ends its loop: after the cancel the model is asked for at most one more of four scripts owed, a request already out answering', 0.8, async function () {
  const owed = OWED.slice();
  const again = '// changed again ' + Date.now() + '\n';
  owed.forEach(function (rel) { P.plant(rel, fs.readFileSync(path.join(N.node.run, rel), 'utf8') + again); });
  for (const rel of owed) await served(rel, again);
  await quiet();
  const marks = ['DOCchanged', 'DOColdshape', 'DOCfiled', 'DOCzzlast'];
  const before = marks.map(function (m) { return askedAbout(m).length; });
  await runApp('');
  const begun = await until(function () { return marks.some(function (m, i) { return askedAbout(m).length > before[i]; }); }, 60000);
  if (!begun) return false;
  await door('spirit.job.cancel', { id: APP });
  const seen = function () { return marks.filter(function (m, i) { return askedAbout(m).length > before[i]; }).length; };
  const atCancel = seen();
  const more = await until(function () { return Promise.resolve(seen() > atCancel + 1 || seen() >= 4); }, 20000);
  return (atCancel >= 1 && !more && seen() <= atCancel + 1 && seen() < 4) || false;
}, test.limit.long, { why: 'it starts a batch, cancels it after the first request and waits to see whether more are asked' });
test.run('on a node where testicle runs and nobody switched the gaps job on, pressing its Run is answered, not refused as an app that runs no server (Andy: the Run button answered "no app by that name runs a server here")', 0.9, async function () {
  const rel = SPIRIT.statePath(SPIRIT.slashedPath(APP)) + '/node.json';
  const abs = path.join(N.node.run, ...rel.split('/'));
  const was = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null;
  P.remove(rel);
  if (!(await N.node.restart())) return false;
  let r = null;
  try {
    const x = await fetch(N.node.base + '/spirit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ call: APP + '.run', args: {} }) });
    r = { status: x.status, body: await x.json().catch(function () { return {}; }) };
  } catch (e) { r = null; }
  if (was !== null) P.plant(rel, was);
  await N.node.restart();
  await providedNode({ servers: ['spirit.app.agent', 'spirit.app.testicle', APP] });
  return (!!r && r.status === 200 && !(r.body && r.body.code === 'app-not-served')) || false;
}, test.limit.long, { why: 'it restarts the node with the gaps job never switched on, presses Run, and restarts it as it was' });
const etasIn = function (text) { const out = []; const re = /"eta"\s*:\s*(\d+(?:\.\d+)?)/g; let m; while ((m = re.exec(text))) out.push(Number(m[1])); return out; };
const plantOne = function (name, md, earlier) {
  P.plant(ZREL(name, 'script.js'), "'use strict';\nmodule.exports = {};\n");
  P.plant(ZREL(name, 'test/script.js'), "'use strict';\n");
  P.plant(ZREL(name, 'test/script.md'), md);
  if (earlier) P.plant(ZREL(name, 'test/script.json'), JSON.stringify({ [FIELD]: { job: APP, hash: 'h', head: Object.assign({}, HEADOK, { executionTime: earlier }), gaps: [] } }));
};
test.run('a run over scripts none of which was ever judged sends no eta: no time to go by, nothing is guessed', 0.6, async function () {
  plantOne('etanone', 'DOCetanone MARKSLOW', 0);
  const heard = listen();
  await until(function () { return Promise.resolve(heard.text.length > 0); }, 5000);
  const mark = heard.text.length;
  await runApp(Z + 'etanone/script.js');
  const done = await until(function () { return /etanone\/script\.js[^"]{0,20}nothing wrong/.test(heard.text); }, 40000);
  heard.stop();
  return (!!done && etasIn(heard.text.slice(mark)).length === 0) || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
test.run('a run of three scripts tells no eta before its first script is done, then an eta figured from this run alone: at least one, never below zero, at most 3 s for every script of the run', 0.9, async function () {
  ['etaa', 'etab', 'etac'].forEach(function (n) { plantOne(n, 'DOC' + n + ' MARKSLOW', 0); });
  const heard = listen();
  await until(function () { return Promise.resolve(heard.text.length > 0); }, 5000);
  const mark = heard.text.length;
  await runApp('');
  const done = await until(function () { return ['etaa', 'etab', 'etac'].every(function (n) { return new RegExp(n + '\\/script\\.js[^"]{0,20}nothing wrong').test(heard.text.slice(mark)); }); }, 60000);
  heard.stop();
  const said = heard.text.slice(mark);
  const of = /\(1 of (\d+)\)/.exec(said);
  const total = of ? Number(of[1]) : 0;
  const first = said.search(/nothing wrong|answered by/);
  const before = first === -1 ? [] : etasIn(said.slice(0, first));
  const after = first === -1 ? [] : etasIn(said.slice(first));
  return (!!done && total >= 3 && before.length === 0 && after.length >= 1 && after.every(function (x) { return x >= 0 && x <= total * 3000; })) || false;
}, test.limit.long, { why: 'the agent runs over three scripts' });
test.run('when a run is over the job tells its end: the stream carries the state end for the gaps job, so the status tab and the icons drop it', 0.9, async function () {
  plantOne('etaend', 'DOCetaend MARKFINE', 0);
  const heard = listen();
  await until(function () { return Promise.resolve(heard.text.length > 0); }, 5000);
  const mark = heard.text.length;
  await runApp(Z + 'etaend/script.js');
  const ended = await until(function () { return /"id":"spirit\.app\.testicle\.cognitive\.job\.gaps"[^\n]*"state":"end"|"state":"end"[^\n]*"id":"spirit\.app\.testicle\.cognitive\.job\.gaps"/.test(heard.text.slice(mark)); }, 60000);
  heard.stop();
  return !!ended || false;
}, test.limit.slow, { why: 'the agent run is waited for' });
