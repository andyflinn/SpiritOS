'use strict';
const jobRun = spirit.requireScript('spirit/job/run/script.js');


const LOADER = spirit;
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '../../..');
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
const tempFolder = LOADER.requireScript('spirit/tempFolder/script.js').tempFolder;
let tempAsked = 0;
function ownTemp(name) { tempAsked += 1; return tempFolder('spirit/word/test/script/' + name + tempAsked); }
test.after(function () { try { fs.rmSync(tempFolder.path('spirit/word/test/script'), { recursive: true, force: true }); } catch (e) {  } });
const H = LOADER.requireScript('spirit/testicle/headLessChrome/script.js');
const isVendored = LOADER.requireScript('spirit/path/script.js').isVendored;

const HARD = (function () {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, 'spirit', 'word', 'script.js'), 'utf8'); } catch (e) { src = ''; }
  const m = /\[([^\]]*)\]\s*\.forEach\(\s*function\s*\(\s*w\s*\)\s*\{\s*HARD\[w\]\s*=\s*true;?\s*\}\s*\)/.exec(src);
  return m ? (m[1].match(/'([a-z]+)'/g) || []).map(function (s) { return s.slice(1, -1); }) : [];
}());
const A_HARD = HARD.filter(function (w) { return w !== 'spirit'; })[0] || '';
function mixed(w) { return w.split('').map(function (c, i) { return i % 2 ? c : c.toUpperCase(); }).join(''); }


function asks(run, list) {
  const code = 'require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const w = spirit.requireScript("spirit/word/script.js");' +
    'Promise.all(' + JSON.stringify(list) + '.map(function (a) { return Promise.resolve(w.check(a[0], a[1])); }))' +
    '.then(function (r) { console.log("ANSWER" + JSON.stringify({ answers: r })); process.exit(0); },' +
    ' function () { console.log("ANSWER" + JSON.stringify({ threw: true })); process.exit(0); });';
  return answerOf(run, code);
}
function answerOf(run, code) {
  const r = jobRun.runSync({ command: process.execPath, args: ['-e', code], cwd: run, limitMs: 30000 });
  const line = String(r.stdout || '').split('\n').filter(function (l) { return l.indexOf('ANSWER') === 0; })[0];
  try { return JSON.parse(line.slice('ANSWER'.length)); } catch (e) { return { threw: true }; }
}
function adds(run, list) {
  const code = 'require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '); const w = spirit.requireScript("spirit/word/script.js");' +
    'try { console.log("ANSWER" + JSON.stringify({ answers: ' + JSON.stringify(list) + '.map(function (a) { return w.add(a[0], a[1]); }) })); }' +
    ' catch (e) { console.log("ANSWER" + JSON.stringify({ threw: true })); }' +
    ' process.exit(0);';
  return answerOf(run, code);
}

const W = { scratch: null, run: null, got: null, node: null, page: null, held: null };
function plant(dir, words) {
  const at = path.join(W.run, 'spirit', dir);
  fs.mkdirSync(at, { recursive: true });
  const o = {};
  words.forEach(function (w) { o[w] = true; });
  fs.writeFileSync(path.join(at, 'word.json'), JSON.stringify(o));
}
const cases = [
  ['the box\'s example: the file at the path itself', 'spirit.app.table.add', 'item', 'item'],
  ['one level up', 'spirit.app.table.add', 'thing', 'thing'],
  ['two levels up', 'spirit.app.table.add', 'activate', 'activate'],
  ['a level with no word.json of its own still looks up', 'spirit.app.table.none', 'thing', 'thing'],
  ['a hard-coded word in mixed case is refused, a capital is no word', 'spirit.app.table.add', mixed(A_HARD), null],
  ['a hard-coded word in upper case is refused, at the root', 'spirit', A_HARD.toUpperCase(), null],
  ['a word lower down is not seen from above', 'spirit.app', 'thing', null],
  ['a word in another branch is not seen', 'spirit.app.table.add', 'sibling', null],
  ['a word no level holds', 'spirit.app.table.add', 'nothing', null],
  ['not a word: a digit', 'spirit.app', 'app1', null],
  ['not a word: empty', 'spirit.app', '', null],
  ['a word an object inherits is no reserved word', 'spirit.app', 'constructor', null],
].concat(HARD.map(function (w) { return ['hard-coded: ' + w, 'spirit', w, w]; }));

