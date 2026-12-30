'use strict';


const fs = require('fs');
const path = require('path');
const http = require('http');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/testicle/testReport/test/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/testicle/testReport/test'), { recursive: true, force: true }); } catch (e) {  } });
const isVendored = SPIRIT.requireScript('spirit/path/script.js').isVendored;

const REPORTER = "spirit.requireScript('spirit/testicle/testReport/script.js')";
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const NEVER = 'function () { return new Promise(function () {}); }';
const PAST = 'async function () { await new Promise(function (r) { setTimeout(r, 90); }); return true; }';
const BUSY = 'function () { const end = Date.now() + 100; while (Date.now() < end) {} return true; }';
const PROBE = [
  "'use strict';",
  "const fs = require('fs');",
  "const test = " + REPORTER + ";",
  "test.run('it passes', 0.2, function () { return true; });",
  "test.run('the spirit object stays global after a report', 0.2, function () { return (!!globalThis.spirit && typeof globalThis.spirit === 'object') || false; });",
  "test.run('it fails with false', 0.2, function () { return false; });",
  "test.run('it throws', 0.2, function () { throw new Error(); });",
  "test.run('it rejects', 0.2, async function () { await null; throw new Error(); });",
  "test.run('it never answers', 0.2, " + NEVER + ");",
  "test.run('a security check', 0.8, function () { return false; });",
  "test.run('it passes after a hang', 0.2, async function () { await new Promise(function (r) { setTimeout(r, 10); }); return true; });",
  "test.run('past its handed limit', 0.2, " + PAST + ", { why: 'only its time decides it' });",
  "test.run('a body that never yields and runs past its limit', 0.2, " + BUSY + ");",
  "test.after(function () { fs.writeFileSync(require('path').join(__dirname, 'after.txt'), 'after ran'); });",
].join('\n');
const TWICE = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('one title', 0.2, function () { return true; });",
  "test.run('one title', 0.2, function () { return true; });",
  "test.run('a severity out of range', 2, function () { return true; });",
  "test.run('" + 'é'.repeat(64) + "', 0.2, function () { return true; });",
  "test.run('" + 'é'.repeat(64) + "x', 0.2, function () { return true; });",
  "test.run('', 0.2, function () { return true; });",
].join('\n');
const until = async function (fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { try { if (await fn()) return true; } catch (e) {  } await new Promise(function (r) { setTimeout(r, 50); }); } return false; };
const STOPPED = [
  "'use strict';",
  "const fs = require('fs');",
  "const path = require('path');",
  "const test = " + REPORTER + ";",
  "test.run('it waits to be stopped', 0.2, function () { fs.writeFileSync(path.join(__dirname, 'stopped-started.txt'), 'started'); return new Promise(function () {}); }, { why: 'it waits until it is stopped' });",
  "test.after(function () { fs.writeFileSync(path.join(__dirname, 'stopped-after.txt'), 'after ran'); });",
].join('\n');
const TIMED = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "const wait = function (ms) { return new Promise(function (r) { setTimeout(function () { r(true); }, ms); }); };",
  "test.run('timed, as long as its best time', 0.2, function () { return wait(40); });",
  "test.run('timed, past 1.5 times its best time', 0.2, function () { return wait(70); });",
  "test.run('timed, 1.3 times a longer best time', 0.2, function () { return wait(130); });",
  "test.run('timed, with no time yet, inside 1 s', 0.2, function () { return wait(50); });",
  "test.run('timed, its body changed since its time was measured', 0.2, function () { return wait(80); });",
  "test.run('timed, a tiny best time', 0.2, function () { return wait(30); });",
  "test.run('timed, a tiny best time, past the least limit', 0.2, function () { return wait(90); });",
  "test.run('timed, with a reason, past 1.5 times its best time', 0.2, function () { return wait(60); }, { why: 'it gives a reason' });",
].join('\n');
const SERIAL = [
  "'use strict';",
  "const fs = require('fs');",
  "const path = require('path');",
  "const test = " + REPORTER + ";",
  "const mark = function (name, end) { fs.appendFileSync(path.join(__dirname, 'serial-marks.txt'), name + ' ' + end + ' ' + Date.now() + '\\n'); };",
  "const held = function (name) { return function () { mark(name, 'start'); return new Promise(function (r) { setTimeout(function () { mark(name, 'end'); r(true); }, 200); }); }; };",
  "test.run('serial, the first', 0.2, held('first'));",
  "test.run('serial, the second', 0.2, held('second'));",
  "test.run('serial, the third', 0.2, held('third'));",
].join('\n');
const SETUP_LATE = 'function () { return wait(100).then(function () { made.setup = true; return true; }); }';
const CUT_LATE = 'function () { return wait(100).then(function () { made.cut = true; return true; }); }';
const SETUP = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "const wait = function (ms) { return new Promise(function (r) { setTimeout(function () { r(true); }, ms); }); };",
  "const made = {};",
  "test.run('setup, past its limit', 0.2, " + SETUP_LATE + ", { setup: true, why: 'it stands up what the next check needs' });",
  "test.run('setup, what it made is there', 0.2, function () { return made.setup === true; });",
  "test.run('no setup, past its limit', 0.2, " + CUT_LATE + ");",
  "test.run('no setup, what it made is there', 0.2, function () { return made.cut === true; });",
].join('\n');
const bodyHash = function (body) { return require('crypto').createHash('sha256').update(body).digest('hex').slice(0, 32); };
const waits = function (ms) { return 'function () { return wait(' + ms + '); }'; };
const TIMES = {};
TIMES[bodyHash(waits(40))] = 40;
TIMES[bodyHash(waits(70))] = 40;
TIMES[bodyHash(waits(130))] = 100;
TIMES[bodyHash(waits(30))] = 5;
TIMES[bodyHash(waits(90))] = 5;
TIMES[bodyHash(waits(60))] = 20;
TIMES['timed, its body changed since its time was measured'] = 40;
const PROBE_TIMES = { [bodyHash(NEVER)]: 20, [bodyHash(PAST)]: 40, [bodyHash(BUSY)]: 20 };
const WALK = 'function () { const end = Date.now() + 100; while (Date.now() < end) {} return true; }';
const OVER_TIMES = { [bodyHash(WALK)]: 20 };
const WAITED_WORLD = 'function () { return test.waits(wait(100)); }';
const WAITED_PAST = 'function () { return test.waits(wait(30)).then(function () { return wait(100); }); }';
const GAP_SUITE = 'spirit/zzprobe/test/gap.js';
const GAP_SLOW = 'async function () { await new Promise(function () {}); }';
const GAP_WAITED = 'function () { return test.waits(new Promise(function () {})); }';
const GAP = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('it runs first', 0.2, function () { return true; });",
  "test.run('its best time 5 s, it never answers', 0.2, " + GAP_SLOW + ");",
  "test.run('it runs after them', 0.2, function () { return true; });",
].join('\n');
const GAP_WAITED_SUITE = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('it waits for a world that never comes', 0.2, " + GAP_WAITED + ");",
].join('\n');
const WAITED = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "const wait = function (ms) { return new Promise(function (r) { setTimeout(function () { r(true); }, ms); }); };",
  "test.run('waited, on the world longer than its limit', 0.2, " + WAITED_WORLD + ");",
  "test.run('waited, and then past its limit itself', 0.2, " + WAITED_PAST + ");",
].join('\n');
const STEPPED = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "const wait = function (ms) { return new Promise(function (r) { setTimeout(function () { r(true); }, ms); }); };",
  "test.run('stepped, a fast one', 0.2, function () { return wait(50); });",
  "test.run('stepped, takes three times its limit', 0.2, function () { return wait(150); });",
  "test.run('stepped, takes five times its limit', 0.2, function () { return wait(250); });",
  "test.run('stepped, takes ten times its limit', 0.2, function () { return wait(500); });",
  "test.run('stepped, never answers', 0.2, function () { return new Promise(function () {}); });",
].join('\n');
const SLEEPY = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('sleepy, sleeps 150 ms on a timer', 0.2, function () { return new Promise(function (r) { setTimeout(function () { r(true); }, 150); }); });",
].join('\n');
const LEAKER = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('leaker, puts a name on the global object', 0.2, function () { globalThis.zzSuiteLeak = 1; return true; });",
].join('\n');
const REACH = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('reach, its script loads a file of its test folder by a built path', 0.2, function () { return spirit.requireScript('spirit/zzprobe/reach.js').helped === true; });",
].join('\n');
const PAGE = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('page, it passes in node while its page throws and loads a file of a test folder', 0.2, function () { return true; });",
].join('\n');
const BARE = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('bare, it passes and puts no name anywhere', 0.2, function () { return true; });",
].join('\n');
const EARLY = [
  "'use strict';",
  "Object.assign(globalThis, { zzEarlyLeak: 1 });",
  "const test = " + REPORTER + ";",
  "test.run('early, its name was put before the reporter loaded', 0.2, function () { return true; });",
].join('\n');
const WATCHER = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "const until = spirit.requireScript('spirit/testicle/headLessChrome/script.js').until;",
  "test.run('watcher, watches 150 ms that nothing comes', 0.2, async function () { return !(await until(function () { return Promise.resolve(false); }, 150)); });",
].join('\n');
const AWAKE = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('awake, waits for a condition under a cleared limit', 0.2, function () { return new Promise(function (r) { const cap = setTimeout(function () { r(false); }, 2000); setImmediate(function () { clearTimeout(cap); r(true); }); }); });",
  "test.run('awake, an until whose condition comes', 0.2, async function () { return await spirit.requireScript('spirit/testicle/headLessChrome/script.js').until(function () { return Promise.resolve(true); }, 2000); });",
  "test.run('awake, a short pause of 50 ms', 0.2, function () { return new Promise(function (r) { setTimeout(r, 50); }).then(function () { return true; }); });",
].join('\n');
const BURST = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('burst, a quick one', 0.2, function () { return true; });",
  "test.run('burst, blocks 300 ms', 0.2, function () { const t = Date.now() + 300; while (Date.now() < t) {} process.stdout.write('zzBlockEnded ' + Date.now() + '\\n'); return true; }, { why: 'it blocks the process for 300 ms' });",
].join('\n');
const STANDIN = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "globalThis.spirit = { zzStandIn: true };",
  "test.run('stand-in, it passes', 0.2, function () { return globalThis.spirit.zzStandIn === true; });",
].join('\n');
const WINDOWED = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "global.window = { spirit: { zzStandIn: true, requireScript: function () { return Promise.resolve(null); } } };",
  "globalThis.spirit = window.spirit;",
  "test.run('windowed, it passes', 0.2, function () { const ok = window.spirit.zzStandIn === true; delete global.window; return ok; });",
].join('\n');
const REFUSED = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('refused, sent once', 0.2, function () { return true; });",
].join('\n');
const GENERAL = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.run('a general rule holds', 0.4, function () { return false; });",
].join('\n');

