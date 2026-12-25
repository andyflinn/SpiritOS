'use strict';


const path = require('path');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
test.run('spirit/fs/filter/debug/script.js exposes an object holding debug, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = childNode.run({ args: ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/fs/filter/debug/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['debug'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], cwd: run, limitMs: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
let F = null;
try { F = SPIRIT.requireScript('spirit/fs/filter/debug/script.js'); } catch (e) { F = null; }
function ask(dir, files) { try { return F.debug(dir, function (p) { return Object.prototype.hasOwnProperty.call(files, p) ? files[p] : null; }); } catch (e) { return 'threw'; } }

test.run('it holds its function, debug(dir, read)', 0.2, function () { return typeof (F && F.debug) === 'function' || false; }, test.limit.quick);
test.run('an app folder whose node.json says debug true is in debug', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"debug":true}' }) === true || false; }, test.limit.quick);
test.run('an app folder whose node.json says debug false is not in debug', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"debug":false}' }) === false || false; }, test.limit.quick);
test.run('an app folder whose node.json says active true and no debug is not in debug', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"active":true}' }) === false || false; }, test.limit.quick);
test.run('an app folder with no node.json is not in debug', 0.2, function () { return ask('spirit/app/zz', {}) === false || false; }, test.limit.quick);
test.run('an app folder whose node.json is no json is not in debug', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': 'not json' }) === false || false; }, test.limit.quick);
test.run('another app\'s node.json does not put it in debug', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/other/node.json': '{"debug":true}' }) === false || false; }, test.limit.quick);
test.run('a nested app folder whose node.json says debug true is in debug', 0.2, function () { return ask('spirit/app/zz/yy', { 'spirit/state/app/zz/yy/node.json': '{"debug":true}' }) === true || false; }, test.limit.quick);
test.run('a folder that is no app folder is not in debug, its own state saying debug true', 0.2, function () { return ask('spirit/zz', { 'spirit/state/zz/node.json': '{"debug":true}' }) === false || false; }, test.limit.quick);
