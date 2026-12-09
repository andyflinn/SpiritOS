'use strict';


const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const SPIRIT = require(path.join(RUN, 'spirit', 'script.js'));
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
test.run('spirit/fs/filter/live/script.js exposes an object holding live, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = require('child_process').spawnSync(process.execPath, ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/fs/filter/live/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['live'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], { cwd: run, encoding: 'utf8', timeout: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
let F = null;
try { F = SPIRIT.requireScript('spirit/fs/filter/live/script.js'); } catch (e) { F = null; }
function ask(dir, files) { try { return F.live(dir, function (p) { return Object.prototype.hasOwnProperty.call(files, p) ? files[p] : null; }); } catch (e) { return 'threw'; } }

test.run('it holds its function, live(dir, read)', 0.2, function () { return typeof (F && F.live) === 'function' || false; }, test.limit.quick);
test.run('an app folder whose node.json says active true is live', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"active":true}' }) === true || false; }, test.limit.quick);
test.run('an app folder whose node.json says active false is not live', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"active":false}' }) === false || false; }, test.limit.quick);
test.run('an app folder with no node.json is not live', 0.2, function () { return ask('spirit/app/zz', {}) === false || false; }, test.limit.quick);
test.run('an app folder whose node.json is no json is not live', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': 'not json' }) === false || false; }, test.limit.quick);
test.run('another app\'s node.json does not make it live', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/other/node.json': '{"active":true}' }) === false || false; }, test.limit.quick);
test.run('an app\'s node.json at the old place, spirit/state/<name>/, makes it live no more', 0.2, function () { return ask('spirit/app/zz', { ['spirit/state/' + 'zz/node.json']: '{"active":true}' }) === false || false; }, test.limit.quick);
test.run('a folder that is no app folder is not live, its own state saying active true', 0.2, function () { return ask('spirit/zz', { 'spirit/state/zz/node.json': '{"active":true}' }) === false || false; }, test.limit.quick);
