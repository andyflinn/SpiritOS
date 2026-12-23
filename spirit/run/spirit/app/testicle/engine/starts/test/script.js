'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/starts/script.js';

let S = null;
const NODE = '/usr/bin/node';
test.run('spirit/app/testicle/engine/starts/script.js loads, handing out startsOf and allowed', 0.4, function () {
  try { S = LOADER.requireScript(SUBJECT); } catch (e) { S = null; }
  return (!!S && typeof S.startsOf === 'function' && typeof S.allowed === 'function') || false;
}, test.limit.quick);
test.run('a node, a relay and a browser started are starts', 0.9, function () {
  if (!S) return false;
  const lines = [[NODE, 'spirit/server/script.js', '--port', '4000'], [NODE, 'spirit/server/script.js', '--relay', '--port', '4001'], ['google-chrome', '--headless=new', '--remote-debugging-port=9222']];
  return S.startsOf(lines).length === 3 || false;
}, test.limit.quick);
test.run('an app server, a plain node program and a line that is no list are no starts', 0.8, function () {
  if (!S) return false;
  return S.startsOf([[NODE, 'spirit/server/script.js', '--app', 'spirit/app/chat/server/script.js'], [NODE, '-e', ''], 'spirit/server/script.js --port 1', null]).length === 0 || false;
}, test.limit.quick);
test.run('the relay suites and publishdata may start them, the lab tool\'s own suites too, and no other suite', 0.9, function () {
  if (!S) return false;
  return (S.allowed('spirit/relay/server/test/script.js') && S.allowed('spirit/app/testicle/job/publishdata/measure/test/script.js') && S.allowed('spirit/testicle/labNodes/test/script.js') &&
    !S.allowed('spirit/server/app/test/script.js') && !S.allowed('spirit/test/script.js')) || false;
}, test.limit.quick);
test.run('no general test may start them: a runner suite is no exception, only the runner\'s own test folder', 0.9, function () {
  if (!S) return false;
  return (['none', 'node', 'browser'].every(function (k) { return !S.allowed('spirit/testicle/run/' + k + '/script.js') && S.allowed('spirit/testicle/run/' + k + '/test/script.js'); })) || false;
}, test.limit.quick);