const GENERAL_TWO = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.forScript('spirit/zzprobe/probe.js', function () { test.run('a rule per script', 0.4, function () { return true; }); });",
  "test.forScript('spirit/zzprobe/twice.js', function () { test.run('a rule per script', 0.4, function () { return false; }); });",
].join('\n');

const OWN_SUITE = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.forScript('spirit/zzprobe/probe.js', function () {",
  "  test.run('a row with a suite of its own', 0.4, function () { return false; }, { suite: 'spirit/zz/ownSuite/script.js' });",
  "  test.run('a row with none', 0.4, function () { return false; });",
  "});",
  "test.forScript('spirit/zzprobe/twice.js', function () {",
  "  test.run('a red row under a suite of its own', 0.4, function () { return false; }, { suite: 'spirit/zz/ownSuite/script.js' });",
  "  test.run('a green row of its own', 0.4, function () { return true; });",
  "});",
].join('\n');

const OVER = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.over('over, two of three files fail', 0.4, ['spirit/zzprobe/probe.js', 'spirit/zzprobe/twice.js', 'spirit/zzprobe/third.js'], function (f) { return f === 'spirit/zzprobe/probe.js'; });",
  "test.over('over, every file holds', 0.4, function () { return ['spirit/zzprobe/probe.js', 'spirit/zzprobe/twice.js']; }, async function (f) { await null; return true; });",
  "test.over('over, a judge that throws', 0.4, ['spirit/zzprobe/probe.js', 'spirit/zzprobe/twice.js'], function (f) { if (f === 'spirit/zzprobe/twice.js') throw new Error(); return true; });",
  "test.over('over, a list that is no list', 0.4, function () { return null; }, function () { return true; });",
  "test.over('over, a file testicle refuses fails', 0.4, ['spirit/zzprobe/notes.md', 'spirit/zzprobe/test/probe.js', 'spirit/zzprobe/probe.js'], function (f) { return false; });",
  "test.over('over, a walk past its limit', 0.4, ['spirit/zzprobe/probe.js', 'spirit/zzprobe/twice.js'], " + WALK + ");",
].join('\n');

const OWN_OVER = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "test.over('over, failing on its own script', 0.4, ['spirit/zzprobe/own.js'], function () { return false; });",
].join('\n');

const PLANTED_LOADS = ['spirit/server/script.js', 'spirit/testicle/testReport/script.js', 'spirit/testicle/headLessChrome/script.js', 'spirit/testicle/child/script.js', 'spirit/tempFolder/script.js', 'spirit/app/testicle/engine/limits/script.js',
  'spirit/app/testicle/script.js'].concat(fs.readdirSync(path.join(RUN, 'spirit', 'app', 'testicle')).filter(function (n) { return /\.json$/.test(n); }).map(function (n) { return 'spirit/app/testicle/' + n; }));
let plantedFiles = null;
function probeTree(port) {
  const root = ownTemp('g472-report-');
  const run = path.join(root, 'run');
  plantedFiles = plantedFiles || SPIRIT.requireScript('spirit/testicle/loadedBy/script.js').loadedBy(PLANTED_LOADS);
  plantedFiles.forEach(function (rel) { fs.mkdirSync(path.dirname(path.join(run, rel)), { recursive: true }); fs.copyFileSync(path.join(RUN, rel), path.join(run, rel)); });
  fs.mkdirSync(path.join(run, 'spirit', 'test'), { recursive: true });
  fs.copyFileSync(path.join(RUN, 'spirit', 'testicle', 'testReport', 'script.js'), path.join(run, 'spirit', 'testicle', 'testReport', 'script.js'));
  if (port) {
    fs.mkdirSync(path.join(run, 'spirit', 'state'), { recursive: true });
    fs.writeFileSync(path.join(run, 'spirit', 'state', 'environment.json'), JSON.stringify({ PORT: port }));
  }
  const put = function (rel, text) { fs.mkdirSync(path.dirname(path.join(run, rel)), { recursive: true }); fs.writeFileSync(path.join(run, rel), text); };
  put('spirit/zzprobe/probe.js', "'use strict';\n// the production script the probe tests\n");
  put('spirit/zzprobe/quiet.js', "'use strict';\n");
  put(QUIET_SUITE, PROBE);
  put('spirit/zzprobe/test/probe.js', PROBE);
  put('spirit/zzprobe/test/twice.js', TWICE);
  put('spirit/zzprobe/twice.js', "'use strict';\n");
  put('spirit/zzprobe/test/stopped.js', STOPPED);
  put('spirit/zzprobe/over.js', "'use strict';\n");
  put('spirit/zzprobe/notes.md', '# notes\n');
  put('spirit/zzprobe/third.js', "'use strict';\n");
  put('spirit/zzprobe/test/over.js', OVER);
  put('spirit/zzprobe/own.js', "'use strict';\n");
  put('spirit/zzprobe/test/own.js', OWN_OVER);
  put('spirit/zzprobe/test/timed.js', TIMED);
  put('spirit/zzprobe/test/serial.js', SERIAL);
  put('spirit/zzprobe/test/setup.js', SETUP);
  put('spirit/zzprobe/setupTimes.json', JSON.stringify({ [bodyHash(SETUP_LATE)]: 20, [bodyHash(CUT_LATE)]: 20 }));
  put('spirit/zzprobe/times.json', JSON.stringify(TIMES));
  put('spirit/zzprobe/test/stepped.js', STEPPED);
  put('spirit/zzprobe/test/waited.js', WAITED);
  put('spirit/zzprobe/test/gap.js', GAP);
  put('spirit/zzprobe/test/gapWaited.js', GAP_WAITED_SUITE);
  put('spirit/zzprobe/gapTimes.json', JSON.stringify({ [bodyHash(GAP_SLOW)]: 5000, [bodyHash(GAP_WAITED)]: 20 }));
  put('spirit/zzprobe/test/burst.js', BURST);
  put('spirit/zzprobe/test/standin.js', STANDIN);
  put('spirit/zzprobe/test/windowed.js', WINDOWED);
  put('spirit/zzprobe/test/refused.js', REFUSED);
  put('spirit/zzprobe/test/sleepy.js', SLEEPY);
  put('spirit/zzprobe/test/leaker.js', LEAKER);
  put('spirit/zzprobe/test/early.js', EARLY);
  put('spirit/zzprobe/test/bare.js', BARE);
  put('spirit/zzprobe/test/reach.js', REACH);
  put('spirit/zzprobe/test/page.js', PAGE);
  put('spirit/zzprobe/reach.js', "'use strict';\nmodule.exports = { helped: require(['.', 'test', 'helper.js'].join('/')).helps === true };\n");
  put('spirit/zzprobe/test/helper.js', "'use strict';\nmodule.exports = { helps: true };\n");
  put('spirit/zzprobe/test/awake.js', AWAKE);
  put('spirit/zzprobe/test/watcher.js', WATCHER);
  put('spirit/zzprobe/steppedTimes.json', JSON.stringify({ [bodyHash(waits(150))]: 20, [bodyHash(waits(250))]: 20, [bodyHash(waits(500))]: 20, [bodyHash(NEVER)]: 20 }));
  put('spirit/zzprobe/probeTimes.json', JSON.stringify(PROBE_TIMES));
  put('spirit/zzprobe/overTimes.json', JSON.stringify(OVER_TIMES));
  put('spirit/zzprobe/waitedTimes.json', JSON.stringify({ [bodyHash(WAITED_WORLD)]: 20, [bodyHash(WAITED_PAST)]: 20 }));
  put('spirit/testicle/run/none/script.js', GENERAL);
  put('spirit/testicle/run/node/script.js', GENERAL_TWO);
  put('spirit/test/zzProbeOwn.js', OWN_SUITE);
  return { root: root, run: run };
}

