'use strict';


const path = require('path');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
test.run('spirit/fs/filter/icon/script.js exposes an object holding icon, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = childNode.run({ args: ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/fs/filter/icon/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['icon'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], cwd: run, limitMs: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
let F = null;
try { F = SPIRIT.requireScript('spirit/fs/filter/icon/script.js'); } catch (e) { F = null; }
function ask(dir, files) { try { return F.icon(dir, function (p) { return Object.prototype.hasOwnProperty.call(files, p) ? files[p] : null; }); } catch (e) { return 'threw'; } }

test.run('it holds its function, icon(dir, read)', 0.2, function () { return typeof (F && F.icon) === 'function' || false; }, test.limit.quick);
test.run('an app folder whose node.json gives a icon answers that icon', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"icon":"x"}' }) === 'x' || false; }, test.limit.quick);
test.run('an app folder whose node.json gives no icon answers the empty string', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"active":true}' }) === '' || false; }, test.limit.quick);
test.run('an app folder whose node.json gives a icon that is no string answers the empty string', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"icon":7}' }) === '' || false; }, test.limit.quick);
test.run('an app folder with no node.json answers the empty string', 0.2, function () { return ask('spirit/app/zz', {}) === '' || false; }, test.limit.quick);
test.run('an app folder whose node.json is no json answers the empty string', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': 'not json' }) === '' || false; }, test.limit.quick);
test.run('a nested app folder answers the icon of its own node.json', 0.2, function () { return ask('spirit/app/zz/yy', { 'spirit/state/app/zz/yy/node.json': '{"icon":"x"}' }) === 'x' || false; }, test.limit.quick);
test.run('a folder that is no app folder answers the empty string, its own state giving a icon', 0.2, function () { return ask('spirit/zz', { 'spirit/state/zz/node.json': '{"icon":"x"}' }) === '' || false; }, test.limit.quick);
