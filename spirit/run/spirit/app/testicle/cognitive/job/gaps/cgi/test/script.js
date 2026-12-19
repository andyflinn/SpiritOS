'use strict';


const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const os = require('os');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const APP = path.join(spirit.runRoot, 'spirit/app/testicle/cognitive/job/gaps');
const code = function () { return fs.readFileSync(path.join(spirit.runRoot, 'spirit/app/testicle/cognitive/job/gaps/cgi/script.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\'"])\/\/.*$/gm, '$1'); };

test.run('it serves the verbs the app declares, run and complain, and no other', 0.4, function () {
  const served = /appServer\.serve\((?:module\.exports = )?\{([\s\S]*)\}\);/.exec(code());
  if (!served) return false;
  const names = (served[1].match(/^\s{2}([a-z]+): \{/gm) || []).map(function (l) { return l.replace(/[\s:{]/g, ''); });
  const declared = require(path.join(APP, 'script.js')).verbs;
  return (JSON.stringify(names) === JSON.stringify(declared)) || false;
}, test.limit.quick);
test.run('it hands the agent the job file the app holds, and the callback is its own complain', 0.4, function () {
  const own = code();
  return (own.indexOf("'/cognitive/job/gaps.json'") !== -1 && fs.existsSync(path.join(APP, 'cognitive', 'job', 'gaps.json')) && /APP \+ '\.complain'/.test(own)) || false;
}, test.limit.quick);
test.run('it keeps no store of its own: no database and no file of its own is opened but the state.json of a script and the facts copy in its temp folder', 0.4, function () {
  const own = code();
  const writes = own.match(/writeFileSync\([^,]*,/g) || [];
  return (!/node:sqlite|DatabaseSync/.test(own) && writes.length > 0 && writes.every(function (w) { return w === 'writeFileSync(here.file,' || w === 'writeFileSync(file,'; })) || false;
}, test.limit.quick);
test.run('its time left is written with spirit.formatTime and it keeps no time formatter of its own', 0.4, function () {
  const own = code();
  return (/\bformatTime\(/.test(own) && !/\blasting\b/.test(own)) || false;
}, test.limit.quick);

const filesUnder = function (dir) {
  const out = [];
  const walk = function (d) { fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else out.push(p); }); };
  try { walk(dir); } catch (e) {  }
  return out.sort();
};
const standIn = function (answer, plant) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'zzgaps-'));
  const root = path.join(base, 'run');
  const home = path.join(base, 'temp');
  const dir = path.join(root, 'spirit', 'zzjob');
  fs.mkdirSync(path.join(dir, 'test'), { recursive: true });
  fs.mkdirSync(home, { recursive: true });
  fs.writeFileSync(path.join(dir, 'script.js'), 'module.exports = 1;\n');
  fs.writeFileSync(path.join(dir, 'test', 'script.js'), 'x\n');
  fs.writeFileSync(path.join(dir, 'test', 'script.md'), 'spec\n');
  fs.writeFileSync(path.join(dir, 'test', 'script.json'), JSON.stringify({ spec: { title: 'zz' }, cognitive: { job: 'older', gaps: [{ sentence: 'old judgement' }] } }));
  const before = filesUnder(root);
  const heard = { asked: null, verbs: null, published: [], leftover: null };
  const left = path.join(root, 'spirit', 'state', 'app', 'testicle', 'cognitive', 'job', 'gaps', 'facts', 'zzleft.json');
  if (plant) { fs.mkdirSync(path.dirname(left), { recursive: true }); fs.writeFileSync(left, '{}\n'); }
  const spiritStub = {
    requireScript: function (name) {
      if (name === 'spirit/server/app/script.js') return { serve: function (v) { heard.verbs = v; }, publish: function (m) { heard.published.push(m); }, leave: function () { return Promise.resolve(); } };
      if (name === 'spirit/app/agent/script.js') return { 'job.run': function (args) {
        const rule = SPIRIT.requireScript('spirit/type/string/file/script.js');
        for (let i = 0; i < args.files.length; i += 1) { try { rule.isValid(args.files[i].file); } catch (e) { return Promise.reject(new Error('files[' + i + '].file must be ' + e.message)); } }
        const files = {};
        args.files.forEach(function (x) { const p = path.isAbsolute(x.file) ? x.file : path.join(root, x.file); files[x.word] = { file: x.file, path: p, exists: fs.existsSync(p), text: fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '' }; });
        heard.leftover = fs.existsSync(left);
        heard.asked = { words: args.files.map(function (x) { return x.word; }), files: files };
        setTimeout(function () { heard.verbs.complain.handler({ script: 'spirit/zzjob/script.js', answer: answer }); }, 50);
        return Promise.resolve({});
      } };
      if (name === 'spirit/app/testicle/script.js') return { preferences: function () { return Promise.resolve({ preferences: { scriptJson: true } }); }, 'testicle.result': function () { return Promise.resolve({}); }, 'testicle.search': function () { return Promise.resolve({ items: [], more: false }); } };
      if (name === 'spirit/job/script.js') return { get: function () { return { body: { job: { status: 'running', log: [] } } }; } };
      if (name === 'spirit/path/script.js') return SPIRIT.requireScript('spirit/path/script.js');
      if (name === 'spirit/type/object/scriptJson/script.js') return { isValid: function () { return true; } };
      if (name === 'spirit/app/testicle/cognitive/job/gaps/judgedHash/script.js') return { judgedHash: function () { return 'h'; } };
      if (name === 'spirit/tempFolder/script.js') { const f = function (route) { const p = path.join(home, route); fs.rmSync(p, { recursive: true, force: true }); fs.mkdirSync(p, { recursive: true }); return p; }; f.tempFolder = f; f.path = function (route) { return path.join(home, route); }; return f; }
      return {};
    },
    runRoot: root,
    callOutcome: function (x) { return Promise.resolve(x); },
    formatTime: function (ms) { return String(ms); },
    eventStream: { subscribe: function () {} },
  };
  const own = path.join(root, 'spirit', 'app', 'testicle', 'cognitive', 'job', 'gaps', 'cgi');
  const fakeRequire = function (name) { return /script\.js$/.test(name) ? {} : require(name); };
  const source = path.join(spirit.runRoot, 'spirit/app/testicle/cognitive/job/gaps/cgi/script.js');
  const run = require('vm').compileFunction(fs.readFileSync(source, 'utf8'), ['require', 'module', '__dirname', 'spirit', 'setImmediate'], { filename: source });
  const mod = { exports: {} };
  run(fakeRequire, mod, own, spiritStub, setImmediate);
  return { base: base, root: root, home: home, dir: dir, before: before, heard: heard, mod: mod };
};
const finished = function (w, ms) {
  return new Promise(function (resolve) {
    const t0 = Date.now();
    const said = function (states) { return w.heard.published.some(function (m) { return m && m.job && states.indexOf(m.job.state) !== -1; }); };
    const look = function () { if (said(['done', 'failed']) && said(['end'])) return resolve(true); if (Date.now() - t0 > ms) return resolve(false); setTimeout(look, 50); };
    look();
  });
};
const ANSWER = { head: { model: 'zz', startTime: Date.now(), executionTime: 5 }, reply: JSON.stringify({ gaps: [{ sentence: 'zz gap', severity: 0.5, confidence: 0.5, quote: '' }] }) };
test.run('the job hands the model the facts of the script as a fourth file, its test/script.json without the cognitive section, and the facts copy lies under spirit/state, which git ignores, and the file rule of the agent app holds for all four while the model reads it', 0.9, async function () {
  const w = standIn(ANSWER);
  w.mod.exports.run.handler({ script: 'spirit/zzjob/script.js' });
  const done = await finished(w, 15000);
  const a = w.heard.asked;
  const f = a && a.files.facts;
  let ok = !!done && !!a && JSON.stringify(a.words) === JSON.stringify(['script', 'test', 'doc', 'facts']) && !!f && f.exists && !/cognitive/.test(f.text) && /zz spec|"zz"/.test(f.text) && path.relative(w.root, f.path).split(path.sep).slice(0, 2).join('/') === 'spirit/state';
  fs.rmSync(w.base, { recursive: true, force: true });
  return ok || false;
}, test.limit.slow, { why: 'it runs the job with a stand-in agent that reads the files it is given' });
test.run('after a run of the job that ends in an answer, the checkout holds no file of the job but the script\'s own script.json, and its temp folder holds no file', 0.9, async function () {
  const w = standIn(ANSWER);
  w.mod.exports.run.handler({ script: 'spirit/zzjob/script.js' });
  const done = await finished(w, 15000);
  const after = filesUnder(w.root);
  const kept = JSON.stringify(after) === JSON.stringify(w.before);
  const left = filesUnder(path.join(w.root, 'spirit', 'state'));
  fs.rmSync(w.base, { recursive: true, force: true });
  return (!!done && kept && left.length === 0) || false;
}, test.limit.slow, { why: 'it runs the job with a stand-in agent and lists the files after' });
test.run('after a run of the job whose answer is refused, the checkout holds no file of the job but the script\'s own script.json, and its temp folder holds no file', 0.9, async function () {
  const w = standIn({ head: { mode: 'not answered', why: 'zz refused' } });
  w.mod.exports.run.handler({ script: 'spirit/zzjob/script.js' });
  const done = await finished(w, 15000);
  const after = filesUnder(w.root);
  const kept = JSON.stringify(after) === JSON.stringify(w.before);
  const left = filesUnder(path.join(w.root, 'spirit', 'state'));
  fs.rmSync(w.base, { recursive: true, force: true });
  return (!!done && kept && left.length === 0) || false;
}, test.limit.slow, { why: 'it runs the job with a stand-in agent that refuses and lists the files after' });
test.run('a file left in the facts temp folder by a dead run is gone when the next run asks its first question', 0.9, async function () {
  const w = standIn(ANSWER, true);
  w.mod.exports.run.handler({ script: 'spirit/zzjob/script.js' });
  const done = await finished(w, 15000);
  const ok = !!done && w.heard.leftover === false;
  fs.rmSync(w.base, { recursive: true, force: true });
  return ok || false;
}, test.limit.slow, { why: 'it plants a file where a dead run left one, runs the job with a stand-in agent and looks at the file when the first question is asked' });