const TESTICLE = 'spirit.app.testicle';
const QUIET_SUITE = 'spirit/zzprobe/test/quiet.js';
const rowOf = function (a) { return { key: a.script + '|' + a.suite + '|' + a.test, id: 1, script: a.script, suite: a.suite, test: a.test, current: true, verified: a.verified === true, tested: 1, judged: 'zzhash', suiteHash: 'abc123', severity: a.severity, ms: Number.isInteger(a.ms) && a.verified === true ? a.ms : 0, slow: a.verified !== true && a.slow === true }; };
const successReply = function (a) { return { script: a.script, suite: a.suite, success: a.success === true }; };
function fakeNode() {
  const sets = [];
  const asked = [];
  const successes = [];
  const order = [];
  const landed = Object.create(null);
  const gapSets = [];
  const flood = { landed: {} };
  const many = { results: {}, sets: {} };
  const server = http.createServer(function (req, res) {
    let body = '';
    req.on('data', function (c) { body += c; });
    req.on('end', function () {
      let msg = null;
      try { msg = JSON.parse(body); } catch (e) { msg = null; }
      const send = function (status, obj) { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
      if (msg && msg.args && msg.args.suite === QUIET_SUITE) { req.socket.destroy(); return; }
      const planted = msg && msg.args ? String(msg.args.script || '') : '';
      if (planted.indexOf('spirit/zzflood/') === 0) {
        if (msg.call === TESTICLE + '.suite.set' && flood.landed.success === undefined) flood.landed.success = Date.now();
        if (msg.call === TESTICLE + '.testicle.result' && flood.landed[msg.args.test] === undefined) flood.landed[msg.args.test] = Date.now();
        return setTimeout(function () { send(200, msg.call === TESTICLE + '.suite.set' ? successReply(msg.args) : rowOf(msg.args)); }, 60);
      }
      if (planted.indexOf('spirit/zzmany/') === 0) {
        if (msg.call === TESTICLE + '.testicle.result') { const t = String(msg.args.test || ''); many.results[planted] = many.results[planted] || {}; if (many.results[planted][t] === undefined) many.results[planted][t] = Date.now(); }
        if (msg.call === TESTICLE + '.suite.set') (many.sets[planted] = many.sets[planted] || []).push(Date.now());
        return setTimeout(function () { send(200, msg.call === TESTICLE + '.suite.set' ? successReply(msg.args) : rowOf(msg.args)); }, 30);
      }
      if (msg && msg.args && msg.args.suite === GAP_SUITE) { gapSets.push(Object.assign({}, msg.args)); return send(200, msg.call === TESTICLE + '.suite.set' ? successReply(msg.args) : rowOf(msg.args)); }
      asked.push(msg && msg.call);
      if (req.method !== 'POST' || req.url !== '/spirit' || !msg) return send(404, { ok: false, code: 'not-found' });
      const setOf = function (verb) { return msg.call === TESTICLE + '.' + verb && !!msg.args; };
      const rec = function () { return Object.assign({}, msg.args); };
      if (setOf('testicle.result') && msg.args.test === 'refused, sent once') { const a = rec(); sets.push(a); return send(500, { ok: false, code: 'zz-refused', error: 'zz refused' }); }
      if (setOf('testicle.result')) { const a = rec(); landed[a.suite + '|' + a.test] = Date.now(); sets.push(a); order.push({ verb: 'set', args: a }); return send(200, rowOf(a)); }
      if (setOf('suite.set')) { const a = rec(); successes.push(a); order.push({ verb: 'success', args: a }); return send(200, successReply(a)); }
      return send(404, { ok: false, code: 'no-such-verb' });
    });
  });
  return new Promise(function (resolve) {
    server.listen(0, '127.0.0.1', function () { resolve({ port: server.address().port, sets: sets, gapSets: gapSets, asked: asked, successes: successes, order: order, landed: landed, flood: flood, many: many, close: function () { server.close(); } }); });
  });
}

function runSuite(run, rel, args, extraEnv) {
  return new Promise(function (resolve) {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k) && test.runVariables.indexOf(k) === -1) delete env[k]; });
    Object.assign(env, extraEnv || {});
    const kid = childNode.start({ args: spirit.requireScript('spirit/path/script.js').startArgs(rel, args || []), cwd: run, env: env, limitMs: 30000 });
    let out = '';
    kid.onStdout(function (c) { out += c; });
    kid.onStderr(function (c) { out += c; });
    kid.done.then(function (r) { resolve({ code: r.exitCode, out: out }); });
  });
}

const W = { timed: null, node: null, tree: null, probe: null, alone: null, twice: null, general: null, two: null, quiet: null };
const setOf = function (title) { return ((W.node && W.node.sets) || []).filter(function (s) { return s && s.suite === 'spirit/zzprobe/test/probe.js' && s.test === title; }); };
const markIn = function (out, title) {
  let mark = '';
  String(out || '').split('\n').forEach(function (l) { const t = l.replace(/^\*+\s*/, '').trim(); if (t === title + ' ✅' || t === title + ' ❌') mark = t.slice(-1); });
  return mark;
};
const lineOf = function (out, title) { return String(out || '').split('\n').map(function (l) { return l.replace(/^\*+\s*/, '').trim(); }).filter(function (t) { return t.indexOf(title + ' ') === 0; })[0] || ''; };
const passed = function (title) { return !!W.probe && markIn(W.probe.out, title) === '✅'; };
const failed = function (title) { return !!W.probe && markIn(W.probe.out, title) === '❌'; };

test.run('a fake node and a scratch tree with planted suites stand up', 0.2, async function () {
  W.node = await fakeNode();
  W.tree = probeTree(W.node.port);
  const timed = function (suite, times) { const at = Date.now(); return runSuite(W.tree.run, suite, [], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'spirit', 'zzprobe', times) }).then(function (r) { r.ms = Date.now() - at; return r; }); };
  W.gap = timed('spirit/zzprobe/test/gap.js', 'gapTimes.json');
  W.gapWaited = timed('spirit/zzprobe/test/gapWaited.js', 'gapTimes.json');
  W.probeRun = timed('spirit/zzprobe/test/probe.js', 'probeTimes.json');
  W.steppedRun = timed('spirit/zzprobe/test/stepped.js', 'steppedTimes.json');
  W.quietRun = runSuite(W.tree.run, QUIET_SUITE, [], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'spirit', 'zzprobe', 'probeTimes.json') });
  return fs.existsSync(path.join(W.tree.run, 'spirit', 'zzprobe', 'test', 'probe.js')) && W.node.port > 0 || false;
}, { why: 'it copies the tree once, starts a fake node and starts the planted suites with a check that never answers' });




