'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');

const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const S = spirit;
const test = S.requireScript('spirit/testicle/testReport/script.js');

const RULE = S.requireScript('spirit/testicle/test/app/browser/mountRules/script.js');
test.run('it hands out appliesTo, its resource browser, own false (it takes the node its runner hands it), its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);

const HANDED = 'spirit/app/desk/element/desk/script.js';
async function judgedOnHanded(holds) {
  const asked = { evaluate: 0, keys: [] };
  const page = { evaluate: function () { asked.evaluate += 1; return Promise.resolve(holds); } };
  const said = {};
  let released = null;
  const done = new Promise(function (r) { released = r; });
  const T = {
    limit: test.limit,
    run: function (title, severity, body) { const v = body(); said[title] = v === true; },
    forScript: function (rel, fn) { fn(); },
    hold: function () {  },
    release: function () { released(); },
    after: function () {  }
  };
  const tools = {
    test: T,
    files: function () { return { all: [HANDED], scripts: [HANDED] }; },
    shared: function (key) { asked.keys.push(key); return Promise.resolve({ stage: 'mounted', fail: false, debugStatus: 200, report: { state: 'mounted' }, page: page }); }
  };
  RULE.checks(HANDED, tools);
  let over = false;
  done.then(function () { over = true; });
  const ended = !!(await S.requireScript('spirit/testicle/headLessChrome/script.js').until(function () { return Promise.resolve(over); }, 60000));
  return { ended: ended, asked: asked, said: said };
}
const HELD_TITLE = 'mounted alone with its app\'s server on, it loaded its own app\'s script.js and client/script.js';
test.run('handed a load shared by the runner, it judges the script on that load: asked for the shared page of the script, the page holding its app\'s script.js and client/script.js, it is green', 0.4, async function () {
  const r = await judgedOnHanded(['verbs', 'client']);
  return (r.ended && r.asked.keys.indexOf('page:' + HANDED) !== -1 && r.asked.evaluate > 0 && r.said[HELD_TITLE] === true) || false;
}, test.limit.slow, { why: 'it waits on the rule\'s judgement of a handed page' });
test.run('handed a load shared by the runner whose page holds neither its app\'s script.js nor client/script.js, it is red', 0.4, async function () {
  const r = await judgedOnHanded([]);
  return (r.ended && r.asked.evaluate > 0 && r.said[HELD_TITLE] === false) || false;
}, test.limit.slow, { why: 'it waits on the rule\'s judgement of a handed page' });

const ELEMENTS = ['spirit/app/testicle/element/script.js', 'spirit/app/desk/element/appHeader/script.js', 'spirit/app/desk/element/script.js',
  'spirit/app/desk/element/desk/script.js', 'spirit/app/desk/element/deskDetails/script.js', 'spirit/app/chat/element/contactLabel/script.js'];
const HANG = 'spirit/app/testicle/zzBrowserHang.js';

const RUNNER = S.requireScript('spirit/testicle/run/browser/script.js');
const CALLED = S.requireScript('spirit/testicle/called/script.js');
const startedNodes = function (R) { return R.started.filter(function (l) { return /spirit\/server\/script\.js/.test(l) && /--port/.test(l); }); };
const startedChromes = function (R) { return R.started.filter(function (l) { return /chrom/i.test(l) && /--headless/.test(l); }); };
const W = { firstAt: 0, endAt: 0, startAt: 0, R: null };
const LABH = S.requireScript('spirit/testicle/headLessChrome/script.js');
const SCR = { node: null, plants: null, run: '', env: '', kept: null };
function gitStatus() { try { return jobRun.output({ command: 'git', args: ['status', '--porcelain', '--untracked-files=all', '--ignored'], cwd: RUN }).split('\n').filter(function (l) { return l && !/spirit\/run\/spirit\/state\/|\/temp\/|node_modules\/|^.. lab\//.test(l); }).sort().join('\n'); } catch (e) { return null; } }
const STATUS_BEFORE = gitStatus();
async function provided() {
  if (SCR.node) return SCR.node.up;
  SCR.node = await LABH.providedNode();
  if (!SCR.node.up || !SCR.node.run) return false;
  SCR.run = SCR.node.run;
  SCR.env = path.join(SCR.run, 'spirit', 'state', 'environment.json');
  SCR.kept = fs.readFileSync(SCR.env, 'utf8');
  SCR.plants = S.requireScript('spirit/testicle/planter/script.js').planter(SCR.run, test);
  return true;
}
test.after(async function () {
  try { if (SCR.plants) SCR.plants.restore(); } catch (e) {  }
});

const HUNG_RULE = 'spirit/testicle/test/app/browser/zzHang/script.js';
const HUNG_BODY = 'function () { return new Promise(function () {}); }';
test.run('a script with one check that never ends is planted, in the provided node\'s tree', 0.2, async function () {
  if (!(await provided())) return false;
  const f = SCR.plants.plant(HANG, ['\'use strict\';', '(function () {', '  function create(container) { var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el); return { destroy: function () { el.remove(); } }; }', '  module.exports = { create: create };', '}());', ''].join('\n'));
  const r = SCR.plants.plant(HUNG_RULE, ['\'use strict\';', 'const HUNG = ' + HUNG_BODY + ';', 'module.exports = { appliesTo: function (s) { return s === ' + JSON.stringify(HANG) + '; }, resource: \'browser\', own: false, stage: 1, forbids: [],', '  checks: function (script, tools) { tools.test.forScript(script, function () { tools.test.run(\'it answers\', 0.5, HUNG, tools.test.limit.quick); }); return Promise.resolve(); } };', ''].join('\n'));
  return (fs.existsSync(f) && fs.existsSync(r)) || false;
}, test.limit.slow, { why: 'it waits for the provided node' });
const SIX = ELEMENTS.slice(0, 2).concat([HANG]).concat(ELEMENTS.slice(2));
function rules() {
  const abs = path.join(SCR.run, ...HUNG_RULE.split('/'));
  delete require.cache[abs];
  return [{ dir: 'spirit/testicle/test/app/browser/mountRules', module: RULE }, { dir: 'spirit/testicle/test/app/browser/zzHang', module: require(abs) }];
}
test.run('the browser runner is called inside this test on six elements with the hung script among them, on the provided node and browser', 0.2, async function () {
  if (!SCR.node || !SCR.node.up) return false;
  const times = {};
  times[require('crypto').createHash('sha256').update(HUNG_BODY).digest('hex').slice(0, 32)] = 60;
  W.startAt = Date.now();
  W.R = CALLED.called(RUNNER.main, SIX, { limit: test.limit, times: times, list: rules(), run: SCR.run });
  W.R.done.then(function () { W.endAt = Date.now(); });
  W.list = SIX;
  const up = ['the shared scratch node comes up', 'the shared Chrome comes up'];
  const said = function () { return W.R.verdicts.filter(function (v) { return up.indexOf(v.title) !== -1; }); };
  await test.waits(W.R.until(function () { return W.R.ended || said().length === up.length; }));
  return (said().length === up.length && said().every(function (v) { return v.pass; })) || false;
}, test.limit.quick);
function judgedInTurn(script) {
  const R = W.R;
  if (!R) return Promise.resolve(false);
  return test.waits(R.until(function () { return R.ended || R.of(script).length > 0; })).then(function () {
    if (script === ELEMENTS[0] && R.of(script).length && !R.ended) W.firstAt = Date.now();
    return R.of(script).length > 0;
  });
}
test.run('the first element is judged while the run still goes', 0.4, async function () {
  return ((await judgedInTurn(ELEMENTS[0])) && W.firstAt > 0) || false;
}, test.limit.quick);
test.run('the second element is judged in its turn', 0.4, async function () {
  return (await judgedInTurn(ELEMENTS[1])) || false;
}, test.limit.quick);
test.run('the hung script is judged red', 0.4, async function () {
  const R = W.R;
  if (!R) return false;
  const red = function () { return R.of(HANG).some(function (v) { return v.cut && !v.pass; }); };
  await test.waits(R.until(function () { return R.ended || red() || R.of(ELEMENTS[2]).length > 0; }));
  return red() || false;
}, test.limit.quick);
test.run('the first of the four elements after the hung script is judged in its turn', 0.4, async function () {
  return (await judgedInTurn(ELEMENTS[2])) || false;
}, test.limit.quick);
test.run('the second of the four elements after the hung script is judged in its turn', 0.4, async function () {
  return (await judgedInTurn(ELEMENTS[3])) || false;
}, test.limit.quick);
test.run('the third of the four elements after the hung script is judged in its turn', 0.4, async function () {
  return (await judgedInTurn(ELEMENTS[4])) || false;
}, test.limit.quick);
test.run('the fourth of the four elements after the hung script is judged in its turn', 0.4, async function () {
  return (await judgedInTurn(ELEMENTS[5])) || false;
}, test.limit.quick);
test.run('the real tree holds no plant after the run: the planted path is not there', 0.4, function () {
  return (!!W.list && !fs.existsSync(path.join(RUN, ...HANG.split('/')))) || false;
}, test.limit.quick);
test.run('the run ends by itself, within four minutes', 0.4, async function () {
  if (!W.R) return false;
  await test.waits(W.R.until(function () { return W.R.ended; }));
  return (W.endAt - W.startAt < 240000) || false;
}, test.limit.quick);
test.run('the whole run starts no node: it takes the one provided', 0.4, function () {
  return (!!W.list && W.R.ended && startedNodes(W.R).length === 0) || false;
}, test.limit.quick);
test.run('the whole run starts no Chrome: it takes the one provided', 0.4, function () {
  return (!!W.list && W.R.ended && startedChromes(W.R).length === 0) || false;
}, test.limit.quick);
test.run('after the run the provided node answers again, its environment.json as it was', 0.4, async function () {
  if (!W.list) return false;
  return (SCR.node.up && fs.readFileSync(SCR.env, 'utf8') === SCR.kept) || false;
}, test.limit.quick);
test.run('no fixed sleep in the browser runner or in the mount rules', 0.4, function () {
  const bad = [];
  ['spirit/testicle/run/browser/script.js', 'spirit/testicle/run/none/script.js', 'spirit/testicle/test/app/browser/mountRules/script.js'].forEach(function (n) {
    const lines = fs.readFileSync(path.join(RUN, n), 'utf8').split('\n');
    lines.forEach(function (l, i) {
      const code = l.replace(/\/\/.*$/, '');
      if (/\bsleep\s*\(\s*\d/.test(code) || /setTimeout\s*\([^,]*,\s*\d+\s*\)/.test(code)) bad.push(i + 1);
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);
test.run('the real tree\'s git status is as it was before this test began', 0.4, function () {
  const now = gitStatus();
  return (STATUS_BEFORE !== null && now === STATUS_BEFORE) || false;
}, test.limit.slow, { why: 'it asks git for the whole tree\'s status' });