test.run('the hard-coded words are read from word.js itself, spirit among them', 0.2, function () {
  return (HARD.indexOf('spirit') !== -1 && !!A_HARD) || false;
}, test.limit.quick);
test.run('word.js runs from a scratch copy of the run tree with word.json files planted, and answers the checks', 0.2, function () {
  W.scratch = ownTemp('spirit-word-');
  W.run = path.join(W.scratch, 'run');
  const SKIP = ['relay-state', 'app-state', 'media', 'published', 'test'];
  fs.cpSync(RUN, W.run, { recursive: true, filter: function (src) {
    const rel = path.relative(RUN, src).split(path.sep);
    return !(rel.length === 1 && SKIP.indexOf(rel[0]) !== -1) && !isVendored(path.relative(RUN, src)) && rel.indexOf('state') === -1;
  } });
  plant('app/table/add', ['item']);
  plant('app/table', ['thing']);
  plant('app', ['activate']);
  plant('contact', ['sibling']);
  W.got = asks(W.run, cases.map(function (c) { return [c[1], c[2]]; }));
  return Array.isArray(W.got.answers) || false;
}, test.limit.slow, { why: 'it copies the whole run tree into a scratch folder' });

function checked(i) {
  if (!W.got || !Array.isArray(W.got.answers)) return false;
  const c = cases[i]; const a = W.got.answers[i];
  return a === c[3] || false;
}
test.run('checking item at spirit.app.table.add answers item, from the word.json at the path itself', 0.2, function () { return checked(0); }, test.limit.quick);
test.run('checking thing at spirit.app.table.add answers thing, from one level up', 0.2, function () { return checked(1); }, test.limit.quick);
test.run('checking activate at spirit.app.table.add answers activate, from two levels up', 0.2, function () { return checked(2); }, test.limit.quick);
test.run('checking thing at spirit.app.table.none answers thing, as a level with no word.json of its own still looks up', 0.2, function () { return checked(3); }, test.limit.quick);
test.run('checking a hard-coded word in mixed case at spirit.app.table.add answers null, a capital is no word', 0.2, function () { return checked(4); }, test.limit.quick);
test.run('checking a hard-coded word in upper case at spirit answers null, a capital is no word', 0.2, function () { return checked(5); }, test.limit.quick);
test.run('checking thing at spirit.app answers null, as a word lower down is not seen from above', 0.2, function () { return checked(6); }, test.limit.quick);
test.run('checking sibling at spirit.app.table.add answers null, as a word in another branch is not seen', 0.2, function () { return checked(7); }, test.limit.quick);
test.run('checking nothing at spirit.app.table.add answers null, as no level holds that word', 0.2, function () { return checked(8); }, test.limit.quick);
test.run('checking app1 at spirit.app answers null, as a digit makes it no word', 0.2, function () { return checked(9); }, test.limit.quick);
test.run('checking an empty word at spirit.app answers null, as empty is no word', 0.2, function () { return checked(10); }, test.limit.quick);
test.run('checking constructor at spirit.app answers null, as a word an object inherits is no reserved word', 0.2, function () { return checked(11); }, test.limit.quick);
test.run('checking each hard-coded word word.js holds at spirit answers that word', 0.2, function () {
  return (HARD.length > 0 && HARD.every(function (w, k) { return checked(12 + k); })) || false;
}, test.limit.quick);

test.run('a word written to the file answers', 0.2, function () {
  if (!W.run) return false;
  plant('app', ['activate', 'later']);
  const after = asks(W.run, [['spirit.app', 'later']]);
  return (Array.isArray(after.answers) && after.answers[0] === 'later') || false;
}, test.limit.quick);