const NOTHING = ["'use strict';", "const test = " + REPORTER + ";", "// no test.run: it asks for nothing"];
const LOST = ["'use strict';", "const test = " + REPORTER + ";", "try { throw new Error('lost at load'); test.run('never asked', 0.2, function () { return true; }); } catch (e) { /* swallowed */ }"];
test.run('a suite that asks for no test ends red, saying nothing was judged, its exit not 0', 0.4, async function () {
  if (!W.tree) return false;
  const at = path.join(W.tree.run, 'spirit', 'zznothing', 'test', 'nothing.js');
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, NOTHING.join('\n') + '\n');
  const r = await runSuite(W.tree.run, 'spirit/zznothing/test/nothing.js');
  return (r.code !== 0 && /nothing was judged/.test(r.out)) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a suite whose checks are lost to a throw it caught ends red, saying nothing was judged', 0.4, async function () {
  if (!W.tree) return false;
  const at = path.join(W.tree.run, 'spirit', 'zzlost', 'test', 'lost.js');
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, LOST.join('\n') + '\n');
  const r = await runSuite(W.tree.run, 'spirit/zzlost/test/lost.js');
  return (r.code !== 0 && /nothing was judged/.test(r.out)) || false;
}, { why: 'it runs a planted suite as a process' });
const stopProbe = async function (stop, file) {
  if (!W.tree) return false;
  const dir = path.join(W.tree.run, 'spirit', 'zzprobe', 'test');
  ['stopped-started.txt', 'stopped-after.txt'].forEach(function (f) { try { fs.rmSync(path.join(dir, f), { force: true }); } catch (e) {  } });
  const env = Object.assign({}, process.env);
  Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k) && test.runVariables.indexOf(k) === -1) delete env[k]; });
  const kid = childNode.start({ args: spirit.requireScript('spirit/path/script.js').startArgs('spirit/zzprobe/test/' + file, []), cwd: W.tree.run, env: env });
  let ended = false;
  kid.done.then(function () { ended = true; });
  const started = await until(function () { return Promise.resolve(fs.existsSync(path.join(dir, 'stopped-started.txt'))); }, 20000);
  if (!started) { try { kid.kill(); } catch (e) {  } return false; }
  stop(kid);
  const gone = await until(function () { return Promise.resolve(ended); }, 10000);
  if (!gone) { try { kid.kill(); } catch (e) {  } }
  return !!gone && fs.existsSync(path.join(dir, 'stopped-after.txt'));
};
test.run('a suite sent the stop message while a test runs runs its test.after and ends by itself within 10 seconds', 0.4, async function () {
  return (await stopProbe(function (kid) { kid.send({ stop: true }); }, 'stopped.js')) || false;
}, { why: 'it waits up to 10 s for a stopped suite to end' });
if (process.platform !== 'win32') {
  test.run('a suite sent SIGTERM while a test runs runs its test.after and ends by itself within 10 seconds', 0.4, async function () {
    return (await stopProbe(function (kid) { process.kill(kid.pid, 'SIGTERM'); }, 'stopped.js')) || false;
  }, { why: 'it waits up to 10 s for a stopped suite to end' });
}


test.run('a general test runs with the file it judges', 0.2, async function () {
  W.general = await runSuite(W.tree.run, 'spirit/testicle/run/none/script.js', ['spirit/zzprobe/probe.js']);
  return /Test completed\./.test(W.general.out) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a general test reports the file it judges as its script', 0.4, function () {
  const g = ((W.node && W.node.sets) || []).filter(function (s) { return s && s.suite === 'spirit/testicle/run/none/script.js' && s.test !== SLEEP_ROW && s.test !== GLOBALS_ROW && s.test !== ONE_ROW && s.test !== REACH_ROW; });
  return (g.length === 1 && g[0].script === 'spirit/zzprobe/probe.js' && g[0].test === 'a general rule holds' && g[0].severity === 0.4) || false;
});

const successOf = function (suite) { return ((W.node && W.node.successes) || []).filter(function (x) { return x && x.suite === suite; }); };
test.run('a general test judging two scripts runs, handed both', 0.2, async function () {
  W.two = await runSuite(W.tree.run, 'spirit/testicle/run/node/script.js', ['spirit/zzprobe/probe.js', 'spirit/zzprobe/twice.js']);
  return /Test completed\./.test(W.two.out) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a general test reports success once per script: the one that held true, the one that failed false', 0.4, function () {
  const got = successOf('spirit/testicle/run/node/script.js');
  const a = got.filter(function (x) { return x.script === 'spirit/zzprobe/probe.js'; }), b = got.filter(function (x) { return x.script === 'spirit/zzprobe/twice.js'; });
  return (a.length === 1 && a[0].success === true && b.length === 1 && b[0].success === false) || false;
});
test.run('a general test reports the first script\'s success at the time it knows, before any result of the second script', 0.4, function () {
  const o = ((W.node && W.node.order) || []).filter(function (x) { return x.args && x.args.suite === 'spirit/testicle/run/node/script.js'; });
  const first = o.findIndex(function (x) { return x.verb === 'success' && x.args.script === 'spirit/zzprobe/probe.js'; });
  const second = o.findIndex(function (x) { return x.verb === 'set' && x.args.script === 'spirit/zzprobe/twice.js'; });
  return (first !== -1 && second !== -1 && first < second) || false;
});

const ownSets = function (title) { return ((W.node && W.node.sets) || []).filter(function (x) { return x && x.test === title; }); };
test.run('a general test with a row that has a suite of its own runs', 0.2, async function () {
  W.own = await runSuite(W.tree.run, 'spirit/test/zzProbeOwn.js', ['spirit/zzprobe/probe.js', 'spirit/zzprobe/twice.js']);
  return /Test completed\./.test(W.own.out) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a row run with opts.suite is reported under that suite', 0.4, function () {
  const got = ownSets('a row with a suite of its own');
  return (got.length === 1 && got[0].suite === 'spirit/zz/ownSuite/script.js' && got[0].script === 'spirit/zzprobe/probe.js') || false;
});
test.run('a row run with no opts.suite is reported under the suite file that ran it, as before', 0.4, function () {
  const got = ownSets('a row with none');
  return (got.length === 1 && got[0].suite === 'spirit/test/zzProbeOwn.js') || false;
});
test.run('a red row filed under a suite of its own makes that suite\'s verdict red, and leaves the verdict of the suite file that ran it green', 0.4, function () {
  const of = function (suite) { return ((W.node && W.node.successes) || []).filter(function (x) { return x && x.script === 'spirit/zzprobe/twice.js' && x.suite === suite; }); };
  const foreign = of('spirit/zz/ownSuite/script.js');
  const own = of('spirit/test/zzProbeOwn.js');
  return (foreign.length === 1 && foreign[0].success === false && own.length === 1 && own[0].success === true) || false;
});

const overOf = function (title) { return ((W.node && W.node.sets) || []).filter(function (s) { return s && s.suite === 'spirit/zzprobe/test/over.js' && s.test === title; }); };
const rowsSay = function (title, want) {
  const got = overOf(title).map(function (s) { return s.script + ' ' + s.verified; }).sort();
  return JSON.stringify(got) === JSON.stringify(want.slice().sort());
};
test.run('a suite of whole-tree checks over lists of files runs', 0.2, async function () {
  W.over = await runSuite(W.tree.run, 'spirit/zzprobe/test/over.js', [], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'spirit', 'zzprobe', 'overTimes.json') });
  return /Test completed\./.test(W.over.out) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('test.over reports one red row under each file its judge answers false for, and none for a file it holds', 0.4, function () {
  return rowsSay('over, two of three files fail', ['spirit/zzprobe/twice.js false', 'spirit/zzprobe/third.js false']) || false;
});
test.run('test.over whose judge holds every file reports one green row under the suite\'s own script', 0.4, function () {
  return rowsSay('over, every file holds', ['spirit/zzprobe/over.js true']) || false;
});
test.run('test.over counts a judge that throws as false for that file', 0.4, function () {
  return rowsSay('over, a judge that throws', ['spirit/zzprobe/twice.js false']) || false;
});
test.run('test.over whose files answer no list is one red under the suite\'s own script, at its severity', 0.4, function () {
  const r = overOf('over, a list that is no list');
  return (rowsSay('over, a list that is no list', ['spirit/zzprobe/over.js false']) && r[0].severity === 0.4) || false;
});
test.run('test.over reports a failing file testicle refuses as one red under the suite\'s own script, and a file it takes under that file', 0.4, function () {
  return rowsSay('over, a file testicle refuses fails', ['spirit/zzprobe/over.js false', 'spirit/zzprobe/probe.js false']) || false;
});
test.run('test.over times its whole walk under its one limit: a walk past it is a red under the suite\'s own script', 0.4, function () {
  return rowsSay('over, a walk past its limit', ['spirit/zzprobe/over.js false']) || false;
});
test.run('test.over prints each failing file\'s row under that file, and counts each red row', 0.4, function () {
  const out = String((W.over && W.over.out) || '').split('\n').map(function (l) { return l.replace(/^\*+\s*/, '').trim(); });
  const at = out.indexOf('spirit/zzprobe/third.js');
  return (at !== -1 && out[at + 1] === 'over, two of three files fail ❌' && /✅:5\s+❌:7/.test(W.over.out)) || false;
});


