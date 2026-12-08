'use strict';

// spirit/run/spirit/app/cognitive/job/identifyDocStaleness/element/test/script.js
// The tests of spirit/app/cognitive/job/identifyDocStaleness/element/script.js, and of no other module (spec: ./script.md). Its element only fills the
// common element of every one-shot job, spirit/element/oneShotJobElement, with this app (goal/G49.58, step 5; Andy: "the jobs element only needs to
// fill that template"): the common element's own test tries the drawing; here the file is read, and run as the page's loader runs it. One test.run per test (goal/G47.2).

const SPIRIT = require('../../../../../../script.js');
const fs = require('fs');
const path = require('path');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..', '..', '..');
const test = SPIRIT.requireScript('spirit/testicle/testReport/script.js');
const PAGE_LOAD = SPIRIT.requireScript('spirit/testicle/headLessChrome/script.js');
const FILE = path.join(__dirname, '..', 'script.js');

test.run('it hands out create, as the page\'s loader runs it', 0.2, function () {
  const win = { Promise: Promise, console: { log: function () {} } };
  win.window = win;
  win.spirit = { requireScript: function () { return new Promise(function () {}); } };
  require('vm').createContext(win);
  let made = null;
  try { made = PAGE_LOAD.runAsPage(FILE, win); } catch (e) { made = null; }
  return (!!made && typeof made.create === 'function') || false;
}, test.limit.quick);
test.run('it fills the common element with this app, and with no widgets of its own: the types name the faces', 0.2, function () {
  const own = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\'"])\/\/.*$/gm, '$1');
  return (/requireScript\('spirit\/element\/oneShotJobElement\/script\.js'\)/.test(own) && own.indexOf("app: 'spirit/app/cognitive/job/identifyDocStaleness/script.js'") !== -1 && own.indexOf('widgets') === -1 && fs.existsSync(path.join(RUN, 'spirit', 'element', 'oneShotJobElement', 'script.js'))) || false;
}, test.limit.quick);