function patched(run, list) {
  const code = 'require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + ');' +
    'const t = spirit.requireScript("spirit/type/string/word/script.js");' +
    't.isValid = function () { throw new Error("refused"); };' +
    'const w = (require(' + JSON.stringify(path.join(run, 'spirit', 'script.js')) + '), spirit.requireScript("spirit/word/script.js"));' +
    'try { console.log("ANSWER" + JSON.stringify({ answers: ' + JSON.stringify(list) + '.map(function (a) { return w.check(a[0], a[1]); }) })); }' +
    ' catch (e) { console.log("ANSWER" + JSON.stringify({ threw: true })); }' +
    ' process.exit(0);';
  return answerOf(run, code);
}
test.run('a word of 33 letters in a word.json is not found by check, one of 32 letters is', 0.2, function () {
  if (!W.run) return false;
  plant('zzlong', ['a'.repeat(33), 'a'.repeat(32)]);
  const r = asks(W.run, [['spirit.zzlong', 'a'.repeat(33)], ['spirit.zzlong', 'a'.repeat(32)]]);
  return (Array.isArray(r.answers) && r.answers[0] === null && r.answers[1] === 'a'.repeat(32)) || false;
}, test.limit.quick);
test.run('check answers a planted word while the word type is not touched', 0.2, function () {
  if (!W.run) return false;
  plant('zzshort', ['abc']);
  const r = asks(W.run, [['spirit.zzshort', 'abc']]);
  return (Array.isArray(r.answers) && r.answers[0] === 'abc') || false;
}, test.limit.quick);
test.run('check answers null for a planted word and for a hard-coded word when spirit.type.string.word refuses every word', 0.2, function () {
  if (!W.run) return false;
  const r = patched(W.run, [['spirit.zzshort', 'abc'], ['spirit', A_HARD]]);
  return (Array.isArray(r.answers) && r.answers[0] === null && r.answers[1] === null) || false;
}, test.limit.quick);

function wordsIn(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(W.run, 'spirit', dir, 'word.json'), 'utf8')); } catch (e) { return null; }
}
const A = {};
function addGroup(key, list) {
  if (!W.run) return false;
  const r = adds(W.run, list);
  if (!Array.isArray(r.answers)) return false;
  A[key] = r.answers;
  return true;
}
function added(key, i, want) {
  if (!A[key]) return false;
  return A[key][i] === want || false;
}
function firstOf(key, list, want) { const g = addGroup(key, list); return g === true ? added(key, 0, want) : g; }

test.run('adding the new word activate at spirit.app answers true', 0.2, function () {
  if (!W.run) return false;
  plant('app', ['later']);
  return firstOf('example', [['spirit.app', 'activate'], ['spirit.app', 'activate']], true);
}, test.limit.quick);
test.run('adding activate at spirit.app again answers false, as the word already exists', 0.2, function () {
  return added('example', 1, false);
}, test.limit.quick);
test.run('the word stands in spirit/app/word.json with the value true', 0.2, function () {
  if (!W.run) return false;
  const app = wordsIn('app') || {};
  return app.activate === true || false;
}, test.limit.quick);
test.run('the words already in that file stay', 0.2, function () {
  if (!W.run) return false;
  const app = wordsIn('app') || {};
  return app.later === true || false;
}, test.limit.quick);
let seen = null;
test.run('check finds the added word at its level', 0.2, function () {
  if (!W.run) return false;
  seen = asks(W.run, [['spirit.app', 'activate'], ['spirit.app.table.add', 'activate'], ['spirit.contact', 'activate']]);
  return (Array.isArray(seen.answers) && seen.answers[0] === 'activate') || false;
}, test.limit.quick);
test.run('check finds the added word below its level too', 0.2, function () {
  return (!!seen && Array.isArray(seen.answers) && seen.answers[1] === 'activate') || false;
}, test.limit.quick);
test.run('check does not find the added word in another branch', 0.2, function () {
  return (!!seen && Array.isArray(seen.answers) && seen.answers[2] === null) || false;
}, test.limit.quick);