test.run('a suite that says a title twice runs', 0.2, async function () {
  W.twice = await runSuite(W.tree.run, 'spirit/zzprobe/test/twice.js');
  return /Test completed\./.test(W.twice.out) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a title said twice in a suite runs both times, and the suite reports success false with the reason duplicate', 0.2, function () {
  const lines = W.twice.out.split('\n').map(function (l) { return l.replace(/^\*+\s*/, '').trim(); }).filter(function (t) { return t === 'one title ✅' || t === 'one title ❌'; });
  const said = ((W.node && W.node.successes) || []).filter(function (s) { return s && s.suite === 'spirit/zzprobe/test/twice.js'; });
  return (lines.length === 2 && lines[0] === 'one title ✅' && lines[1] === 'one title ✅' && said.some(function (s) { return s.success === false && s.reason === 'duplicate' && SPIRIT.checkArgs('spirit.app.testicle.suite.set', JSON.parse(fs.readFileSync(path.join(RUN, 'spirit', 'app', 'testicle', 'suite.set.json'), 'utf8')).request, { script: 'spirit/zzprobe/twice.js', suite: s.suite, success: false, reason: s.reason }) === null; })) || false;
});
test.run('an over failing on the suite\'s own script is red once: the suite reports success false, and not the reason duplicate', 0.4, async function () {
  const before = ((W.node && W.node.successes) || []).length;
  const ran = await runSuite(W.tree.run, 'spirit/zzprobe/test/own.js');
  const said = ((W.node && W.node.successes) || []).slice(before).filter(function (s) { return s && s.suite === 'spirit/zzprobe/test/own.js' && s.script === 'spirit/zzprobe/own.js'; });
  return (/Test completed\./.test(ran.out) && said.length === 1 && said[0].success === false && said[0].reason !== 'duplicate') || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a severity outside 0.0 to 1.0 fails its test', 0.2, function () {
  return markIn(W.twice.out, 'a severity out of range') === '❌';
});
test.run('a title of 128 bytes passes, and one of 129 bytes is cut to its first 128 and run', 0.2, function () {
  return (markIn(W.twice.out, 'é'.repeat(64)) === '✅' && ((W.node && W.node.sets) || []).some(function (s) { return s && s.test === 'é'.repeat(64); })) || false;
});
test.run('an empty title fails its test', 0.2, function () {
  const marks = W.twice.out.split('\n').map(function (l) { return l.replace(/^\*+\s*/, '').trim(); });
  return (marks.indexOf('❌') !== -1 && marks.indexOf('✅') === -1) || false;
});


const FLOOD = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "for (let i = 0; i < 10; i++) test.run('flood ' + i, 0.2, function () { process.stdout.write('ENDED ' + i + ' ' + Date.now() + '\\n'); return true; });",
].join('\n') + '\n';
const F = {};
test.run('a planted suite of 10 quick tests runs against a node that takes 60 ms to answer each report', 0.2, async function () {
  if (!W.tree || !W.node) return false;
  F.node = W.node.flood;
  fs.mkdirSync(path.join(W.tree.run, 'spirit', 'zzflood', 'test'), { recursive: true });
  fs.writeFileSync(path.join(W.tree.run, 'spirit', 'zzflood', 'flood.js'), "'use strict';\n");
  fs.writeFileSync(path.join(W.tree.run, 'spirit', 'zzflood', 'test', 'flood.js'), FLOOD);
  const r = await runSuite(W.tree.run, 'spirit/zzflood/test/flood.js');
  F.ended = {};
  String(r.out).split('\n').forEach(function (l) { const m = /^ENDED (\d+) (\d+)$/.exec(l.trim()); if (m) F.ended['flood ' + m[1]] = Number(m[2]); });
  return Object.keys(F.ended).length === 10 || false;
}, { setup: true, why: 'it runs a planted suite of 10 tests whose reports the fake node answers after 60 ms' });
test.run('every one of the 10 reports reaches the node within a second of its test ending', 0.4, function () {
  if (!F.ended || Object.keys(F.ended).length !== 10) return false;
  const late = Object.keys(F.ended).filter(function (t) { return !(F.node.landed[t] !== undefined && F.node.landed[t] - F.ended[t] < 1000); });
  return late.length === 0 || false;
});
test.run('a test does not wait for the report of the one before it: 10 quick tests end within 300 ms though each report takes 60 ms', 0.4, function () {
  if (!F.ended || Object.keys(F.ended).length !== 10) return false;
  const at = Object.keys(F.ended).map(function (t) { return F.ended[t]; });
  return (Math.max.apply(null, at) - Math.min.apply(null, at) < 300) || false;
});
test.run('the suite\'s success reaches the node only after every report of its tests', 0.4, function () {
  if (!F.ended || Object.keys(F.ended).length !== 10 || F.node.landed.success === undefined) return false;
  const reports = Object.keys(F.ended).map(function (t) { return F.node.landed[t]; });
  return (reports.every(function (x) { return x !== undefined; }) && F.node.landed.success >= Math.max.apply(null, reports)) || false;
});

test.run('a suite runs one test at a time: handed three tests that each take 200 ms, each starts only after the one before has ended', 0.8, async function () {
  if (!W.tree) return false;
  const marks = path.join(W.tree.run, 'spirit', 'zzprobe', 'test', 'serial-marks.txt');
  try { fs.rmSync(marks, { force: true }); } catch (e) {  }
  const r = await runSuite(W.tree.run, 'spirit/zzprobe/test/serial.js');
  let lines = [];
  try { lines = fs.readFileSync(marks, 'utf8').trim().split('\n').map(function (l) { return l.split(' '); }); } catch (e) { return false; }
  if (lines.length !== 6) return false;
  const expect = ['first start', 'first end', 'second start', 'second end', 'third start', 'third end'];
  return (/Test completed\./.test(r.out) && lines.every(function (l, i) { return l[0] + ' ' + l[1] === expect[i]; })) || false;
}, { why: 'it runs a planted suite as a process' });

const setupSets = function (title) { return ((W.node && W.node.sets) || []).filter(function (x) { return x && x.suite === 'spirit/zzprobe/test/setup.js' && x.test === title; }); };
test.run('a suite with a setup check past its limit runs to its end', 0.4, async function () {
  W.setup = await runSuite(W.tree.run, 'spirit/zzprobe/test/setup.js', [], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'spirit', 'zzprobe', 'setupTimes.json') });
  return /Test completed\./.test(W.setup.out) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a check marked setup that runs past its limit is red, its line saying the ms it needed: 100 ms against the least limit of 50', 0.6, function () {
  const l = W.setup ? lineOf(W.setup.out, 'setup, past its limit') : '';
  return (l.indexOf('setup, past its limit ❌ (needed ') === 0) || false;
});
test.run('a late setup check is reported red at 0.9, with the ms it needed', 0.6, function () {
  const r = setupSets('setup, past its limit');
  return (r.length === 1 && r[0].verified === false && r[0].severity === 0.9 && Number(r[0].ms) >= 100) || false;
});
test.run('a check past its limit runs to its end and is reported once, red and slow, with the time it took: 100 ms of work against its limit of 50', 0.6, function () {
  const r = setupSets('no setup, past its limit');
  return (r.length === 1 && r[0].verified === false && r[0].slow === true && Number(r[0].ms) >= 100) || false;
});
test.run('the check after a late setup runs on what the setup made, and passes', 0.6, function () {
  return !!W.setup && markIn(W.setup.out, 'setup, what it made is there') === '✅';
});
test.run('a check not marked setup runs on past its limit: red, and the check after it finds what it made', 0.6, function () {
  return !!W.setup && markIn(W.setup.out, 'no setup, past its limit') === '❌' && markIn(W.setup.out, 'no setup, what it made is there') === '✅';
});

test.run('a suite given its tests best times runs to its end', 0.4, async function () {
  W.timed = await runSuite(W.tree.run, 'spirit/zzprobe/test/timed.js', [], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'spirit', 'zzprobe', 'times.json') });
  return /Test completed\./.test(W.timed.out) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a test that takes as long as its best time passes', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, as long as its best time') === '✅';
});
test.run('a test that runs past 1.5 times its best time is red: 70 ms against a best of 40 ms', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, past 1.5 times its best time') === '❌';
});
test.run('a test inside 1.5 times its best time passes: 130 ms against a best of 100 ms', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, 1.3 times a longer best time') === '✅';
});
test.run('a test with no best time gets 1 s and passes inside it', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, with no time yet, inside 1 s') === '✅';
});
test.run('a test whose body changed since its time was measured gets no time but 1 s: 80 ms passes, though its title had a time of 40 ms', 0.6, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, its body changed since its time was measured') === '✅';
});
test.run('a tiny best time is held to the least limit of 50 ms, not to 1.5 times it: 30 ms against a best of 5 ms passes', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, a tiny best time') === '✅';
});
test.run('a test past the least limit is red: 90 ms against a best of 5 ms', 0.4, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, a tiny best time, past the least limit') === '❌';
});
test.run('a test with a reason gets no more than 1.5 times its best time: 60 ms against a best of 20 ms is red', 0.6, function () {
  return !!W.timed && markIn(W.timed.out, 'timed, with a reason, past 1.5 times its best time') === '❌';
});

