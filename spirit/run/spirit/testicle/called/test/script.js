'use strict';
const SPIRIT = spirit;
const jobRun = spirit.requireScript('spirit/job/run/script.js');
const crypto = require('crypto');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const C = SPIRIT.requireScript('spirit/testicle/called/script.js');

const LIMIT = { quick: 50, slow: 15000, long: 30000 };
const never = function () { return new Promise(function () {}); };

test.run('it hands out called, recorder and watchStarts', 0.4, function () {
  return (typeof C.called === 'function' && typeof C.recorder === 'function' && typeof C.watchStarts === 'function') || false;
}, test.limit.quick);

test.run('the recorder runs the checks handed to it one at a time, in order, each verdict under the script it was handed for', 0.6, async function () {
  const R = C.recorder(LIMIT, {});
  const marks = [];
  const slow = function () { marks.push('a in'); return new Promise(function (r) { setImmediate(function () { marks.push('a out'); r(true); }); }); };
  R.test.forScript('x.js', function () { R.test.run('a', 0.5, slow, test.limit.quick); });
  R.test.run('b', 0.5, function () { marks.push('b in'); return false; }, test.limit.quick);
  await R.until(function () { return R.verdicts.length === 2; });
  const v = R.verdicts;
  return (marks.join() === 'a in,a out,b in' && v[0].title === 'a' && v[0].script === 'x.js' && v[0].pass === true && v[1].title === 'b' && v[1].script === '' && v[1].pass === false) || false;
}, test.limit.quick);

test.run('a check that never answers is cut at 1.5 times the time handed for its body, and judged red', 0.6, async function () {
  const times = {};
  times[crypto.createHash('sha256').update(String(never)).digest('hex').slice(0, 32)] = 20;
  const R = C.recorder({ quick: 900, slow: 15000, long: 30000 }, times);
  const began = Date.now();
  R.test.run('it never answers', 0.5, never, test.limit.quick);
  await R.until(function () { return R.verdicts.length === 1; });
  const took = Date.now() - began;
  return (R.verdicts[0].cut === true && R.verdicts[0].pass === false && took >= 30 && took < 900) || false;
}, test.limit.quick);

test.run('a check with no time handed is cut at the quick limit', 0.6, async function () {
  const R = C.recorder(LIMIT, {});
  const began = Date.now();
  R.test.run('it never answers, with no time', 0.5, never, test.limit.quick);
  await R.until(function () { return R.verdicts.length === 1; });
  return (R.verdicts[0].cut === true && Date.now() - began >= LIMIT.quick) || false;
}, test.limit.quick);

test.run('watchStarts writes down every start asked of the job system, with its command and arguments, passes it on, and puts the job system back when told', 0.6, function () {
  const seen = [];
  const was = jobRun.run;
  const fake = function () { return 'passed on'; };
  jobRun.run = fake;
  let answer = null;
  let back = false;
  try {
    const stop = C.watchStarts(seen);
    answer = jobRun.run({ command: 'spirit-no-such-command', args: ['--port', '1'] });
    stop();
    back = jobRun.run === fake;
  } finally { jobRun.run = was; }
  return (answer === 'passed on' && back && seen.length === 1 && /spirit-no-such-command/.test(seen[0]) && /--port 1/.test(seen[0])) || false;
}, test.limit.quick);

test.run('called runs the main handed to it with the recorder and every option handed, waits for its checks, keeps each one\'s severity, runs its afters, then ends', 0.6, async function () {
  let handed = null;
  let afterRan = false;
  const main = function (argv, opts) {
    handed = { argv: argv, list: opts.list, run: opts.run, testicle: opts.testicle };
    opts.test.run('one', 0.5, function () { return true; }, test.limit.quick);
    opts.test.run('two', 0.7, function () { return Promise.resolve(false); }, test.limit.quick);
    opts.test.after(function () { afterRan = true; });
    return Promise.resolve();
  };
  const R = C.called(main, ['a.js'], { limit: LIMIT, list: ['L'], run: '/r', testicle: 'T' });
  await R.done;
  return (R.ended && afterRan && handed.argv[0] === 'a.js' && handed.list[0] === 'L' && handed.run === '/r' && handed.testicle === 'T' && R.verdicts.map(function (v) { return v.title + v.pass + v.severity; }).join() === 'onetrue0.5,twofalse0.7') || false;
}, test.limit.quick);

test.run('called does not end while the main handed to it holds, and ends once it releases', 0.6, async function () {
  let handed = null;
  const R = C.called(function (argv, opts) { handed = opts.test; handed.hold(); handed.run('held', 0.5, function () { return true; }, test.limit.quick); return Promise.resolve(); }, [], { limit: LIMIT });
  await R.until(function () { return R.verdicts.length === 1; });
  await new Promise(function (r) { setImmediate(r); });
  const whileHeld = R.ended;
  handed.release();
  await R.done;
  return (whileHeld === false && R.ended === true) || false;
}, test.limit.quick);

test.run('called writes down the starts asked while its main runs, and none after it ends', 0.6, async function () {
  const was = jobRun.run;
  jobRun.run = function () { return null; };
  let R = null;
  try {
    R = C.called(function () { jobRun.run({ command: 'spirit-no-such-command', args: ['--headless'] }); return Promise.resolve(); }, [], { limit: LIMIT });
    await R.done;
    jobRun.run({ command: 'spirit-no-such-command', args: ['--later'] });
  } finally { jobRun.run = was; }
  return (R.started.length === 1 && /--headless/.test(R.started[0])) || false;
}, test.limit.quick);
