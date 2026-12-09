'use strict';


const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RUN = path.resolve(__dirname, '..', '..', '..', '..', '..');
const PAGE_LOAD = require(path.join(RUN, 'spirit', 'script.js')).requireScript('spirit/testicle/headLessChrome/script.js');
const LOADER = require(path.join(RUN, 'spirit', 'script.js'));
const test = LOADER.requireScript('spirit/testicle/testReport/script.js');
function placedAnswer(p, w) {
  const keys = String(p).replace(/\.js$/, '').split('/');
  if (keys.length > 1 && keys[keys.length - 1] === 'script') keys.pop();
  const at = keys.slice(1).reduce(function (o, k) { return o == null ? undefined : o[k]; }, (w || global.window).spirit);
  if (at && (typeof at === 'object' || typeof at === 'function')) return Promise.resolve(at);
  const no = Promise.reject(new Error('no stand-in for ' + p));
  no.catch(function () {});
  return no;
}
const FILE = path.join(RUN, 'spirit', 'element', 'search', 'grant', 'script.js');
const LIST = 'spirit/element/search/grant/list/script.js';

const settle = async function () { for (let i = 0; i < 20; i++) await new Promise(function (r) { setImmediate(r); }); };

const W = { required: [], made: [], ANSWER: { list: {}, refresh: function () {}, destroy: function () {} } };

test.run('the grant selector runs on a window of its own', 0.2, async function () {
  if (!fs.existsSync(FILE)) return false;
  const listStand = { create: function (host, opts) { W.made.push({ host: host, opts: opts }); return W.ANSWER; } };
  global.window = { spirit: { element: {}, requireScript: function (p) {
    W.required.push(String(p));
    if (p === LIST) return Promise.resolve(listStand);
    return placedAnswer(p);
  } } };
  LOADER.requireScript('spirit/testicle/headLessChrome/script.js').pageSpirit(global.window.spirit);
  global.spirit = global.window.spirit;
  PAGE_LOAD.runAsPage(FILE);
  await settle();
  W.ran = true;
  return true;
}, test.limit.quick);

test.run('as it runs it requires its own list first', 0.2, function () {
  if (!W.ran) return false;
  return W.required[0] === LIST ? true : false;
}, test.limit.quick);
test.run('it places spirit.element.search.grant.create, by its path', 0.2, function () {
  if (!W.ran) return false;
  const S = (((global.window.spirit.element || {}).search || {}).grant);
  W.S = S;
  return !!S && typeof S.create === 'function' ? true : false;
}, test.limit.quick);
test.run('create draws its list in the box it is handed, with the options as they are', 0.2, function () {
  if (!W.S || typeof W.S.create !== 'function') return false;
  const host = { id: 'the box' };
  const opts = { face: 'pane', zz: 1 };
  W.got = W.S.create(host, opts);
  W.called = true;
  return W.made.length === 1 && W.made[0].host === host && W.made[0].opts === opts ? true : false;
}, test.limit.quick);
test.run('create answers what its list answers', 0.2, function () {
  if (!W.called) return false;
  return W.got === W.ANSWER ? true : false;
}, test.limit.quick);

test.run('grant.js names no deprecated and takes no serves, its comments left out', 0.2, function () {
  let src = '';
  try { src = fs.readFileSync(path.join(RUN, 'spirit/element/search/grant/script.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1'); } catch (e) { return false; }
  return (src.length > 0 && !/deprecated/i.test(src) && !/\bserves\b/.test(src)) ? true : false;
}, test.limit.quick);
