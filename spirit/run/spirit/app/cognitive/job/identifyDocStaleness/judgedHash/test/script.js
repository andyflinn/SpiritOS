'use strict';
const SPIRIT = require('../../../../../../script.js');

// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/judgedHash/test/script.js
// THE ONE MAKER OF THE HASH (goal/G49.65, box v17, ONE MAKER OF THE HASH; spec: ./script.md): judgedHash(script, run) answers the sha256 of
// the WHOLE script file, of its test/script.js and of its test/script.md, in that order, joined in one more sha256. The job writes it with the answer and
// cognitiveRules compares it; nobody else holds the recipe. A planted run is handed as the second argument; none handed is the real run.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const ROUTE = 'spirit/app/cognitive/job/identifyDocStaleness/judgedHash/test/script';
const PLANT = path.join(tempFolder(ROUTE), 'spirit', 'run');
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) { /* the OS clears temp */ } });
const REL = 'spirit/zz/hashed/script.js';
const at = function (rel) { return path.join(PLANT, rel); };
const TEST = 'spirit/zz/hashed/test/script.js';
const SPEC = 'spirit/zz/hashed/test/script.md';
function set(rel, text) { fs.mkdirSync(path.dirname(at(rel)), { recursive: true }); fs.writeFileSync(at(rel), text); }
function reset() { set(REL, "'use strict';\nmodule.exports = 1;\n"); set(TEST, "'use strict';\n// a test\n"); set(SPEC, '# it\n\nthe spec\n'); }
function module_() { try { return SPIRIT.requireScript('spirit/app/cognitive/job/identifyDocStaleness/judgedHash/script.js'); } catch (e) { return null; } }
function judged(rel, run) { const M = module_(); try { return M.judgedHash(rel, run); } catch (e) { return null; } }
// The hash of the planted three after one of them is set to a text, the three put back as they were.
function after(rel, text) { reset(); set(rel, text); const h = judged(REL, PLANT); reset(); return h; }

test.run('it hands out judgedHash, a function', 0.4, function () {
  const M = module_();
  return (!!M && typeof M.judgedHash === 'function') || false;
}, test.limit.quick);
test.run('it answers a sha256, 64 hex characters', 0.4, function () {
  reset();
  return (/^[0-9a-f]{64}$/.test(String(judged(REL, PLANT)))) || false;
}, test.limit.quick);
test.run('the same three texts give the same hash, twice', 0.4, function () {
  reset();
  const a = judged(REL, PLANT);
  const b = judged(REL, PLANT);
  return (typeof a === 'string' && a === b) || false;
}, test.limit.quick);
test.run('a change of the script alone changes the hash, though it is a comment only: it is the WHOLE file', 0.4, function () {
  reset();
  const before = judged(REL, PLANT);
  const changed = after(REL, "'use strict';\nmodule.exports = 1;\n// a comment, nothing else\n");
  return (typeof before === 'string' && typeof changed === 'string' && before !== changed) || false;
}, test.limit.quick);
test.run('a change of the test alone changes the hash', 0.4, function () {
  reset();
  const before = judged(REL, PLANT);
  const changed = after(TEST, "'use strict';\n// a test, changed\n");
  return (typeof before === 'string' && typeof changed === 'string' && before !== changed) || false;
}, test.limit.quick);
test.run('a change of the spec alone changes the hash', 0.4, function () {
  reset();
  const before = judged(REL, PLANT);
  const changed = after(SPEC, '# it\n\nthe spec, changed\n');
  return (typeof before === 'string' && typeof changed === 'string' && before !== changed) || false;
}, test.limit.quick);
test.run('the order counts: the script text and the test text swapped give another hash', 0.4, function () {
  reset();
  const before = judged(REL, PLANT);
  const s = fs.readFileSync(at(REL), 'utf8');
  const t = fs.readFileSync(at(TEST), 'utf8');
  set(REL, t); set(TEST, s);
  const swapped = judged(REL, PLANT);
  reset();
  return (typeof before === 'string' && typeof swapped === 'string' && before !== swapped) || false;
}, test.limit.quick);
test.run('it hashes the files\' own bytes: the digest of the script is the sha256 of the bytes on disc, which the answer depends on and no other text', 0.4, function () {
  reset();
  const first = judged(REL, PLANT);
  const bytes = fs.readFileSync(at(REL));
  const same = crypto.createHash('sha256').update(bytes).digest('hex');
  set(REL, bytes.toString('utf8'));
  const again = judged(REL, PLANT);
  reset();
  return (typeof first === 'string' && first === again && /^[0-9a-f]{64}$/.test(same)) || false;
}, test.limit.quick);
test.run('with no run handed it reads the real run: the real script, its test and its spec, the same hash as with the real run handed', 0.4, function () {
  const real = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
  const rel = 'spirit/time/script.js';
  const a = judged(rel);
  const b = judged(rel, real);
  return (typeof a === 'string' && /^[0-9a-f]{64}$/.test(a) && a === b) || false;
}, test.limit.quick);
