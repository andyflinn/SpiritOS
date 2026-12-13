'use strict';
const LOADER = require('../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/type/object/scriptJson/script.js';
const FILE = path.join(RUN, SUBJECT);

let T = null;
const throws = function (v) { try { T.isValid(v); return false; } catch (e) { return e instanceof Error; } };
const valid = function (v) { try { return T.isValid(v) === true; } catch (e) { return false; } };
const HASH = 'a'.repeat(64);
const spec = function () { return { segment: 'ascript', title: 'a script', paragraph: 'what it does', detail: [{ segment: 'one', title: 'one part', paragraph: 'p' }] }; };
const fact = function () {
  return {
    scriptFile: { name: 'spirit/fs/script.js', hash: HASH, size: 120 }, reds: 0, browser: true, node: true, exposed: [], requires: [], requiredBy: [],
    testFile: { hash: HASH, size: 300 }, tests: [{ title: 'it loads', green: true, severity: 0.2 }], generalTests: []
  };
};
const cognitive = function () {
  const head = Object.assign(LOADER.requireScript('spirit/type/object/agentReply/script.js').defaultValue().head, { model: 'm', provider: 'p', mode: 'answered', startTime: 5, executionTime: 7 });
  return { job: 'spirit.app.testicle.cognitive.job.gaps', hash: HASH, head: head, gaps: [{ sentence: 's', severity: 0.5, confidence: 0.5, quote: 'q' }] };
};

test.run('spirit/type/object/scriptJson/script.js exists and loads', 0.2, function () {
  if (!fs.existsSync(FILE)) return false;
  try { T = LOADER.requireScript(SUBJECT); } catch (e) { T = null; }
  return (!!T && typeof T === 'object' && typeof T.isValid === 'function' && typeof T.defaultValue === 'function' && typeof T.ruleDescription === 'function') || false;
}, test.limit.quick);
test.run('a file with spec, fact and cognitive passes', 0.2, function () {
  if (!T) return false;
  return valid({ spec: spec(), fact: fact(), cognitive: cognitive() }) || false;
}, test.limit.quick);
test.run('a file with only one of the three roots passes, and so does an empty file and the default value', 0.2, function () {
  if (!T) return false;
  return (valid({ spec: spec() }) && valid({ fact: fact() }) && valid({ cognitive: cognitive() }) && valid({}) && valid(T.defaultValue())) || false;
}, test.limit.quick);
test.run('a bad spec inside the file is refused, so the file is judged by the doc type', 0.2, function () {
  if (!T) return false;
  return (throws({ spec: { segment: 'a', title: 5, paragraph: 'p' }, fact: fact() }) && throws({ spec: { segment: 'a', paragraph: 'p' } })) || false;
}, test.limit.quick);
test.run('a bad fact inside the file is refused, so the file is judged by the scriptFact type', 0.2, function () {
  if (!T) return false;
  const f = fact();
  delete f.reds;
  return (throws({ fact: f }) && throws({ fact: Object.assign(fact(), { tests: [{ title: 'x' }] }) })) || false;
}, test.limit.quick);
test.run('a bad cognitive inside the file is refused, so the file is judged by the cognitive type', 0.2, function () {
  if (!T) return false;
  const c = cognitive();
  c.gaps = [{ sentence: 's', severity: 3, confidence: 0.5, quote: 'q' }];
  return (throws({ cognitive: c }) && throws({ cognitive: 'none' })) || false;
}, test.limit.quick);
test.run('a root the file does not hold, and what is no object, are refused', 0.2, function () {
  if (!T) return false;
  return (throws({ spec: spec(), runs: [] }) && throws(null) && throws([{}]) && throws('script.json')) || false;
}, test.limit.quick);
