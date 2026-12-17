'use strict';


const LOADER = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/job/client/script.js';
const SPIRIT_DATA = path.join(RUN, 'spirit', 'client', 'script.js');

const same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
const SENDER = 'Ab+c/DeF0123456789abcdefghijklmnopqrstuvwxy=';

function world() {
  const win = { JSON: JSON, Object: Object, Array: Array, String: String, Number: Number, Map: Map, Math: Math, Date: Date, unescape: unescape, encodeURIComponent: encodeURIComponent };
  win.window = win;
  win.spirit = {};
  vm.createContext(win);
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(win.spirit, null, { window: win, real: ['spirit/client/script.js', SUBJECT] });
  win.spirit.requireScript('spirit/client/script.js');
  const D = win.spirit.client;
  const translators = [];
  const add = D.addTranslator;
  D.addTranslator = function (t) { translators.push(t); return add(t); };
  win.spirit.requireScript(SUBJECT);
  const X = win.spirit.job && win.spirit.job.client;
  return { win: win, D: D, X: X, translators: translators,
    job: function (job, from) { D.takeJob(job, from || SENDER); } };
}

let w = null;

test.run('in node, loaded by requiring its api.js, spirit/job/script.js, it stands at spirit.job.client', 0.2, async function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const S = globalThis.spirit;
  let threw = null;
  try { await S.requireScript('spirit/job/script.js'); } catch (e) { threw = e; }
  const X = S.job && S.job.client;
  return (!threw && !!X && typeof X === 'object') || false;
}, test.limit.quick);
test.run('run beside spirit.client, it makes its branch there', 0.2, function () {
  try { w = world(); } catch (e) { w = null; return false; }
  return (!!w.X && typeof w.X === 'object') || false;
}, test.limit.quick);

const W = {};
const gone = function (id, from) { w.translators.forEach(function (t) { if (typeof t.onDelete === 'function') t.onDelete({ id: id, fromNode: w.D.nodeId(from || SENDER) }, w.D); }); };

