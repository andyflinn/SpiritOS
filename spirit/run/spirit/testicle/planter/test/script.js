'use strict';
const SPIRIT = spirit;
const fs = require('fs');
const path = require('path');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const P = SPIRIT.requireScript('spirit/testicle/planter/script.js');
const tempFolder = SPIRIT.requireScript('spirit/tempFolder/script.js').tempFolder;
const childNode = spirit.requireScript('spirit/testicle/child/script.js');
const ROUTE = 'spirit/testicle/planter/test/script';
const TREE = tempFolder(ROUTE);
test.after(function () { try { fs.rmSync(tempFolder.path(ROUTE), { recursive: true, force: true }); } catch (e) {  } });
const seed = function () {
  fs.rmSync(TREE, { recursive: true, force: true });
  fs.mkdirSync(path.join(TREE, 'kept'), { recursive: true });
  fs.writeFileSync(path.join(TREE, 'kept', 'old.js'), 'old');
};
const fake = function () { const afters = []; return { after: function (fn) { afters.push(fn); }, end: function () { afters.forEach(function (fn) { fn(); }); } }; };

test.run('a planted file over an old one, a new file in new folders, and a removed file are all put back as they were when the suite ends', 0.6, function () {
  seed();
  const T = fake();
  const p = P.planter(TREE, T);
  p.plant('kept/old.js', 'new');
  p.plant('a/b/c.js', 'made');
  fs.writeFileSync(path.join(TREE, 'kept', 'gone.js'), 'there');
  const q = P.planter(TREE);
  q.remove('kept/gone.js');
  const planted = fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'new' && fs.existsSync(path.join(TREE, 'a', 'b', 'c.js')) && !fs.existsSync(path.join(TREE, 'kept', 'gone.js'));
  T.end();
  q.restore();
  return (planted && fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'old' && !fs.existsSync(path.join(TREE, 'a')) && fs.readFileSync(path.join(TREE, 'kept', 'gone.js'), 'utf8') === 'there') || false;
});
test.run('a file planted twice is put back to what stood before the first plant', 0.4, function () {
  seed();
  const p = P.planter(TREE);
  p.plant('kept/old.js', 'one');
  p.plant('kept/old.js', 'two');
  p.restore();
  return fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'old' || false;
});
test.run('keep writes nothing, and a file kept and then changed by another hand is put back as it was kept', 0.4, function () {
  seed();
  const file = path.join(TREE, 'kept', 'old.js');
  const before = fs.statSync(file).mtimeMs;
  const p = P.planter(TREE);
  p.keep('kept/old.js');
  const untouched = fs.statSync(file).mtimeMs === before && fs.readFileSync(file, 'utf8') === 'old';
  fs.writeFileSync(file, 'changed elsewhere');
  p.restore();
  return (untouched && fs.readFileSync(file, 'utf8') === 'old') || false;
});
test.run('it plants nothing outside the tree it is given', 0.4, function () {
  seed();
  const p = P.planter(TREE);
  let refused = false;
  try { p.plant('../escaped.js', 'x'); } catch (e) { refused = true; }
  return (refused && !fs.existsSync(path.join(path.dirname(TREE), 'escaped.js'))) || false;
});
test.run('a process that ends without its clean-up step, even by an error, still puts its plants back', 0.6, function () {
  seed();
  const code = "const P = require(" + JSON.stringify(path.join(spirit.runRoot, 'spirit/testicle/planter/script.js')) + "); const p = P.planter(" + JSON.stringify(TREE) + "); p.plant('kept/old.js', 'crash'); p.plant('x/y.js', 'z'); throw new Error('zz crash');";
  childNode.run({ args: ['-e', code], encoding: 'buffer' });
  return (fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'old' && !fs.existsSync(path.join(TREE, 'x'))) || false;
}, { why: 'it runs a child process that plants and throws' });
test.run('a folder removed, with files in folders under it, comes back whole when the suite ends', 0.4, function () {
  seed();
  fs.mkdirSync(path.join(TREE, 'kept', 'deep'), { recursive: true });
  fs.writeFileSync(path.join(TREE, 'kept', 'deep', 'inner.js'), 'inner');
  const T = fake();
  P.planter(TREE, T).remove('kept');
  const gone = !fs.existsSync(path.join(TREE, 'kept'));
  T.end();
  return (gone && fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'old' && fs.readFileSync(path.join(TREE, 'kept', 'deep', 'inner.js'), 'utf8') === 'inner') || false;
});
