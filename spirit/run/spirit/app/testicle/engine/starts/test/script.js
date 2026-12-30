'use strict';
const LOADER = spirit;
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const SUBJECT = 'spirit/app/testicle/engine/starts/script.js';

let S = null;
const NODE = '/usr/bin/node';
test.run('spirit/app/testicle/engine/starts/script.js loads, handing out ALLOWED, startsOf, browsersOf and allowed', 0.4, function () {
  try { S = LOADER.requireScript(SUBJECT); } catch (e) { S = null; }
  return (!!S && Array.isArray(S.ALLOWED) && typeof S.startsOf === 'function' && typeof S.browsersOf === 'function' && typeof S.allowed === 'function') || false;
});
test.run('a node, a relay and a browser started are starts', 0.9, function () {
  if (!S) return false;
  const lines = [[NODE, 'spirit/server/script.js', '--port', '4000'], [NODE, 'spirit/server/script.js', '--relay', '--port', '4001'], ['google-chrome', '--headless=new', '--remote-debugging-port=9222']];
  return S.startsOf(lines).length === 3 || false;
});
test.run('an app server, a plain node program and a line that is no list are no starts', 0.8, function () {
  if (!S) return false;
  return S.startsOf([[NODE, 'spirit/server/script.js', '--app', 'spirit/app/chat/server/script.js'], [NODE, '-e', ''], 'spirit/server/script.js --port 1', null]).length === 0 || false;
});
test.run('of the starts, only a browser is a browser start: a node or a relay is not', 0.9, function () {
  if (!S) return false;
  const lines = [[NODE, 'spirit/server/script.js', '--port', '4000'], [NODE, 'spirit/server/script.js', '--relay', '--port', '4001'], ['google-chrome', '--headless=new', '--remote-debugging-port=9222']];
  const b = S.browsersOf(lines);
  return (b.length === 1 && b[0][0] === 'google-chrome') || false;
});
test.run('only the start/stop suite spirit/testicle/restart may start a node or a relay: the list is that one folder', 0.9, function () {
  if (!S) return false;
  return (S.ALLOWED.length === 1 && S.ALLOWED[0] === 'spirit/testicle/restart/test/' && S.allowed('spirit/testicle/restart/test/script.js')) || false;
});
test.run('no other suite may: not the relay suites, publishdata, the lab tool\'s own suites, the runners, a general test or the top suite', 0.9, function () {
  if (!S) return false;
  return (['spirit/relay/server/test/script.js', 'spirit/contact/faceHome/test/script.js', 'spirit/app/testicle/job/publishdata/measure/test/script.js', 'spirit/testicle/labNodes/test/script.js', 'spirit/testicle/headLessChrome/test/script.js', 'spirit/app/testicle/job/headlessbrowser/test/script.js', 'spirit/testicle/run/none/test/script.js', 'spirit/testicle/run/none/script.js', 'spirit/server/app/test/script.js', 'spirit/test/script.js'].every(function (s) { return !S.allowed(s); })) || false;
});
