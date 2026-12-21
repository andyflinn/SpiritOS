'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const fs = require('fs');
const path = require('path');
const RUN = spirit.runRoot;
const SPIRIT = spirit;
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = require(spirit.runRoot + '/spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/test/relayAuth/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/test/relayAuth'), { recursive: true, force: true }); } catch (e) {  } });
const AUTH = path.join(RUN, 'spirit', 'relayAuth', 'script.js');

let root = '', seen = null;
test.after(function () { try { if (root) fs.rmSync(root, { recursive: true, force: true }); } catch (e) {  } });

test.run('a scratch node identity is asked fifty times, saved anew and asked again, with every read of identity.json counted', 0.2, function () {
  root = ownTemp('spirit-relayAuth-');
  fs.mkdirSync(path.join(root, 'spirit', 'state'), { recursive: true });
  const src = [
    "const fs = require('fs'), path = require('path');",
    "require(" + JSON.stringify(path.join(RUN, 'spirit', 'script.js')) + ");",
    "const auth = spirit.requireScript('spirit/relayAuth/script.js');",
    "const root = process.argv[1];",
    "const file = path.join(root, 'spirit', 'state', 'identity.json');",
    "const id = auth.generateIdentity('first');",
    "auth.saveIdentity(root, id);",
    "const read = fs.readFileSync; let reads = 0;",
    "fs.readFileSync = function (f) { if (path.resolve(String(f)) === path.resolve(file)) reads += 1; return read.apply(fs, arguments); };",
    "let first = null; for (let i = 0; i < 50; i++) { const got = auth.loadIdentity(root); if (!first) first = got; }",
    "const fifty = reads;",
    "first.label = 'changed by a caller'; first.name = 'changed by a caller';",
    "const after = auth.loadIdentity(root);",
    "const own = after.label !== 'changed by a caller' && after.name !== 'changed by a caller';",
    "auth.saveIdentity(root, Object.assign({}, id, { name: 'second', label: 'second' }));",
    "reads = 0;",
    "const renamed = auth.loadIdentity(root);",
    "fs.readFileSync = read;",
    "console.log(JSON.stringify({ fifty: fifty, own: own, renamedName: renamed && (renamed.name || renamed.label), readAfterSave: reads, firstName: id.name || id.label || '' }));",
  ].join('\n');
  const r = jobRun.runSync({ command: process.execPath, args: ['-e', src, root], cwd: RUN, limitMs: 60000 });
  try { seen = JSON.parse(String(r.stdout || '').trim().split('\n').pop()); } catch (e) { seen = null; }
  return !!seen || false;
}, test.limit.slow, { why: 'it runs the identity reads in a child process' });
test.run('asked fifty times, the identity is read from disc once', 0.2, function () {
  if (!seen) return false;
  return seen.fifty === 1 || false;
}, test.limit.quick);
test.run('each caller gets its own copy: a caller changing what it was given changes nothing the next caller gets', 0.2, function () {
  if (!seen) return false;
  return seen.own === true || false;
}, test.limit.quick);
test.run('after saveIdentity, the next ask reads identity.json again', 0.2, function () {
  if (!seen) return false;
  return seen.readAfterSave === 1 || false;
}, test.limit.quick);
test.run('after saveIdentity, the next ask has the new name', 0.2, function () {
  if (!seen) return false;
  return seen.renamedName === 'second' || false;
}, test.limit.quick);

test.run('relayAuth hands out no hint signature: neither hintMessage nor hintsSigned', 0.2, function () {
  const auth = require(AUTH);
  const left = ['hintMessage', 'hintsSigned'].filter(function (n) { return typeof auth[n] === 'function'; });
  return (typeof auth.loadIdentity === 'function' && !left.length) || false;
}, test.limit.quick);
