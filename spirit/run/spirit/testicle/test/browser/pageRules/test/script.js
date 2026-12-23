'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const SPIRIT = spirit;

const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');

const RULE = SPIRIT.requireScript('spirit/testicle/test/browser/pageRules/script.js');
test.run('it hands out appliesTo, its resource browser, own false, its forbids and checks', 0.4, function () {
  return (typeof RULE.appliesTo === 'function' && RULE.resource === 'browser' && RULE.own === false && Array.isArray(RULE.forbids) && typeof RULE.checks === 'function') || false;
}, test.limit.quick);

const ELEMENTS = ['spirit/element/busyButton/script.js', 'spirit/element/progressBar/script.js', 'spirit/element/panel/script.js', 'spirit/element/icon/script.js',
  'spirit/element/fieldInput/script.js', 'spirit/element/armingButton/script.js'];
const HANG = 'spirit/element/zzBrowserHang.js';
const RUNNER = SPIRIT.requireScript('spirit/testicle/run/browser/script.js');
const NONE = SPIRIT.requireScript('spirit/testicle/run/none/script.js');

const W = { firstAt: 0, endAt: 0, startAt: 0, R: null };
const CALLED = SPIRIT.requireScript('spirit/testicle/called/script.js');
const startedNodes = function (R) { return R.started.filter(function (l) { return /spirit\/server\/script\.js/.test(l) && /--port/.test(l); }); };
const startedChromes = function (R) { return R.started.filter(function (l) { return /chrom/i.test(l) && /--headless/.test(l); }); };

function rulesOf(run) {
  const was = process.env.SPIRIT_RULE_MODULES;
  process.env.SPIRIT_RULE_MODULES = 'spirit/testicle/test/browser';
  try {
    return NONE.found(run, function (rel) {
      if (rel !== HUNG_RULE) return SPIRIT.requireScript(rel);
      const abs = path.join(run, ...rel.split('/'));
      delete require.cache[abs];
      return require(abs);
    });
  } finally { if (was === undefined) delete process.env.SPIRIT_RULE_MODULES; else process.env.SPIRIT_RULE_MODULES = was; }
}
function called(list, times) {
  return CALLED.called(RUNNER.main, list, { limit: test.limit, times: times, list: rulesOf(SCR.run), run: SCR.run });
}

const LABH = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const http = require('http');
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
  SCR.plants = SPIRIT.requireScript('spirit/testicle/planter/script.js').planter(SCR.run, test);
  return true;
}
test.after(async function () {
  try { if (SCR.plants) SCR.plants.restore(); } catch (e) {  }
});
function plant(rel, text) { return SCR.plants.plant(rel, text); }

