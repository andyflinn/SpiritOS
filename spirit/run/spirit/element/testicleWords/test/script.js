'use strict';

// spirit/run/spirit/element/testicleWords/test/script.js
// The test of spirit/element/testicleWords/script.js, and of no other module (spec: ./script.md): TESTICLE'S WORDS, SHARED (goal/G47.1,
// Andy: "why is the formatting of the status messages etc not shared code?????", "can you make sure this is shared code and
// not diverging separate shit before you bring it to me?"; cw: "one small module, spirit/element/testicleWords/script.js, that says a
// result (✅/❌), a run (\"<suite> for <script>\") and a count, required by the server, the status box and the row alike; each
// place calls it, none builds its own."). Read as text: every other script of testicle, outside its test folders, is
// searched for a result icon or a status phrase built by itself.
const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const REL = 'spirit/element/testicleWords/script.js';

// A script's code with its comments left out, so a comment quoting the box is not a phrase built.
function codeOf(text) { return String(text).replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(function (l) { return l.replace(/(^|[^:'"])\/\/.*$/, '$1'); }).join('\n'); }
// testicle's scripts: its own, and its elements and searches, in spirit/element since goal/G49.36.
const OTHERS = execFileSync('git', ['ls-files', '--', 'spirit/app/testicle', 'spirit/element/search/script', 'spirit/element/testicleSetting', 'spirit/element/statusBox',
  'spirit/element/search/testicle', 'spirit/element/search/suite'], { cwd: RUN, encoding: 'utf8' }).split('\n')
  .filter(function (f) { return /\.js$/.test(f) && !/(^|\/)test\//.test(f) && !/\/temp\//.test(f) && f !== REL; });
// What a script builds itself: a result icon, or one of the status phrases.
const BUILT = [
  // a result icon
  { re: /['"`](✅|❌)['"`]/ },
  // the phrase "<x> of <n> reported"
  { re: /['"`] reported: ['"`]/ },
  // the phrase "running <suite> for <script>"
  { re: /['"`]running ['"`]\s*\+/ },
  // the phrase "classifying <n> of <m>"
  { re: /['"`]classifying ['"`]\s*\+/ },
  // the words success and failure
  { re: /['"`](success|failure)['"`]\s*\)?\s*[;:,)]/ },
];

test.run('spirit/element/testicleWords/script.js is there', 0.4, function () {
  return fs.existsSync(path.join(RUN, REL)) || false;
}, test.limit.quick);
test.run("testicle's other scripts are read as text, its elements in spirit/element among them", 0.2, function () {
  return (OTHERS.length > 3 && OTHERS.some(function (f) { return f.indexOf('spirit/element/statusBox/') === 0; })) || false;
}, test.limit.quick);
test.run('no other script of testicle builds a result icon or a status phrase itself', 0.8, function () {
  const bad = [];
  OTHERS.forEach(function (f) {
    const code = codeOf(fs.readFileSync(path.join(RUN, f), 'utf8'));
    BUILT.forEach(function (b) { if (b.re.test(code)) bad.push(f); });
  });
  return bad.length === 0 || false;
}, test.limit.quick);
// The server words nothing since the doing text went (goal/G47.4, the box: "the doing text goes: nothing reads it").
test.run('the status box and the result row each require testicleWords', 0.8, function () {
  const need = ['spirit/element/statusBox/script.js', 'spirit/element/search/testicle/row/script.js'];
  const not = need.filter(function (f) { try { return fs.readFileSync(path.join(RUN, f), 'utf8').indexOf('spirit/element/testicleWords/script.js') === -1; } catch (e) { return true; } });
  return not.length === 0 || false;
}, test.limit.quick);

// THE LAST NAME (goal/G49.41; Andy: "in a column the name to display, is the final ..../*.js name, and if that is script.js, display
// the fucking folder name that comes before it", replacing G49.36 box v11's whole folder path): any other file its own name; a script.js
// its folder's name; a suite at <folder>/test/script.js the name of the folder it tests. Every script and suite testicle shows is named by
// testicleWords' name.
const WORDS = (function () { try { return require(path.join(RUN, REL)); } catch (e) { return null; } })();
const nameOf = function (p) { try { return String(WORDS.name(p)); } catch (e) { return null; } };
test.run('testicleWords hands out name, a function', 0.4, function () {
  return (!!WORDS && typeof WORDS.name === 'function') || false;
}, test.limit.quick);
test.run('a product script.js is named by its folder alone: server for spirit/app/desk/server/script.js', 0.4, function () {
  return nameOf('spirit/app/desk/server/script.js') === 'server' || false;
}, test.limit.quick);
test.run('a suite is named by the folder it tests alone: server for spirit/app/desk/server/test/script.js', 0.4, function () {
  return nameOf('spirit/app/desk/server/test/script.js') === 'server' || false;
}, test.limit.quick);
test.run('any other file is named by its own file name: zzLeak.js for spirit/element/zzLeak.js', 0.4, function () {
  return nameOf('spirit/element/zzLeak.js') === 'zzLeak.js' || false;
}, test.limit.quick);
test.run('no name ends in script.js, for a script or a suite at any depth', 0.4, function () {
  const paths = ['spirit/script.js', 'spirit/test/script.js', 'spirit/app/desk/script.js', 'spirit/app/desk/test/script.js', 'spirit/element/search/testicle/row/script.js', 'spirit/element/search/testicle/row/test/script.js'];
  const names = paths.map(nameOf);
  return names.every(function (n) { return typeof n === 'string' && n !== '' && !/script\.js$/.test(n); }) || false;
}, test.limit.quick);
