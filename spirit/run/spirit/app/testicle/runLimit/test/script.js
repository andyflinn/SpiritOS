'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SUBJECT = 'spirit/app/testicle/runLimit/script.js';
const ROUTE = 'spirit/app/testicle/runLimit/test/script';
const ROOT = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });

let E = null;
let n = 0;
const { mock } = require('node:test');
const onClock = function (body) {
  mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  try { return body(function (ms) { mock.timers.tick(ms); }) || false; } finally { mock.timers.reset(); }
};
const open = function (text) {
  const f = path.join(ROOT, 'l' + (n++) + '.json');
  if (text !== undefined) fs.writeFileSync(f, text);
  const said = [];
  return { f: f, said: said, w: E.open(f, function (t) { said.push(t); }) };
};
const ONGOING = /^running everything took \d+ ms and runs on, past its limit 60$/;
const OVER = /^running everything took \d+ ms, past its limit 60$/;

test.run('spirit/app/testicle/runLimit/script.js exists and loads, handing out open', 0.2, function () {
  try { E = LOADER.requireScript(SUBJECT); } catch (e) { E = null; }
  return (!!E && typeof E.open === 'function') || false;
}, test.limit.quick);
test.run('open(file, say) answers get, set, start, end and alarm; get is 0 when the file is not there', 0.4, function () {
  if (!E) return false;
  const o = open();
  return (['get', 'set', 'start', 'end', 'alarm'].every(function (k) { return typeof o.w[k] === 'function'; }) && o.w.get() === 0 && o.w.alarm() === '' && !fs.existsSync(o.f)) || false;
}, test.limit.quick);
test.run('open reads the limit of the file as a count, and takes 0 for a file that is not JSON, holds no count, a negative, a fraction or a text', 0.4, function () {
  if (!E) return false;
  const good = open(JSON.stringify({ runLimit: 5000 })).w.get();
  const bad = ['not json', '{}', JSON.stringify({ runLimit: -3 }), JSON.stringify({ runLimit: 1.5 }), JSON.stringify({ runLimit: 'x' }), 'null'].map(function (t) { return open(t).w.get(); });
  return (good === 5000 && bad.every(function (v) { return v === 0; })) || false;
}, test.limit.quick);
test.run('set takes the whole part of what it is given, 0 for what is no number, answers it, keeps it for get, and writes the file as {"runLimit": n} with a newline, which the next open reads', 0.6, function () {
  if (!E) return false;
  const o = open();
  const a = o.w.set(1234.9);
  const text = fs.readFileSync(o.f, 'utf8');
  const kept = o.w.get() === 1234 && E.open(o.f, function () {}).get() === 1234;
  const b = o.w.set('x');
  const c = o.w.set(0);
  return (a === 1234 && text === '{"runLimit":1234}\n' && kept && b === 0 && c === 0 && o.w.get() === 0 && JSON.parse(fs.readFileSync(o.f, 'utf8')).runLimit === 0) || false;
}, test.limit.quick);
test.run('with no limit a run says nothing: start and end call say never, and the alarm stays empty', 0.4, function () {
  if (!E) return false;
  return onClock(function (pass) {
    const o = open();
    o.w.start();
    pass(150);
    o.w.end();
    return (o.said.length === 0 && o.w.alarm() === '') || false;
  });
}, test.limit.quick);
test.run('a run that goes on past its limit says "running everything took N ms and runs on, past its limit L" once when the limit passes, and alarm answers it', 0.6, function () {
  if (!E) return false;
  return onClock(function (pass) {
    const o = open(JSON.stringify({ runLimit: 60 }));
    o.w.start();
    pass(300);
    const during = o.said.slice();
    const text = o.w.alarm();
    o.w.end();
    return (during.length === 1 && ONGOING.test(during[0]) && text === during[0]) || false;
  });
}, test.limit.quick);
test.run('a run that ends past its limit says "running everything took N ms, past its limit L", and one that ends within it says nothing', 0.6, function () {
  if (!E) return false;
  return onClock(function (pass) {
    const slow = open(JSON.stringify({ runLimit: 60 }));
    slow.w.start();
    pass(200);
    slow.w.end();
    const fast = open(JSON.stringify({ runLimit: 5000 }));
    fast.w.start();
    pass(20);
    fast.w.end();
    return (slow.said.length === 2 && ONGOING.test(slow.said[0]) && OVER.test(slow.said[1]) && slow.w.alarm() === slow.said[1] && fast.said.length === 0 && fast.w.alarm() === '') || false;
  });
}, test.limit.quick);
test.run('end stops the timer: after a run ended within its limit nothing is said when the limit would have passed', 0.6, function () {
  if (!E) return false;
  return onClock(function (pass) {
    const o = open(JSON.stringify({ runLimit: 150 }));
    o.w.start();
    o.w.end();
    pass(350);
    return (o.said.length === 0 && o.w.alarm() === '') || false;
  });
}, test.limit.quick);
test.run('the next start after an alarm says the empty text once, and arms the limit again; a start with nothing to clear says nothing', 0.6, function () {
  if (!E) return false;
  return onClock(function (pass) {
    const o = open(JSON.stringify({ runLimit: 60 }));
    o.w.start();
    pass(200);
    o.w.end();
    const before = o.said.length;
    o.w.start();
    const cleared = o.said.slice(before);
    pass(250);
    const again = o.said.slice(before + 1);
    o.w.end();
    return (cleared.length === 1 && cleared[0] === '' && again.length === 1 && ONGOING.test(again[0])) || false;
  });
}, test.limit.quick);
test.run('a limit set takes effect at the next start: the run going keeps the limit it started with', 0.6, function () {
  if (!E) return false;
  return onClock(function (pass) {
    const o = open();
    o.w.start();
    o.w.set(60);
    pass(200);
    const none = o.said.length === 0;
    o.w.end();
    const afterEnd = o.said.length === 0;
    o.w.start();
    pass(250);
    const said = o.said.length === 1 && ONGOING.test(o.said[0]);
    o.w.end();
    return (none && afterEnd && said) || false;
  });
}, test.limit.quick);
test.run('the module knows nothing of the engine: its script requires no app server, no database and no engine', 0.4, function () {
  let c = ''; try { c = fs.readFileSync(path.join(RUN, SUBJECT), 'utf8'); } catch (e) { return false; }
  return (c.length > 0 && !/appServer|node:sqlite|testicle\/engine/.test(c)) || false;
}, test.limit.quick);