test.run('a suite whose tests wait for the world runs to its end', 0.4, async function () {
  W.waited = await runSuite(W.tree.run, 'spirit/zzprobe/test/waited.js', [], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'spirit', 'zzprobe', 'waitedTimes.json') });
  return /Test completed\./.test(W.waited.out) || false;
}, { why: 'it runs a planted suite whose tests wait, as a process' });
test.run('what a test waits for the world is not its own time: 100 ms of it against the least limit of 50 is green', 0.6, function () {
  return /✅/.test(lineOf(W.waited && W.waited.out, 'waited, on the world longer than its limit'));
});
test.run('after the world came, the limit counts on: 100 ms of its own against the least limit of 50 is red', 0.6, function () {
  return /❌/.test(lineOf(W.waited && W.waited.out, 'waited, and then past its limit itself'));
});

test.run('a test\'s result reaches the node before the next test, blocking the process for 300 ms, ends', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/burst.js');
  const m = /zzBlockEnded (\d+)/.exec(run.out);
  const at = W.node.landed['spirit/zzprobe/test/burst.js|burst, a quick one'];
  return (!!m && Number(at) > 0 && Number(at) < Number(m[1]) - 200) || false;
}, { why: 'it runs a planted suite whose second test blocks the process for 300 ms' });

test.run('a suite that sets a stand-in global spirit object still gets its results recorded on the node', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/standin.js');
  const got = (W.node.sets || []).filter(function (a) { return a.suite === 'spirit/zzprobe/test/standin.js' && a.test === 'stand-in, it passes'; });
  return got.length === 1 && got[0].verified === true && run.code === 0;
}, { why: 'it runs a planted suite as a process' });
test.run('a suite that sets a stand-in window with a spirit of its own, as element suites do, still gets its results recorded: the types its reports are checked by are the real spirit object\'s', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/windowed.js');
  const got = (W.node.sets || []).filter(function (a) { return a.suite === 'spirit/zzprobe/test/windowed.js' && a.test === 'windowed, it passes'; });
  return got.length === 1 && got[0].verified === true && run.code === 0;
}, { why: 'it runs a planted suite as a process' });
test.run('a report the node refuses is sent once, never again, counted lost, and the suite ends red', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/refused.js');
  const sent = (W.node.sets || []).filter(function (a) { return a.suite === 'spirit/zzprobe/test/refused.js' && a.test === 'refused, sent once'; });
  return sent.length === 1 && run.code !== 0 && /are lost/.test(run.out);
}, { why: 'it runs a planted suite as a process' });

const MANY = [
  "'use strict';",
  "const test = " + REPORTER + ";",
  "for (let k = 0; k < 5; k++) test.forScript('spirit/zzmany/s' + k + '.js', function () { for (let i = 0; i < 10; i++) test.run('many ' + k + ' ' + i, 0.2, function () { process.stdout.write('ENDED ' + k + ' ' + Date.now() + '\\n'); return true; }); });",
].join('\n') + '\n';
const M = {};
test.run('a planted suite of five scripts, ten quick tests each, runs against a node that takes 30 ms to answer each report, under the bar for a sleep', 0.2, async function () {
  if (!W.tree || !W.node) return false;
  M.node = W.node.many;
  M.tree = W.tree;
  fs.mkdirSync(path.join(M.tree.run, 'spirit', 'zzmany', 'test'), { recursive: true });
  for (let k = 0; k < 5; k++) fs.writeFileSync(path.join(M.tree.run, 'spirit', 'zzmany', 's' + k + '.js'), "'use strict';\n");
  fs.writeFileSync(path.join(M.tree.run, 'spirit', 'zzmany', 'test', 'many.js'), MANY);
  const r = await runSuite(M.tree.run, 'spirit/zzmany/test/many.js');
  M.ended = {};
  String(r.out).split('\n').forEach(function (l) { const m = /^ENDED (\d) (\d+)$/.exec(l.trim()); if (m) { const k = Number(m[1]); M.ended[k] = M.ended[k] || []; M.ended[k].push(Number(m[2])); } });
  return [0, 1, 2, 3, 4].every(function (k) { return (M.ended[k] || []).length === 10; }) || false;
}, { setup: true, why: 'it runs a planted suite of five scripts whose reports the fake node answers after 30 ms' });
test.run('the next script does not wait for the reports of the one before it: the 50 tests of five scripts end within 700 ms though each report takes 30 ms, which waited for would be 1.5 s', 0.6, function () {
  if (!M.ended || Object.keys(M.ended).length !== 5) return false;
  const at = [].concat.apply([], Object.keys(M.ended).map(function (k) { return M.ended[k]; }));
  return (Math.max.apply(null, at) - Math.min.apply(null, at) < 700) || false;
});
test.run('each script\'s suite.set reaches the node after every result of that script, and once', 0.6, function () {
  if (!M.node) return false;
  return [0, 1, 2, 3, 4].every(function (k) {
    const script = 'spirit/zzmany/s' + k + '.js';
    const got = M.node.results[script] || {};
    const at = Object.keys(got).map(function (t) { return got[t]; });
    const set = M.node.sets[script] || [];
    return at.length === 14 && set.length === 1 && set[0] >= Math.max.apply(null, at);
  }) || false;
});
test.after(function () {
  try { if (W.node) W.node.close(); } catch (e) {  }
  [W.dirtyChrome, W.cleanChrome].forEach(function (c) { try { if (c) c.close(); } catch (e) {  } });
  [W.tree].forEach(function (t) { try { if (t) SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(t); } catch (e) {  } });
});