let before = null;
test.run('adding app1, which holds a digit, at spirit.app answers false', 0.2, function () {
  if (!W.run) return false;
  before = JSON.stringify([wordsIn('app'), wordsIn('app/table'), wordsIn('app/table/add')]);
  return firstOf('noWord', [['spirit.app', 'app1'], ['spirit.app', ''], ['spirit.app', 'a b'], ['spirit.app', 'new-word']], false);
}, test.limit.quick);
test.run('adding an empty word at spirit.app answers false', 0.2, function () { return added('noWord', 1, false); }, test.limit.quick);
test.run('adding "a b", which holds a space, at spirit.app answers false', 0.2, function () { return added('noWord', 2, false); }, test.limit.quick);
test.run('adding new-word, which holds a dash, at spirit.app answers false', 0.2, function () { return added('noWord', 3, false); }, test.limit.quick);
test.run('adding a hard-coded word in mixed case at spirit.app.table answers false', 0.2, function () {
  return firstOf('rootward', [['spirit.app.table', mixed(A_HARD)], ['spirit.app.table.add', 'thing'], ['spirit.app.table.add', 'later']], false);
}, test.limit.quick);
test.run('adding thing at spirit.app.table.add answers false, as the word stands one level toward the root', 0.2, function () { return added('rootward', 1, false); }, test.limit.quick);
test.run('adding later at spirit.app.table.add answers false, as the word stands two levels toward the root', 0.2, function () { return added('rootward', 2, false); }, test.limit.quick);
test.run('adding thing at spirit.app answers false, as the word stands one level below', 0.2, function () {
  return firstOf('below', [['spirit.app', 'thing'], ['spirit.app', 'item']], false);
}, test.limit.quick);
test.run('adding item at spirit.app answers false, as the word stands two levels below', 0.2, function () { return added('below', 1, false); }, test.limit.quick);
test.run('a refused add writes nothing', 0.2, function () {
  if (!W.run || before === null) return false;
  const now = JSON.stringify([wordsIn('app'), wordsIn('app/table'), wordsIn('app/table/add')]);
  return now === before || false;
}, test.limit.quick);

test.run('adding sibling at spirit.app answers true, as a word in another branch does not stop it', 0.2, function () {
  return firstOf('writes', [['spirit.app', 'sibling'], ['spirit.app', 'constructor'], ['spirit.fs', 'fresh']], true);
}, test.limit.quick);
test.run('adding constructor at spirit.app answers true, as a word an object inherits is a word like any other', 0.2, function () { return added('writes', 1, true); }, test.limit.quick);
test.run('adding fresh at spirit.fs answers true, and the level with no word.json yet gets one', 0.2, function () { return added('writes', 2, true); }, test.limit.quick);
test.run('adding made at spirit.nosuch.level, a level with no folder, answers false', 0.2, function () {
  return firstOf('noFolder', [['spirit.nosuch.level', 'made']], false);
}, test.limit.quick);
test.run('spirit/nosuch stays absent after that add', 0.2, function () {
  if (!W.run) return false;
  return !fs.existsSync(path.join(W.run, 'spirit', 'nosuch')) || false;
}, test.limit.quick);
test.run('adding word at spirit.Capital, a path with a capital, answers false', 0.2, function () {
  return firstOf('capital', [['spirit.Capital', 'word']], false);
}, test.limit.quick);
test.run('adding at spirit.Capital makes no folder of it', 0.2, function () {
  if (!W.run) return false;
  return !fs.existsSync(path.join(W.run, 'spirit', 'Capital')) || false;
}, test.limit.quick);
test.run('adding a word of 33 letters at spirit.app answers false, one of 32 letters answers true', 0.2, function () {
  return firstOf('longword', [['spirit.app', 'b'.repeat(33)], ['spirit.app', 'b'.repeat(32)]], false) && added('longword', 1, true);
}, test.limit.quick);
test.run('the word of 33 letters is not in spirit/app/word.json and the one of 32 letters is', 0.2, function () {
  if (!W.run) return false;
  const app = wordsIn('app') || {};
  return (!Object.prototype.hasOwnProperty.call(app, 'b'.repeat(33)) && app['b'.repeat(32)] === true) || false;
}, test.limit.quick);
test.run('both words stand in spirit/app/word.json', 0.2, function () {
  if (!W.run) return false;
  const app = wordsIn('app') || {};
  return (app.sibling === true && Object.prototype.hasOwnProperty.call(app, 'constructor') && app.constructor === true) || false;
}, test.limit.quick);
test.run('the new spirit/fs/word.json holds that word and nothing else', 0.2, function () {
  if (!W.run) return false;
  return JSON.stringify(wordsIn('fs')) === '{"fresh":true}' || false;
}, test.limit.quick);
test.run('on a page what spirit.requireScript hands back of spirit/word/script.js has check and no add', 0.2, async function () {
  const win = { Promise: Promise, JSON: JSON, Object: Object, Array: Array, String: String };
  win.window = win;
  win.spirit = {};
  H.pageSpirit(win.spirit, null, { window: win, real: ['spirit/word/script.js'] });
  let onPage = null;
  try { onPage = await win.spirit.requireScript('spirit/word/script.js'); } catch (e) { onPage = null; }
  return (!!onPage && typeof onPage.check === 'function' && onPage.add === undefined) || false;
}, test.limit.quick);
test.run('add of a word in capitals answers a boolean', 0.2, function () {
  if (!W.run) return false;
  const mixed = adds(W.run, [['spirit.contact', 'MiXeD']]);
  return (Array.isArray(mixed.answers) && typeof mixed.answers[0] === 'boolean') || false;
}, test.limit.quick);
test.run('no key but a to z lands in the word file', 0.2, function () {
  if (!W.run) return false;
  return Object.keys(wordsIn('contact') || {}).every(function (k) { return /^[a-z]+$/.test(k); }) || false;
}, test.limit.quick);

