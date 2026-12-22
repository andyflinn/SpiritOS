'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const LOAD = SPIRIT.requireScript('spirit/testicle/loadProbe/script.js');
const LAB = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const T = { tree: null };
test.after(function () {
  if (!T.tree) return;
  try { fs.rmSync(path.join(T.tree.run, 'spirit', 'zz'), { recursive: true, force: true }); } catch (e) {  }
  try { fs.rmSync(path.join(T.tree.run, 'zzWritten.txt'), { force: true }); } catch (e) {  }
});
function plantIn(rel, text) { const at = path.join(T.tree.run, rel); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, text); }

const KEEPS = 'spirit/zz/keeps/script.js';
const BREAKS = 'spirit/zz/breaks/script.js';
const LEAKS = 'spirit/zz/leaks/script.js';
const PRINTS = 'spirit/zz/prints/script.js';
const TIMES = 'spirit/zz/times/script.js';
const WIRES = 'spirit/zz/wires/script.js';
const WRITES = 'spirit/zz/writes/script.js';
const PROMISES = 'spirit/zz/promises/script.js';
const ENDS = 'spirit/zz/ends/script.js';
const LATE = 'spirit/zz/late/script.js';
const HEAD = "'use strict';\nrequire('../../script.js');\n";
const FILES = {};
FILES[KEEPS] = HEAD + 'module.exports = { kept: true };\n';
FILES[BREAKS] = HEAD + "throw new Error('zz broken');\n";
FILES[LEAKS] = HEAD + 'globalThis.zzLeak = 1;\nprocess.zzLeak = 1;\nmodule.exports = {};\n';
FILES[PRINTS] = HEAD + "console.log('zz said');\nmodule.exports = {};\n";
FILES[TIMES] = HEAD + 'setInterval(function () {}, 100000);\nmodule.exports = {};\n';
FILES[WIRES] = HEAD + "const s = require('net').connect(9, '127.0.0.1'); s.on('error', function () {});\nmodule.exports = {};\n";
FILES[WRITES] = HEAD + "require('fs').writeFileSync(require('path').join(__dirname, '..', '..', '..', 'zzWritten.txt'), 'x');\nmodule.exports = {};\n";
FILES[PROMISES] = HEAD + 'module.exports = Promise.resolve({});\n';
FILES[ENDS] = HEAD + 'globalThis.zzEnd = 1;\nprocess.exit(2);\n';
FILES[LATE] = HEAD + 'setTimeout(function () { globalThis.zzLate = 1; }, 20);\nmodule.exports = {};\n';

const R = {};
async function probed(rel) {
  if (!T.planted) T.planted = LAB.providedNode().then(function (n) { T.tree = n; Object.keys(FILES).forEach(function (f) { plantIn(f, FILES[f]); }); });
  await T.planted;
  if (!R[rel]) { const run = T.tree.run; R.queue = R[rel] = (R.queue || Promise.resolve()).then(function () { return LOAD.spawned(run, { rel: rel, iface: false }); }); }
  return R[rel];
}

test.run('it hands out askOf, measure, spawned and placeKeys', 0.4, function () {
  return (typeof LOAD.askOf === 'function' && typeof LOAD.measure === 'function' && typeof LOAD.spawned === 'function' && typeof LOAD.placeKeys === 'function') || false;
}, test.limit.quick);
test.run('placeKeys gives the keys under spirit of a script, without a last script', 0.4, function () {
  return (JSON.stringify(LOAD.placeKeys('spirit/zz/keeps/script.js')) === '["zz","keeps"]' && JSON.stringify(LOAD.placeKeys('spirit/zz/api.js')) === '["zz","api"]') || false;
}, test.limit.quick);
test.run('askOf says a branch script and an api.js are interfaces, and a plain script is not', 0.4, function () {
  return (LOAD.askOf(RUN, 'spirit/app/desk/script.js').iface === true && LOAD.askOf(RUN, 'spirit/element/busyButton/script.js').iface === false) || false;
}, test.limit.quick);
test.run('a clean script loads without error, stands at spirit.<path minus spirit>, prints nothing, leaves no timer, no connection, no new name but spirit and no new file beside spirit/', 0.4, async function () {
  const r = await probed(KEEPS);
  return (!r.err && r.placed === true && r.printed === '' && r.timers === 0 && r.wire === 0 && !!r.names && r.names.g.every(function (n) { return n === 'spirit'; }) && !r.names.p.length && Array.isArray(r.runNew) && !r.runNew.length) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a script that throws is told as an error, with its message', 0.4, async function () {
  const r = await probed(BREAKS);
  return (r.err === true && !!r.names && /zz broken/.test(r.names.errText)) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a script that puts a name on the global object and on process is told those names', 0.4, async function () {
  const r = await probed(LEAKS);
  return (!!r.names && r.names.g.indexOf('zzLeak') !== -1 && r.names.p.indexOf('zzLeak') !== -1) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a script that puts a name on the global object only after it has loaded, in a timer, is told that name', 0.4, async function () {
  const r = await probed(LATE);
  return (!!r.names && r.names.g.indexOf('zzLate') !== -1) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a script that ends the process while it loads is told the names it put on the global object until then', 0.4, async function () {
  const r = await probed(ENDS);
  return (r.program === true && !!r.names && r.names.g.indexOf('zzEnd') !== -1) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a script that prints is told what it printed', 0.4, async function () {
  const r = await probed(PRINTS);
  return (r.printed === 'zz said') || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a script that leaves a timer running is told its timer', 0.4, async function () {
  const r = await probed(TIMES);
  return (r.timers > 0) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a script that opens a connection not through spirit is told its connection', 0.4, async function () {
  const r = await probed(WIRES);
  return (r.wire > 0) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a script that writes a file beside spirit/ is told that file', 0.4, async function () {
  const r = await probed(WRITES);
  return (Array.isArray(r.runNew) && r.runNew.indexOf('zzWritten.txt') !== -1) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
test.run('a plain script that hands back a promise is told so', 0.4, async function () {
  const r = await probed(PROMISES);
  return (r.promise === true) || false;
}, test.limit.slow, { why: 'it starts node on a planted script' });