const SLEEP_ROW = 'no test sleeps on a fixed timer: every wait ends when what it waits for comes';
const sleepRowOf = function (suite) { return ((W.node && W.node.sets) || []).filter(function (a) { return a && a.suite === suite && a.test === SLEEP_ROW; }); };
test.run('a suite whose test waits out a timer of 150 ms, whatever its callback, gets the reporter\'s own test row, no test sleeps on a fixed timer, red, and fails', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/sleepy.js');
  const rows = sleepRowOf('spirit/zzprobe/test/sleepy.js');
  return (run.code !== 0 && markIn(run.out, SLEEP_ROW) === '❌' && rows.length === 1 && rows[0].verified === false) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a suite whose test waits out an until of 150 ms for what never comes gets the no-sleep row red, and fails', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/watcher.js');
  const rows = sleepRowOf('spirit/zzprobe/test/watcher.js');
  return (run.code !== 0 && markIn(run.out, SLEEP_ROW) === '❌' && rows.length === 1 && rows[0].verified === false) || false;
}, { why: 'it runs a planted suite as a process' });
const GLOBALS_ROW = 'the suite adds no name to the global object or to process but spirit';
const globalsRowOf = function (suite) { return ((W.node && W.node.sets) || []).filter(function (a) { return a && a.suite === suite && a.test === GLOBALS_ROW; }); };
test.run('a suite whose test puts a name on the global object gets the reporter\'s own test row, the suite adds no name to the global object, red, and fails', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/leaker.js');
  const rows = globalsRowOf('spirit/zzprobe/test/leaker.js');
  return (run.code !== 0 && markIn(run.out, GLOBALS_ROW) === '❌' && rows.length === 1 && rows[0].verified === false) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a suite that puts a name on the global object before it loads the reporter gets that row red too, and fails', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/early.js');
  const rows = globalsRowOf('spirit/zzprobe/test/early.js');
  return (run.code !== 0 && markIn(run.out, GLOBALS_ROW) === '❌' && rows.length === 1 && rows[0].verified === false) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a suite that puts no name on the global object gets that row green', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/bare.js');
  const rows = globalsRowOf('spirit/zzprobe/test/bare.js');
  return (run.code === 0 && markIn(run.out, GLOBALS_ROW) === '✅' && rows.length === 1 && rows[0].verified === true) || false;
}, { why: 'it runs a planted suite as a process' });
const REACH_ROW = 'no production module loads a file of a test folder';
test.run('a suite whose production script loads a file of its test folder, by a path built from pieces, gets that row red, naming both files', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/reach.js');
  const rows = ((W.node && W.node.sets) || []).filter(function (a) { return a && a.suite === 'spirit/zzprobe/test/reach.js' && a.test === REACH_ROW; });
  return (run.code !== 0 && markIn(run.out, REACH_ROW) === '❌' && /spirit\/zzprobe\/reach\.js loads spirit\/zzprobe\/test\/helper\.js/.test(run.out) && rows.length === 1 && rows[0].verified === false) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a suite whose production code loads nothing of a test folder gets that row green', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/bare.js');
  const rows = ((W.node && W.node.sets) || []).filter(function (a) { return a && a.suite === 'spirit/zzprobe/test/bare.js' && a.test === REACH_ROW; });
  return (run.code === 0 && markIn(run.out, REACH_ROW) === '✅' && rows.length >= 1 && rows.every(function (r) { return r.verified === true; })) || false;
}, { why: 'it runs a planted suite as a process' });
function fakeChrome(answer) {
  const crypto = require('crypto');
  const srv = http.createServer(function (req, res) {
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify([{ type: 'page', webSocketDebuggerUrl: 'ws://127.0.0.1:' + srv.address().port + '/page' }]));
  });
  srv.on('upgrade', function (req, sock) {
    const accept = crypto.createHash('sha1').update(String(req.headers['sec-websocket-key']) + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
    sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
    let buf = Buffer.alloc(0);
    sock.on('error', function () {  });
    sock.on('data', function (d) {
      buf = Buffer.concat([buf, d]);
      while (buf.length >= 2) {
        const op = buf[0] & 15;
        let len = buf[1] & 127;
        let at = 2;
        if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); at = 4; }
        const mask = (buf[1] & 128) ? buf.slice(at, at + 4) : null;
        if (mask) at += 4;
        if (buf.length < at + len) return;
        const body = Buffer.from(buf.slice(at, at + len));
        if (mask) for (let i = 0; i < body.length; i++) body[i] ^= mask[i & 3];
        buf = buf.slice(at + len);
        if (op === 8) { sock.end(); return; }
        if (op !== 1) continue;
        let o = null; try { o = JSON.parse(body.toString()); } catch (e) { o = null; }
        if (!o) continue;
        const out = Buffer.from(JSON.stringify({ id: o.id, result: { result: { value: answer(String((o.params && o.params.expression) || '')) } } }));
        const head = out.length < 126 ? Buffer.from([129, out.length]) : Buffer.from([129, 126, out.length >> 8, out.length & 255]);
        sock.write(Buffer.concat([head, out]));
      }
    });
  });
  return new Promise(function (resolve) { srv.listen(0, '127.0.0.1', function () { resolve(srv); }); });
}
const PAGE_SUITE = 'spirit/zzprobe/test/page.js';
const PAGE_CHECK = 'page, it passes in node while its page throws and loads a file of a test folder';
function dirtyPage(expr) {
  if (/"errors"/.test(expr)) return JSON.stringify([{ at: 0, what: 'Error: zz planted page throw' }]);
  if (/"loads"/.test(expr)) return JSON.stringify([{ at: 0, file: 'spirit/zzprobe/test/helper.js', stack: 'Error\n    at root.fetch (<anonymous>:1:1)\n    at load (http://127.0.0.1:1/spirit/zzprobe/pagereach.js:1:1)' }]);
  return '[]';
}
function pageRun() {
  if (!W.pageRun) W.pageRun = fakeChrome(dirtyPage).then(function (c) { W.dirtyChrome = c; return runSuite(W.tree.run, PAGE_SUITE, [], { SPIRIT_CHROME_PORT: String(c.address().port) }); });
  return W.pageRun;
}
const pageRows = function (title) { return ((W.node && W.node.sets) || []).filter(function (a) { return a && a.suite === PAGE_SUITE && a.test === title; }); };
test.run('a check during which a page throws is red, and the page\'s error is printed', 0.6, async function () {
  const run = await pageRun();
  const rows = pageRows(PAGE_CHECK);
  return (run.code !== 0 && markIn(run.out, PAGE_CHECK) === '❌' && /a page threw during .*zz planted page throw/.test(run.out) && rows.length === 1 && rows[0].verified === false) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a page in which a production script loads a file of a test folder gets that row red, naming both files', 0.6, async function () {
  const run = await pageRun();
  const rows = pageRows(REACH_ROW);
  return (markIn(run.out, REACH_ROW) === '❌' && /spirit\/zzprobe\/pagereach\.js loads spirit\/zzprobe\/test\/helper\.js/.test(run.out) && rows.length === 1 && rows[0].verified === false) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a page that throws nothing and loads no file of a test folder leaves the check and that row green', 0.6, async function () {
  const c = await fakeChrome(function () { return '[]'; });
  W.cleanChrome = c;
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/bare.js', [], { SPIRIT_CHROME_PORT: String(c.address().port) });
  return (run.code === 0 && markIn(run.out, REACH_ROW) === '✅' && markIn(run.out, 'bare, it passes and puts no name anywhere') === '✅') || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a suite that waits only for conditions, an until among them, under limits it clears, and pauses under 100 ms, gets that row green', 0.6, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/awake.js');
  const rows = sleepRowOf('spirit/zzprobe/test/awake.js');
  return (run.code === 0 && markIn(run.out, SLEEP_ROW) === '✅' && rows.length === 1 && rows[0].verified === true) || false;
}, { why: 'it runs a planted suite as a process' });