const SPIRIT = path.join(RUN, 'spirit');
function walk(dir, rel, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (isVendored(path.join(dir, e.name)) || e.name === 'test' || (rel === '' && e.name === 'state')) return;
    const r = rel ? rel + '/' + e.name : e.name;
    out.push({ rel: r, dir: e.isDirectory(), name: e.name });
    if (e.isDirectory()) walk(path.join(dir, e.name), r, out);
  });
  return out;
}
function stem(name) { return name.split('.')[0]; }
const T = { tree: null, wordsAt: null, notJson: [] };
function tree() {
  if (T.tree) return T.tree;
  T.tree = walk(SPIRIT, '', []);
  T.wordsAt = {};
  T.tree.filter(function (e) { return e.name === 'word.json'; }).forEach(function (e) {
    let o = {};
    try { o = JSON.parse(fs.readFileSync(path.join(SPIRIT, e.rel), 'utf8')); } catch (err) { T.notJson.push(e.rel); }
    T.wordsAt[path.dirname(e.rel)] = Object.keys(o);
  });
  return T.tree;
}
function above(dirRel) {
  const parts = dirRel === '.' || dirRel === '' ? [] : dirRel.split('/');
  const out = [{ at: 'hard-coded', words: HARD.filter(function (w) { return w !== 'spirit'; }) }];
  for (let i = 0; i <= parts.length; i++) {
    const d = i === 0 ? '.' : parts.slice(0, i).join('/');
    if (T.wordsAt[d]) out.push({ at: d + '/word.json', words: T.wordsAt[d] });
  }
  return out;
}
test.run('no word stands twice along a path', 0.2, function () {
  tree();
  const twice = [];
  Object.keys(T.wordsAt).forEach(function (d) {
    const here = {};
    above(d).forEach(function (l) { l.words.forEach(function (w) { (here[w] = here[w] || []).push(l.at); }); });
    Object.keys(here).forEach(function (w) { if (here[w].length > 1) twice.push(w); });
  });
  return (!T.notJson.length && !twice.length) || false;
}, test.limit.quick);
const BORROWS = { data: /\.makeStore\(/ };
function borrows(e) { const re = BORROWS[stem(e.name)]; return !!re && !e.dir && re.test(fs.readFileSync(path.join(SPIRIT, e.rel), 'utf8')); }
test.run('no folder or file below takes a word reserved above it', 0.2, function () {
  const taken = [];
  tree().forEach(function (e) {
    const where = path.dirname(e.rel);
    if (where === '.' || e.name === 'word.json' || borrows(e)) return;
    above(where).forEach(function (l) {
      if (l.at === 'hard-coded') return;
      if (l.words.indexOf(stem(e.name)) !== -1 && path.dirname(l.at) !== where) taken.push(e.rel);
    });
  });
  return !taken.length || false;
}, test.limit.quick);

test.run('a browser opens the page of a scratch node, for the asks below', 0.2, async function () {
  const chrome = H.findChrome();
  W.node = await H.providedNode();
  W.page = chrome && W.node.up ? await H.providedPage(chrome) : null;
  if (!W.page || W.page.error) return false;
  const page = W.page;
  await page.send('Page.navigate', { url: W.node.base + '/' });
  await H.until(function () { return page.evaluate('!!(window.spirit && window.spirit.readyPromise)').then(Boolean); }, H.WAIT);
  await page.evaluate('window.spirit.readyPromise.then(function () { return true; })').catch(function () { return false; });
  return true;
}, test.limit.slow, { why: 'it starts a scratch node and opens it in Chrome' });

let onPage = null;
test.run('the planted spirit/app/word.json is read, and its word is found at spirit.app and below', 0.2, async function () {
  if (!W.page || W.page.error) return false;
  const page = W.page;
  fs.writeFileSync(path.join(W.node.root, 'spirit', 'run', 'spirit', 'app', 'word.json'), JSON.stringify({ zzword: true }));
  await page.send('Page.navigate', { url: W.node.base + '/' });
  await H.until(function () { return page.evaluate('!!(window.spirit && window.spirit.readyPromise)').then(Boolean); }, H.WAIT);
  const asked = await page.evaluate('window.spirit.readyPromise.then(function () { return spirit.requireScript("spirit/fs/script.js"); }).then(function () {' +
    ' return new Promise(function (r) { setTimeout(r, 3000); }); }).then(function () {' +
    ' window.sentWord = []; var keep = function (b) { try { var s = String(b || ""); if (/word\\.json/.test(s)) window.sentWord.push(s); } catch (e) {} };' +
    ' var f = window.fetch; window.fetch = function (u, o) { keep(String(u) + " " + (o && o.body || "")); return f.apply(this, arguments); };' +
    ' var x = XMLHttpRequest.prototype.send; XMLHttpRequest.prototype.send = function (b) { keep(b); return x.apply(this, arguments); };' +
    ' return spirit.requireScript("spirit/word/script.js"); }).then(function (word) {' +
    ' var paths = ["spirit.app.zz", "spirit.app.table.zz", "spirit.app.table.rows.zz", "spirit.element.search.zz", "spirit.fs.zz", "spirit.contact.zz", "spirit.data.zz", "spirit.app.desk.element.zz"];' +
    ' var asks = []; for (var n = 0; n < 5; n++) paths.forEach(function (p) { asks.push(word.check(p, "zzword")); asks.push(word.check(p, "other")); });' +
    ' return Promise.all(asks); }).then(function (answers) { return new Promise(function (r) { setTimeout(function () { r(answers); }, 1500); }); })' +
    '.then(function (answers) { return JSON.stringify({ sent: window.sentWord, appSees: answers[0], under: answers[2] }); }, function () { return JSON.stringify({ threw: true }); })');
  let got = null;
  try { got = JSON.parse(asked); } catch (e) { got = { threw: true }; }
  onPage = got;
  return (!!got && !got.threw && got.appSees === 'zzword' && got.under === 'zzword') || false;
}, test.limit.slow, { why: 'it reloads the page and waits on its word asks' });
function sentWord() { return (onPage && onPage.sent) || []; }
test.run('of 80 checks along 8 paths, none asks for a word.json the file list does not hold', 0.2, function () {
  const other = sentWord().filter(function (b) { return !/spirit\/app\/word\.json/.test(b); });
  return (!!onPage && !onPage.threw && !other.length) || false;
}, test.limit.quick);
test.run('the one word.json the file list holds, spirit/app/word.json, is asked once at most', 0.2, function () {
  const once = sentWord().filter(function (b) { return /spirit\/app\/word\.json/.test(b); });
  return (!!onPage && !onPage.threw && once.length <= 1) || false;
}, test.limit.quick);

test.after(function () {
  const page = W.page; const node = W.node;
  if (page && page.kid) page.kid.kill();
  if (node && node.child) node.child.kill();
  try { if (page && page.profile) fs.rmSync(page.profile, { recursive: true, force: true }); } catch (e) {  }
  try { if (node && node.root) LOADER.requireScript('spirit/testicle/headLessChrome/script.js').freeTree(node); } catch (e) {  }
  if (W.scratch) { try { fs.rmSync(W.scratch, { recursive: true, force: true }); } catch (e) {  } }
});
