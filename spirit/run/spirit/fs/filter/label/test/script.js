'use strict';


const path = require('path');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
test.run('spirit/fs/filter/label/script.js exposes an object holding label, never a bare function', 0.2, function () {
  const P = require('path');
  let run = __dirname;
  while (run !== P.dirname(run) && !require('fs').existsSync(P.join(run, 'spirit', 'script.js'))) run = P.dirname(run);
  const r = childNode.run({ args: ['-e', "require('./spirit/script.js'); let m = null; try { m = spirit.requireScript('spirit/fs/filter/label/script.js'); } catch (e) { m = null; } process.stdout.write(JSON.stringify({ t: typeof m, k: ['label'].map(function (k) { return m ? typeof m[k] : ''; }) }));"], cwd: run, limitMs: 20000 });
  let o = null; try { o = JSON.parse(r.stdout); } catch (e) { o = null; }
  return (!!o && o.t === 'object' && o.k.length === 1 && o.k.every(function (k) { return k === 'function'; })) || false;
}, test.limit.quick);
let F = null;
try { F = SPIRIT.requireScript('spirit/fs/filter/label/script.js'); } catch (e) { F = null; }
function ask(dir, files) { try { return F.label(dir, function (p) { return Object.prototype.hasOwnProperty.call(files, p) ? files[p] : null; }); } catch (e) { return 'threw'; } }

test.run('it holds its function, label(dir, read)', 0.2, function () { return typeof (F && F.label) === 'function' || false; }, test.limit.quick);
test.run('an app folder whose node.json gives a label answers that label', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"label":"Desk"}' }) === 'Desk' || false; }, test.limit.quick);
test.run('an app folder whose node.json gives no label answers the empty string', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"active":true}' }) === '' || false; }, test.limit.quick);
test.run('an app folder whose node.json gives a label that is no string answers the empty string', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': '{"label":7}' }) === '' || false; }, test.limit.quick);
test.run('an app folder with no node.json answers the empty string', 0.2, function () { return ask('spirit/app/zz', {}) === '' || false; }, test.limit.quick);
test.run('an app folder whose node.json is no json answers the empty string', 0.2, function () { return ask('spirit/app/zz', { 'spirit/state/app/zz/node.json': 'not json' }) === '' || false; }, test.limit.quick);
test.run('a nested app folder answers the label of its own node.json', 0.2, function () { return ask('spirit/app/zz/yy', { 'spirit/state/app/zz/yy/node.json': '{"label":"Desk"}' }) === 'Desk' || false; }, test.limit.quick);
test.run('a folder that is no app folder answers the empty string, its own state giving a label', 0.2, function () { return ask('spirit/zz', { 'spirit/state/zz/node.json': '{"label":"Desk"}' }) === '' || false; }, test.limit.quick);