test.run('every job is kept as it came, without the node it came from', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'j1', kind: 'transient', status: 'running', app: { n: 1 } });
  const j = w.X.job('j1');
  return (!!j && j.status === 'running' && j.kind === 'transient' && !('fromNode' in j)) || false;
}, test.limit.quick);
test.run('a job\'s event is its app object, kept once until it differs', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'j1', kind: 'transient', status: 'running', app: { n: 1 }, updatedAt: 2 });
  w.job({ id: 'j1', kind: 'transient', status: 'running', app: { n: 2 }, updatedAt: 3 });
  const e = w.X.events('j1');
  return (e.length === 2 && e[0].json === JSON.stringify({ n: 1 }) && e[1].json === JSON.stringify({ n: 2 }) && e[1].at === 3) || false;
}, test.limit.quick);
test.run('the fs job\'s event is the tree command its change carries', 0.2, function () {
  if (!w) return false;
  const c = { op: 'createFile', path: 'a.txt' };
  w.job({ id: 'spirit.fs', kind: 'permanent', data: { command: c }, app: { other: 1 } });
  const e = w.X.events('spirit.fs');
  return (e.length === 1 && e[0].json === JSON.stringify(c)) || false;
}, test.limit.quick);
test.run('a job of the node\'s own keeps the newest of each kind of news on its one row', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'spirit', kind: 'permanent', data: { stats: { up: 1 } } });
  w.job({ id: 'spirit', kind: 'permanent', data: { join: { step: 2 } } });
  w.job({ id: 'spirit', kind: 'permanent', data: { stats: { up: 3 } } });
  const d = (w.X.job('spirit') || {}).data;
  return same(d, { stats: { up: 3 }, join: { step: 2 } }) || false;
}, test.limit.quick);
test.run('the event of a job of the node\'s own is its data, each time it changes', 0.2, function () {
  if (!w) return false;
  const e = w.X.events('spirit');
  return (e.length === 3 && e[1].json === JSON.stringify({ join: { step: 2 } })) || false;
}, test.limit.quick);
test.run('a job kept again without news of its own kind replaces the row', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'j1', kind: 'transient', status: 'done', app: { n: 2 } });
  return (w.X.job('j1').status === 'done' && w.X.events('j1').length === 2) || false;
}, test.limit.quick);
test.run('the events kept are the last eventWindow, the oldest falling off the top', 0.2, function () {
  if (!w) return false;
  const n = w.X.eventWindow;
  if (!(n > 0)) return false;
  for (let i = 0; i < n + 5; i++) w.job({ id: 'j2', kind: 'transient', app: { i: i } });
  const e = w.X.events('j2');
  return (e.length === n && e[0].json === JSON.stringify({ i: 5 }) && e[n - 1].json === JSON.stringify({ i: n + 4 })) || false;
}, test.limit.quick);
test.run('a job with no id keeps nothing, and job and events asked of no id answer null and none', 0.2, function () {
  if (!w) return false;
  const before = Object.keys(w.X.jobs()).length;
  w.job({ status: 'running', app: { x: 1 } });
  return (Object.keys(w.X.jobs()).length === before && w.X.job('') === null && same(w.X.events(''), []) && same(w.X.events('nope'), [])) || false;
}, test.limit.quick);
test.run('jobs answers every job kept, by its id', 0.2, function () {
  if (!w) return false;
  return same(Object.keys(w.X.jobs()).sort(), ['j1', 'j2', 'spirit', 'spirit.fs']) || false;
}, test.limit.quick);
test.run('find answers the first job its test is true of, or null', 0.2, function () {
  if (!w) return false;
  const f = w.X.find(function (j) { return j.status === 'done'; });
  return (!!f && f.id === 'j1' && w.X.find(function () { return false; }) === null && w.X.find('not a function') === null) || false;
}, test.limit.quick);
test.run('watch, handed a function alone, hears each job by its id, and nothing once released', 0.2, function () {
  if (!w) return false;
  const heard = [];
  const off = w.X.watch(function (id, j) { heard.push([id, j && j.status]); });
  w.job({ id: 'j3', kind: 'transient', status: 'queued' });
  off();
  w.job({ id: 'j3', kind: 'transient', status: 'running' });
  return same(heard, [['j3', 'queued']]) || false;
}, test.limit.quick);
test.run('watch, handed an id and a function, hears that one job each time it is written, and nothing once released', 0.2, function () {
  if (!w) return false;
  const heard = [];
  const off = w.X.watch('j3', function (j) { heard.push(j && j.status); });
  w.job({ id: 'j3', kind: 'transient', status: 'done' });
  w.job({ id: 'j1', kind: 'transient', status: 'again' });
  off();
  w.job({ id: 'j3', kind: 'transient', status: 'later' });
  return (same(heard, ['done']) && typeof w.X.watch('', function () {}) === 'function') || false;
}, test.limit.quick);
const later = function (ms) { const real = w.win.__realDate || w.win.Date; w.win.__realDate = real; w.win.Date = Object.assign(function () { return new real(...arguments); }, { now: function () { return real.now() + ms; }, UTC: real.UTC, parse: real.parse }); };
const nowAgain = function () { if (w.win.__realDate) w.win.Date = w.win.__realDate; };
test.run('a job that ended and is deleted by the stream stays until its ticks stop, and answers no more five seconds after the last', 0.2, function () {
  if (!w) return false;
  w.job({ id: 'j1', kind: 'transient', status: 'completed', app: { n: 9 } });
  gone('j1');
  const before = w.X.job('j1');
  later(6000);
  const after = w.X.job('j1');
  nowAgain();
  return (!!before && before.status === 'completed' && after === null && !!w.X.job('j2')) || false;
}, test.limit.quick);
test.run('a job the stream deletes while it runs, no end told, still answers as running: its row stays', 0.8, function () {
  if (!w) return false;
  w.job({ id: 'jrun', kind: 'transient', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: 1, total: 4, text: 'zz' } } });
  gone('jrun');
  const j = w.X.job('jrun');
  return (!!j && j.status === 'running' && !!w.X.find(function (x) { return x.id === 'jrun'; })) || false;
}, test.limit.quick);
const tick = function (id) { w.job({ id: id, alive: true }); };
test.run('it stays for under five seconds without a tick and goes after them: the page\'s clock at the read decides', 0.8, function () {
  if (!w) return false;
  later(4000);
  const before = w.X.job('jrun');
  later(6000);
  const after = w.X.job('jrun');
  nowAgain();
  return (!!before && before.status === 'running' && after === null) || false;
}, test.limit.quick);
test.run('a tick, {id, alive: true}, keeps a running job: five seconds count from the last tick, not from its row', 0.8, function () {
  if (!w) return false;
  w.job({ id: 'jtick', kind: 'transient', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', text: 'zz' } } });
  gone('jtick');
  later(4000);
  tick('jtick');
  later(8000);
  const kept = w.X.job('jtick');
  later(10000);
  const after = w.X.job('jtick');
  nowAgain();
  return (!!kept && kept.status === 'running' && after === null) || false;
}, test.limit.quick);
test.run('a tick adds no row and changes no row: the job answers as it did, and a tick for a job the page does not hold makes none', 0.8, function () {
  if (!w) return false;
  w.job({ id: 'jtick2', kind: 'transient', status: 'running', updatedAt: 5, app: { job: { state: 'progress', text: 'kept words' } } });
  tick('jtick2');
  tick('jnobody');
  const j = w.X.job('jtick2');
  return (!!j && j.app.job.text === 'kept words' && j.status === 'running' && w.X.job('jnobody') === null) || false;
}, test.limit.quick);
test.run('a job that told its end and is then deleted is not running, and goes when its ticks stop, as any other', 0.8, function () {
  if (!w) return false;
  w.job({ id: 'jend', kind: 'transient', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', done: 1, total: 2, text: 'zz' } } });
  w.job({ id: 'jend', kind: 'transient', status: 'completed', updatedAt: Date.now() + 1, app: { job: { state: 'end' } } });
  gone('jend');
  const before = w.X.job('jend');
  const runs = w.X.running('jend');
  later(6000);
  const after = w.X.job('jend');
  nowAgain();
  return (!!before && runs === false && after === null) || false;
}, test.limit.quick);
test.run('a job that comes back after the delete is the row it sends, and stays while it keeps sending', 0.8, function () {
  if (!w) return false;
  w.job({ id: 'jback', kind: 'transient', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', text: 'one' } } });
  gone('jback');
  w.job({ id: 'jback', kind: 'transient', status: 'running', updatedAt: Date.now() + 1, app: { job: { state: 'progress', text: 'two' } } });
  later(4000);
  const j = w.X.job('jback');
  nowAgain();
  return (!!j && j.app.job.text === 'two') || false;
}, test.limit.quick);
const jobIn = function (id, status, state) { w.job({ id: id, kind: 'transient', status: status, updatedAt: Date.now(), app: { job: { state: state, text: 'zz' } } }); };
test.run('running(id) is true for a row not ended whose own state is start, running or progress', 0.8, function () {
  if (!w || typeof w.X.running !== 'function') return false;
  ['start', 'running', 'progress'].forEach(function (st) { jobIn('jr-' + st, 'running', st); });
  return ['start', 'running', 'progress'].every(function (st) { return w.X.running('jr-' + st) === true; }) || false;
}, test.limit.quick);
test.run('running(id) is false for a one-shot app whose own row says running all the time while its state says no run goes (end, done), for an ended row, and for an id the page does not hold', 0.8, function () {
  if (!w || typeof w.X.running !== 'function') return false;
  jobIn('jr-idle1', 'running', 'end');
  jobIn('jr-idle2', 'running', 'done');
  jobIn('jr-over', 'completed', 'progress');
  jobIn('jr-failed', 'failed', 'progress');
  return ['jr-idle1', 'jr-idle2', 'jr-over', 'jr-failed', 'jr-nobody', ''].every(function (id) { return w.X.running(id) === false; }) || false;
}, test.limit.quick);
test.run('running(id) follows the row: a row that goes from progress to end answers false at once, and a deleted running row is still running within five seconds of its last tick', 0.8, function () {
  if (!w || typeof w.X.running !== 'function') return false;
  jobIn('jr-flip', 'running', 'progress');
  const before = w.X.running('jr-flip');
  jobIn('jr-flip', 'running', 'end');
  const after = w.X.running('jr-flip');
  jobIn('jr-held', 'running', 'progress');
  gone('jr-held');
  later(4000);
  const held = w.X.running('jr-held');
  later(6000);
  const late = w.X.running('jr-held');
  nowAgain();
  return (before === true && after === false && held === true && late === false) || false;
}, test.limit.quick);
const nodeWorld = function () {
  require(path.join(RUN, 'spirit', 'script.js'));
  const S = globalThis.spirit;
  return Promise.resolve(S.requireScript('spirit/job/script.js')).then(function () { return { D: S.requireScript('spirit/client/script.js'), X: S.job && S.job.client }; });
};
const shedCap = async function (body) {
  const n = await nodeWorld();
  if (!n.X || typeof n.D.byteCap !== 'function' || typeof n.D.takeJob !== 'function') return false;
  const was = n.D.byteCap();
  n.D.byteCap(20000);
  try { return await body(n.D, n.X); } finally { n.D.byteCap(was); }
};
test.run('a running job survives a flood of the file tree\'s events: its row is still there when the store is past its cap, the spirit.fs events being shed first', 0.9, function () {
  return shedCap(function (D, X) {
    D.takeJob({ id: 'jcap-run', kind: 'transient', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', text: 'zz' } } }, SENDER);
    for (let i = 0; i < 300; i++) D.takeJob({ id: 'spirit.fs', kind: 'permanent', status: 'running', updatedAt: Date.now() + i, data: { command: { op: 'writeFile', path: 'spirit/x/file' + i + '.js', note: 'y'.repeat(60) } } }, SENDER);
    const j = X.job('jcap-run');
    return (!!j && j.status === 'running' && X.running('jcap-run') === true) || false;
  });
}, test.limit.quick);
test.run('past the cap, ended jobs are shed before a running one, however old the running one is', 0.9, function () {
  return shedCap(function (D, X) {
    D.takeJob({ id: 'jcap-old', kind: 'transient', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', text: 'zz' } } }, SENDER);
    for (let i = 0; i < 200; i++) D.takeJob({ id: 'jcap-end' + i, kind: 'transient', status: 'completed', updatedAt: Date.now() + i, app: { job: { state: 'end', text: 'x'.repeat(80) } } }, SENDER);
    const ended = Object.keys(X.jobs()).filter(function (id) { return /^jcap-end/.test(id); });
    const j = X.job('jcap-old');
    return (ended.length > 0 && ended.length < 200 && !!j && j.status === 'running') || false;
  });
}, test.limit.quick);
test.run('one job that changes four hundred times with a fat row keeps its events within a few kilobytes and pushes no other running job out of the cache', 0.9, function () {
  if (!w) return false;
  w.D.byteCap(40000);
  w.job({ id: 'jquiet', kind: 'transient', status: 'running', updatedAt: Date.now(), app: { job: { state: 'progress', text: 'zz' } } });
  for (let i = 0; i < 400; i += 1) w.job({ id: 'jfat', kind: 'transient', status: 'running', updatedAt: Date.now() + i, app: { job: { state: 'progress', text: 'x'.repeat(1400) + i } } });
  const bytes = w.X.events('jfat').reduce(function (a, l) { return a + l.json.length; }, 0);
  return (!!w.X.job('jquiet') && !!w.X.job('jfat') && bytes <= 12000 && w.X.events('jfat').length > 1) || false;
}, test.limit.quick);
test.run('branch is the jobs\' whole path, spirit.job/ and its table, no node in it', 0.2, function () {
  if (!w) return false;
  const pre = 'spirit.job/';
  return (typeof w.X.branch === 'string' && w.X.branch.indexOf(pre) === 0 && w.X.branch.length > pre.length) || false;
}, test.limit.quick);
