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
test.run('planted runs a plant step of plain file writes, a new app folder with its files and an old file overwritten, and puts all of it back when the suite ends', 0.6, function () {
  seed();
  const T = fake();
  const step = P.planted(function (run) {
    fs.mkdirSync(path.join(run, 'app', 'zznew', 'cgi'), { recursive: true });
    fs.writeFileSync(path.join(run, 'app', 'zznew', 'cgi', 'script.js'), 'served');
    fs.writeFileSync(path.join(run, 'kept', 'old.js'), 'over');
    fs.appendFileSync(path.join(run, 'kept', 'old.js'), ' more');
  }, T);
  step(TREE);
  const planted = fs.readFileSync(path.join(TREE, 'app', 'zznew', 'cgi', 'script.js'), 'utf8') === 'served' && fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'over more';
  const outside = path.join(require('os').tmpdir(), 'zz-planter-outside-' + process.pid + '.txt');
  P.planted(function () { fs.writeFileSync(outside, 'x'); }, T)(TREE);
  const left = fs.existsSync(outside);
  try { fs.rmSync(outside, { force: true }); } catch (e) {  }
  T.end();
  return (planted && left && !fs.existsSync(path.join(TREE, 'app')) && fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'old' && fs.writeFileSync.name !== '') || false;
});
test.run('a link to a folder, a link to a file and a second name of a file are taken away when the suite ends, and what they point at stays', 0.6, function () {
  seed();
  const T = fake();
  const p = P.planter(TREE, T);
  p.plant('kept/secret.json', 'zz');
  p.link(path.join(TREE, 'kept'), 'links/folder', 'junction');
  let fileLinked = true;
  try { p.link(path.join('..', 'kept', 'secret.json'), 'links/file.json', 'file'); } catch (e) { fileLinked = e && e.code === 'EPERM' ? null : false; }
  p.hardLink('kept/secret.json', 'links/hard.json');
  const seen = fs.readFileSync(path.join(TREE, 'links', 'folder', 'secret.json'), 'utf8') === 'zz' && fs.readFileSync(path.join(TREE, 'links', 'hard.json'), 'utf8') === 'zz' && (fileLinked === null || fs.readFileSync(path.join(TREE, 'links', 'file.json'), 'utf8') === 'zz');
  T.end();
  return (seen && fileLinked !== false && !fs.existsSync(path.join(TREE, 'links')) && !fs.existsSync(path.join(TREE, 'kept', 'secret.json')) && fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'old') || false;
});
test.run('during routes every write inside the tree, files, folders, links and removals, through a planter for the rest of the suite, and at its end puts all of it back and the file functions with it', 0.6, function () {
  seed();
  const T = fake();
  const writeBefore = fs.writeFileSync;
  P.during(TREE, T);
  fs.mkdirSync(path.join(TREE, 'app', 'zzlater', 'cgi'), { recursive: true });
  fs.writeFileSync(path.join(TREE, 'app', 'zzlater', 'cgi', 'script.js'), 'later');
  fs.writeFileSync(path.join(TREE, 'kept', 'old.js'), 'over');
  fs.symlinkSync(path.join(TREE, 'kept'), path.join(TREE, 'zzlink'), 'junction');
  const outside = path.join(require('os').tmpdir(), 'zz-planter-during-' + process.pid + '.txt');
  fs.writeFileSync(outside, 'x');
  const seen = fs.readFileSync(path.join(TREE, 'app', 'zzlater', 'cgi', 'script.js'), 'utf8') === 'later' && fs.readFileSync(path.join(TREE, 'zzlink', 'old.js'), 'utf8') === 'over' && fs.writeFileSync !== writeBefore;
  T.end();
  const left = fs.existsSync(outside);
  try { fs.rmSync(outside, { force: true }); } catch (e) {  }
  return (seen && left && !fs.existsSync(path.join(TREE, 'app')) && !fs.existsSync(path.join(TREE, 'zzlink')) && fs.readFileSync(path.join(TREE, 'kept', 'old.js'), 'utf8') === 'old' && fs.writeFileSync === writeBefore) || false;
});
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
test.run('during leaves alone the folders it is told to, and routes the rest', 0.4, function () {
  seed();
  const T = fake();
  P.during(TREE, T, { leave: ['state'] });
  fs.mkdirSync(path.join(TREE, 'state'), { recursive: true });
  fs.writeFileSync(path.join(TREE, 'state', 'own.json'), '{}');
  fs.writeFileSync(path.join(TREE, 'kept', 'zz.js'), 'z');
  T.end();
  const stays = fs.existsSync(path.join(TREE, 'state', 'own.json'));
  return (stays && !fs.existsSync(path.join(TREE, 'kept', 'zz.js'))) || false;
});
test.run('loadedBy answers what a script loads: the server starter brings spirit.js, the spirit object\'s verb file card.json and the type rule it names, and nothing of a test folder', 0.4, function () {
  const got = P.loadedBy(['spirit/server/script.js']);
  const card = JSON.parse(fs.readFileSync(path.join(spirit.runRoot, 'spirit', 'card.json'), 'utf8')).request;
  return (got.indexOf('spirit/server/script.js') !== -1 && got.indexOf('spirit/script.js') !== -1 && got.indexOf('spirit/card.json') !== -1 && got.indexOf(card) !== -1 && !got.some(function (r) { return /(^|\/)test\//.test(r); })) || false;
});
