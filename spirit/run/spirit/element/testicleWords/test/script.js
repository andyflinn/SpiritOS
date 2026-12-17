'use strict';

const SPIRIT = require('../../../script.js');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const RUN = path.resolve(__dirname, '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const REL = 'spirit/element/testicleWords/script.js';

function codeOf(text) { return String(text).replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(function (l) { return l.replace(/(^|[^:'"])\/\/.*$/, '$1'); }).join('\n'); }
const OTHERS = execFileSync('git', ['ls-files', '--', 'spirit/app/testicle', 'spirit/element/search/script', 'spirit/element/testicleSetting', 'spirit/element/statusBox',
  'spirit/element/search/testicle', 'spirit/element/search/suite'], { cwd: RUN, encoding: 'utf8' }).split('\n')
  .filter(function (f) { return /\.js$/.test(f) && !/(^|\/)test\//.test(f) && !/\/temp\//.test(f) && f !== REL; });
const BUILT = [
  { re: /['"`](✅|❌)['"`]/ },
  { re: /['"`] reported: ['"`]/ },
  { re: /['"`]running ['"`]\s*\+/ },
  { re: /['"`]classifying ['"`]\s*\+/ },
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
test.run('the result row and the published data each require testicleWords', 0.8, function () {
  const need = ['spirit/element/search/testicle/row/script.js', 'spirit/app/testicle/job/publishdata/cgi/script.js'];
  const not = need.filter(function (f) { try { return fs.readFileSync(path.join(RUN, f), 'utf8').indexOf('spirit/element/testicleWords/script.js') === -1; } catch (e) { return true; } });
  return not.length === 0 || false;
}, test.limit.quick);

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