const HUNG_RULE = 'spirit/testicle/test/browser/zzHang/script.js';
const HUNG_BODY = 'function () { return new Promise(function () {}); }';
test.run('a script with one check that never ends is planted, in the provided node\'s tree', 0.2, async function () {
  if (!(await provided())) return false;
  const f = plant(HANG, ['\'use strict\';', '(function () {', '  function create(container) { var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el); return { destroy: function () { el.remove(); } }; }', '  module.exports = { create: create };', '}());', ''].join('\n'));
  const r = plant(HUNG_RULE, ['\'use strict\';', 'const HUNG = ' + HUNG_BODY + ';', 'module.exports = { appliesTo: function (s) { return s === ' + JSON.stringify(HANG) + '; }, resource: \'browser\', own: false, stage: 1, forbids: [],', '  checks: function (script, tools) { tools.test.forScript(script, function () { tools.test.run(\'it answers\', 0.5, HUNG, tools.test.limit.quick); }); return Promise.resolve(); } };', ''].join('\n'));
  return (fs.existsSync(f) && fs.existsSync(r)) || false;
}, test.limit.slow, { why: 'it waits for the provided node' });
const SIX = ELEMENTS.slice(0, 2).concat([HANG]).concat(ELEMENTS.slice(2));
test.run('the browser runner is called inside this test on six elements with the hung script among them, on the provided node and browser', 0.2, async function () {
  if (!SCR.node || !SCR.node.up) return false;
  const times = {};
  times[require('crypto').createHash('sha256').update(HUNG_BODY).digest('hex').slice(0, 32)] = 60;
  W.startAt = Date.now();
  W.R = called(SIX, times);
  W.R.done.then(function () { W.endAt = Date.now(); });
  W.list = SIX;
  const up = ['the shared scratch node comes up', 'the shared Chrome comes up'];
  const said = function () { return W.R.verdicts.filter(function (v) { return up.indexOf(v.title) !== -1; }); };
  return test.waits(W.R.until(function () { return W.R.ended || said().length === up.length; })).then(function () {
    return (said().length === up.length && said().every(function (v) { return v.pass; })) || false;
  });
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
test.run('the real tree holds no plant after the run: none of the planted paths is there', 0.4, function () {
  return (!!W.list && [HANG, 'spirit/element/zzBrowserFlag.js', 'spirit/element/zzBrowserLeak.js'].every(function (rel) { return !fs.existsSync(path.join(RUN, ...rel.split('/'))); })) || false;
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
test.run('after the run the provided node answers again, its environment.json as it was', 0.4, function () {
  if (!W.list) return false;
  return (SCR.node.up && fs.readFileSync(SCR.env, 'utf8') === SCR.kept) || false;
}, test.limit.quick);
test.run('the browser runner holds no fixed sleep, nor the page modules it runs', 0.4, function () {
  const bad = [];
  ['spirit/testicle/run/browser/script.js', 'spirit/testicle/run/none/script.js', 'spirit/testicle/test/browser/pageRules/script.js', 'spirit/testicle/test/browser/placeRules/script.js'].forEach(function (n) {
    const lines = fs.readFileSync(path.join(RUN, n), 'utf8').split('\n');
    lines.forEach(function (l, i) {
      const code = l.replace(/\/\/.*$/, '');
      if (/\bsleep\s*\(\s*\d/.test(code) || /setTimeout\s*\([^,]*,\s*\d+\s*\)/.test(code)) bad.push(true);
    });
  });
  return bad.length === 0 || false;
}, test.limit.quick);

function ranOn(rel) {
  const R = called([rel], {});
  return test.waits(R.done).then(function () { return R.verdicts; });
}
function verdictOf(verdicts, title) {
  const v = verdicts.filter(function (x) { return x.title.indexOf(title) !== -1; })[0];
  return !v ? '' : v.pass ? 'green' : 'red';
}
const FLAG = 'spirit/element/zzBrowserFlag.js';
const FLAG_CLIENT = 'spirit/zzflag/client/script.js';
test.run('a change written into a row of true or false fields alone redraws the element that draws it', 0.4, async function () {
  if (!(await provided())) return false;
  plant(FLAG_CLIENT, [
    '\'use strict\';',
    '// planted by spirit/testicle/test/browser/pageRules/test/script.js: a branch client holding one row of one true or false field',
    '(function () {',
    '  var D = typeof require === \'function\' ? require(\'../../script.js\').requireScript(\'spirit/client/script.js\') : window.spirit.client;',
    '  if (!D) return;',
    '  D.makeStore(typeof module !== \'undefined\' && module ? module.exports : {}, \'spirit.zzflag\', function (V) {',
    '    return { flag: function () { return V.get(\'zz/flag\'); }, setFlag: function (v) { V.set(\'zz/flag\', v); }, watchFlag: function (fn) { return V.watch(\'zz/flag\', fn); } };',
    '  });',
    '}());', ''].join('\n'));
  plant(FLAG, [
    '\'use strict\';',
    '// planted by spirit/testicle/test/browser/pageRules/test/script.js: it draws a row that holds one true or false field alone',
    '(function () {',
    '  var S = window.spirit;',
    '  function create(container) {',
    '    return Promise.resolve(S.requireScript(\'' + FLAG_CLIENT + '\')).then(function (C) {',
    '      var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el);',
    '      C.setFlag({ on: false });',
    '      var paint = function () { var r = C.flag(); var t = r && r.on ? \'on\' : \'off\'; if (el.textContent !== t) el.textContent = t; };',
    '      var un = C.watchFlag(paint); paint();',
    '      return { destroy: function () { if (typeof un === \'function\') un(); el.remove(); } };',
    '    });',
    '  }',
    '  module.exports = { create: create };',
    '})();', ''].join('\n'));
  return verdictOf(await ranOn(FLAG), 'a change written into what it watches redraws it') === 'green' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });

const LEAK = 'spirit/element/zzBrowserLeak.js';
const POLLUTE = 'it does not pollute the window namespace: no name of its own lands on the window';
function planted(top, wrapped) {
  const body = [
    '  var S = window.spirit;',
    '  function create(container) { var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el); return { destroy: function () { el.remove(); } }; }',
    '  module.exports = { create: create };'];
  return ['\'use strict\';', '// planted by spirit/testicle/test/browser/pageRules/test/script.js: what it leaves on the window', top]
    .concat(wrapped ? ['(function () {'].concat(body, ['}());']) : ['(function () {'].concat(body, ['}());'])).concat(['']).join('\n');
}
const PAGE_HOLDS = 'the page it is mounted on holds no name on the window but spirit';
async function judged(src, title) {
  if (!(await provided())) return '';
  plant(LEAK, src);
  return verdictOf(await ranOn(LEAK), title || POLLUTE);
}
test.run('an element that declares a var outside any function is judged red for polluting the window', 0.4, async function () {
  return (await judged(planted('var zzLeakVar = 1;', false))) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('an element that declares a const outside any function is judged red for polluting the window', 0.4, async function () {
  return (await judged(planted('const zzLeakConst = 1;', false))) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('an element that puts a name on the window only after it has loaded, in a timer, leaves the page it is mounted on red', 0.4, async function () {
  return (await judged(planted('setTimeout(function () { window.zzLateLeak = 1; }, 0);', false), PAGE_HOLDS)) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('the same element with every name inside its one function is judged green', 0.4, async function () {
  return (await judged(planted('', true))) === 'green' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
const JUDGE_IF = 'spirit/zzjudge/script.js';
const JUDGE_HELPER = 'spirit/zzjudge/helper/script.js';
const JUDGED = 'every BRANCH it calls or watches could be judged';
function judgeBranch() {
  plant(JUDGE_IF, '\'use strict\';\nmodule.exports = { verbs: {} };\n');
  plant('spirit/zzjudge/client/script.js', '\'use strict\';\nmodule.exports = {};\n');
  plant(JUDGE_HELPER, ['\'use strict\';', '(function () {', '  for (var i = 0; i < 25; i += 1) window.spirit.requireScript(\'' + JUDGE_IF + '\');', '  module.exports = { ready: true };', '}());', ''].join('\n'));
}
function judging(first) {
  const own = '      S.requireScript(\'' + JUDGE_IF + '\');';
  return ['\'use strict\';', '(function () {', '  var S = window.spirit;', '  function create(container) {']
    .concat(first ? [own] : [])
    .concat(['    return Promise.resolve(S.requireScript(\'' + JUDGE_HELPER + '\')).then(function () {'])
    .concat(first ? [] : [own])
    .concat(['      var el = document.createElement(\'div\'); el.style.overflow = \'hidden\'; container.appendChild(el);',
      '      var un = S.client.watchPath(\'spirit.zzjudge/x\', function () {});',
      '      return { destroy: function () { if (typeof un === \'function\') un(); el.remove(); } };',
      '    });', '  }', '  module.exports = { create: create };', '}());', '']).join('\n');
}
async function judgedLine(rel, src, title) {
  if (!(await provided())) return '';
  judgeBranch();
  plant(rel, src);
  const verdicts = await ranOn(rel);
  if (verdictOf(verdicts, 'it mounts by itself on a bare page') !== 'green') return '';
  return verdictOf(verdicts, title);
}
test.run('an element that watches a BRANCH whose interface other scripts asked 25 times before it asked itself mounts, and is red on could be judged', 0.4, async function () {
  return (await judgedLine('spirit/element/zzJudgeLate.js', judging(false), JUDGED)) === 'red' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('the same element asking the BRANCH\'s interface itself before the others mounts, and is green on could be judged', 0.4, async function () {
  return (await judgedLine('spirit/element/zzJudgeFirst.js', judging(true), JUDGED)) === 'green' || false;
}, test.limit.long, { why: 'it runs the browser runner on a planted element' });
test.run('the real tree\'s git status is as it was before this test began', 0.4, function () {
  const now = gitStatus();
  return (STATUS_BEFORE !== null && now === STATUS_BEFORE) || false;
}, test.limit.slow, { why: 'it asks git for the whole tree\'s status' });
test.run('handed a node by its base alone, it turns on that node the servers a script of an app with a server needs, and asks it for the app\'s verbs', 0.4, async function () {
  const calls = [];
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (d) { body += d; });
    req.on('end', function () {
      let j = null; try { j = JSON.parse(body); } catch (e) { j = null; }
      if (j) calls.push(j);
      if (req.method !== 'POST') { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(j && j.call === 'spirit.verb' ? { verbs: ['busy'] } : {}));
    });
  });
  await new Promise(function (r) { server.listen(0, '127.0.0.1', r); });
  let P = null;
  try {
    P = await RULE.opened('spirit/app/testicle/element/script.js', { test: test, node: { node: { base: 'http://127.0.0.1:' + server.address().port } } });
  } finally {
    try { if (P && typeof P.close === 'function') await P.close(); } catch (e) {  }
    server.close();
  }
  const on = function (key) { return calls.some(function (c) { return c.call === 'spirit.app.active' && c.args && c.args.key === key && c.args.active === true; }); };
  const asked = calls.some(function (c) { return c.call === 'spirit.verb' && c.args && c.args.branch === 'spirit.app.testicle'; });
  return (on('spirit.app.agent') && on('spirit.app.testicle') && asked) || false;
}, test.limit.long, { why: 'it waits on a stand-in node answering over http and a page loaded from it' });