const CUT_MS = spirit.requireScript('spirit/app/testicle/engine/limits/script.js').firstResultMs();
test.run('the probe suite runs to its end', 0.2, async function () {
  W.probe = await W.probeRun;
  return /Test completed\./.test(W.probe.out) || false;
}, { why: 'it waits for the planted suite started at the start, whose check that never answers is cut at 5 s' });
test.run('a body returning true passes, its title printed with ✅', 0.2, function () {
  return passed('it passes');
});
test.run('a body returning false fails, its title printed with ❌', 0.2, function () {
  return failed('it fails with false');
});
test.run('a body that throws fails, its title printed with ❌', 0.2, function () {
  return failed('it throws');
});
test.run('a body that rejects fails, its title printed with ❌', 0.2, function () {
  return failed('it rejects');
});
test.run('a body past its time limit fails, its title printed with ❌', 0.2, function () {
  return failed('it never answers');
});
test.run('a body that never yields and answers past its limit fails, its title printed with ❌', 0.4, function () {
  return failed('a body that never yields and runs past its limit');
});
test.run('a check with no measured time is held to one second', 0.6, function () {
  return (test.limitFor('function () { return zzNeverTimed(); }') === 1000 && test.limitFor('async function () { return zzNeverTimedEither(); }') === 1000) || false;
});
test.run('a check past the limit handed to it as 1.5 times its best time runs on and fails: 90 ms against 60', 0.6, function () {
  return failed('past its handed limit');
});
test.run('a module loading the spirit object after a report finds it global', 0.2, function () {
  return passed('the spirit object stays global after a report');
});
test.run('the tests after a crash and a hang still run', 0.2, function () {
  return passed('it passes after a hang');
});
test.run('test.after runs once every test has run', 0.2, function () {
  return fs.existsSync(path.join(W.tree.run, 'spirit', 'zzprobe', 'test', 'after.txt')) || false;
});
test.run('the completion line counts every test, the reporter\'s own no-sleep, one-check-at-a-time, no-test-reach and no-global-name rows too, and the exit code says a test failed', 0.2, function () {
  return (/✅:6\s+❌:8/.test(W.probe.out) && W.probe.code === 1) || false;
});
test.run('each test is reported to spirit.app.testicle.testicle.result of the node of its checkout, once', 0.2, function () {
  const titles = ['it passes', 'the spirit object stays global after a report', 'it fails with false', 'it throws', 'it rejects', 'it never answers', 'a security check', 'it passes after a hang'];
  const counts = titles.map(function (t) { return setOf(t).length; });
  return counts.every(function (n) { return n === 1; }) || false;
});
test.run('a report carries the tested script and the suite, scoped to run://', 0.2, function () {
  const s = setOf('it passes')[0] || {};
  return (s.script === 'spirit/zzprobe/probe.js' && s.suite === 'spirit/zzprobe/test/probe.js') || false;
});
test.run('a report carries the title as the test, and the result', 0.2, function () {
  const p = setOf('it passes')[0] || {};
  const f = setOf('it fails with false')[0] || {};
  return (p.test === 'it passes' && p.verified === true && f.test === 'it fails with false' && f.verified === false) || false;
});
test.run('a report carries testHash, the hash of its own test\'s block, different for different tests', 0.4, function () {
  const p = setOf('it passes')[0] || {};
  const f = setOf('it fails with false')[0] || {};
  return (typeof p.testHash === 'string' && p.testHash.length > 0 && typeof f.testHash === 'string' && f.testHash.length > 0 && p.testHash !== f.testHash) || false;
});
test.run('the report of a test that held carries ms, a whole number of milliseconds of 0 or more', 0.4, function () {
  const p = setOf('it passes')[0] || {};
  return (p.verified === true && Number.isInteger(p.ms) && p.ms >= 0) || false;
});
test.run('a report carries the severity the test gives', 0.2, function () {
  const p = setOf('it passes')[0] || {};
  const sec = setOf('a security check')[0] || {};
  return (p.severity === 0.2 && sec.severity === 0.8) || false;
});
test.run('a crash and a hang are reported at 0.7', 0.2, function () {
  const sev = ['it throws', 'it rejects', 'it never answers'].map(function (t) { return (setOf(t)[0] || {}).severity; });
  return JSON.stringify(sev) === JSON.stringify([0.7, 0.7, 0.7]) || false;
});
test.run('a suite reports its success or failure for its script once, through spirit.app.testicle.suite.set', 0.4, function () {
  const got = successOf('spirit/zzprobe/test/probe.js');
  return (got.length === 1 && got[0].script === 'spirit/zzprobe/probe.js' && got[0].success === false) || false;
});
test.run('the probe suite runs with one test named', 0.2, async function () {
  const before = W.node.sets.length;
  W.alone = await runSuite(W.tree.run, 'spirit/zzprobe/test/probe.js', ['--test', 'it fails with false'], { SPIRIT_TEST_TIMES: path.join(W.tree.run, 'spirit', 'zzprobe', 'probeTimes.json') });
  W.alone.sets = W.node.sets.slice(before);
  return /Test completed\./.test(W.alone.out) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('one test named runs the sequence up to it, and no test after it', 0.2, function () {
  const ran = W.alone.sets.map(function (s) { return s.test; });
  return JSON.stringify(ran) === JSON.stringify(['it passes', 'the spirit object stays global after a report', 'it fails with false']) || false;
});
test.run('a checkout with no node runs the probe suite', 0.2, async function () {
  W.quiet = await W.quietRun;
  return true;
}, { setup: true, why: 'it waits for the planted suite started at the start, whose every call the fake node drops unanswered' });
test.run('with no node a suite still prints its lines, counts its reports lost and exits 1', 0.2, function () {
  return (markIn(W.quiet.out, 'it passes') === '✅' && /Test completed\./.test(W.quiet.out) && /are lost/.test(W.quiet.out) && W.quiet.code === 1) || false;
});
test.run('a suite whose tests have no time, or a long one, runs to its end', 0.4, async function () {
  W.stepped = await W.steppedRun;
  return /Test completed\./.test(W.stepped.out) || false;
}, { why: 'it waits for the planted suite started at the start, whose check that never answers is cut at 5 s' });
test.run('a test that takes three times its limit is red at once: one try, no doubled limit: 150 ms against the least limit of 50', 0.4, function () {
  const l = lineOf(W.stepped && W.stepped.out, 'stepped, takes three times its limit');
  return /❌/.test(l) || false;
});
test.run('a test that takes five times its limit is red: 250 ms against the least limit of 50', 0.4, function () {
  return /❌/.test(lineOf(W.stepped && W.stepped.out, 'stepped, takes five times its limit'));
});
test.run('a test that takes ten times its limit is red, as at five times: 500 ms against the least limit of 50', 0.4, function () {
  return /❌/.test(lineOf(W.stepped && W.stepped.out, 'stepped, takes ten times its limit'));
});
test.run('a test that never answers is red, cut at 5 s', 0.4, function () {
  return /❌/.test(lineOf(W.stepped && W.stepped.out, 'stepped, never answers'));
});
test.run('a test inside its fixed limit passes and says nothing of needing more', 0.4, function () {
  const l = lineOf(W.stepped && W.stepped.out, 'stepped, a fast one');
  return (/✅/.test(l) && !/needed/.test(l)) || false;
});
test.run('a test with a best time gets no step: 250 ms against a best of 20 ms is red, and says nothing of needing more', 0.4, function () {
  const l = lineOf(W.stepped && W.stepped.out, 'stepped, takes five times its limit');
  return (/❌/.test(l) && !/needed/.test(l)) || false;
});
test.run('a suite with a check that never answers runs to its end, the suite never stopped', 0.7, async function () {
  W.gapDone = await W.gap;
  W.gapWaitedDone = await W.gapWaited;
  return (/Test completed\./.test(W.gapDone.out) && /Test completed\./.test(W.gapWaitedDone.out)) || false;
}, { why: 'it waits for the planted suites started at the start, each with a check cut at 5 s' });
test.run('a check handed 1.5 times its best time of 5 s that never answers is cut at 5 s and red, and so is one waiting for a world that never comes: each planted run takes 5 s to 10 s', 0.7, function () {
  if (!W.gapDone || !W.gapWaitedDone) return false;
  const ran = [W.gapDone.ms, W.gapWaitedDone.ms].every(function (ms) { return ms >= CUT_MS - 200 && ms < 2 * CUT_MS; });
  return (/❌/.test(lineOf(W.gapDone.out, 'its best time 5 s, it never answers')) && /❌/.test(lineOf(W.gapWaitedDone.out, 'it waits for a world that never comes')) && ran) || false;
});
test.run('the check after a check cut at 5 s runs, and passes', 0.7, function () {
  return /✅/.test(lineOf(W.gapDone && W.gapDone.out, 'it runs after them'));
});
const ONE_ROW = 'no check starts while another check still runs';
test.run('a suite whose next check starts while a check cut at 5 s still runs gets the reporter\'s own test row, no check starts while another check still runs, red, naming both checks', 0.9, function () {
  const out = (W.gapDone && W.gapDone.out) || '';
  const rows = ((W.node && W.node.gapSets) || []).filter(function (a) { return a && a.test === ONE_ROW; });
  return (markIn(out, ONE_ROW) === '❌' && /the check it runs after them started while still running: its best time 5 s, it never answers/.test(out) && rows.length === 1 && rows[0].verified === false) || false;
});
test.run('a suite whose checks each end before the next starts gets the row no check starts while another check still runs green', 0.9, async function () {
  const run = await runSuite(W.tree.run, 'spirit/zzprobe/test/sleepy.js');
  const rows = ((W.node && W.node.sets) || []).filter(function (a) { return a && a.suite === 'spirit/zzprobe/test/sleepy.js' && a.test === ONE_ROW; });
  return (markIn(run.out, ONE_ROW) === '✅' && rows.length >= 1 && rows.every(function (r) { return r.verified === true; })) || false;
}, { why: 'it runs a planted suite as a process' });
test.run('a suite not started by testicle refuses to run: started with no testicle run mark it says so, runs no test, reports nothing and exits 1', 0.9, async function () {
  if (!W.tree) return false;
  const before = W.node.sets.length;
  const r = await new Promise(function (resolve) {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k)) delete env[k]; });
    const kid = childNode.start({ args: spirit.requireScript('spirit/path/script.js').startArgs('spirit/zzprobe/test/probe.js', []), cwd: W.tree.run, env: env });
    let out = '';
    kid.onStdout(function (c) { out += c; });
    kid.onStderr(function (c) { out += c; });
    kid.done.then(function (d) { resolve({ code: d.exitCode, out: out }); });
  });
  return (r.code === 1 && /a suite runs only when testicle starts it/.test(r.out) && markIn(r.out, 'it passes') === '' && W.node.sets.length === before) || false;
}, { why: 'it starts the planted suite as a process' });
test.run('a suite handed a copied testicle run mark, but started by no run of testicle, refuses to run: its process noted in no pid folder of that run, it says so, runs no test, reports nothing and exits 1', 0.9, async function () {
  if (!W.tree) return false;
  const before = W.node.sets.length;
  const r = await new Promise(function (resolve) {
    const env = Object.assign({}, process.env);
    Object.keys(env).forEach(function (k) { if (/^SPIRIT_/.test(k) && k !== test.runVariables[0]) delete env[k]; });
    const kid = childNode.start({ args: spirit.requireScript('spirit/path/script.js').startArgs('spirit/zzprobe/test/probe.js', []), cwd: W.tree.run, env: env });
    let out = '';
    kid.onStdout(function (c) { out += c; });
    kid.onStderr(function (c) { out += c; });
    kid.done.then(function (d) { resolve({ code: d.exitCode, out: out, mark: env[test.runVariables[0]] }); });
  });
  return (!!r.mark && r.code === 1 && /a suite runs only when testicle starts it/.test(r.out) && markIn(r.out, 'it passes') === '' && W.node.sets.length === before) || false;
}, { why: 'it starts the planted suite as a process' });
